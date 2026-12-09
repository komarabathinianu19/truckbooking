// A narrow journal for the two-ledger identity commit. It stores only operation
// references and expected outcomes, never documents or OTPs. Incomplete writes
// are not guessed at or silently rolled back by recovery.
import {mockConfig as C} from '../config/mockConfig.js';
import {mockStorage as S} from '../storage/mockStorage.js';
const K=C.keys;
const fail=()=>{throw Error('storage.recoveryRequired');};
const pending=()=>S.get(K.identityJournal,{pending:null}).pending;
function outcome(j){
 const r=S.get(K.verificationRecords,[]).find(v=>v.verificationId===j.verificationId&&v.userId===j.userId);
 const u=S.get(K.users,[]).find(v=>v.id===j.userId);
 if(!u)return 'CONFLICT';
 if(r?.identityCommitId===j.id&&u.identityCommitId===j.id&&r.status===j.status&&u.profileVerificationStatus===j.status&&u.verificationId===j.verificationId)return 'COMMITTED';
 if((r?.identityCommitId??null)===j.previousRecordCommit&&(r?.status??null)===j.previousRecordStatus&&(r?.revisionNumber??0)===j.previousRevision&&(u.identityCommitId??null)===j.previousUserCommit&&(u.verificationId??null)===j.previousUserVerificationId&&u.profileVerificationStatus===j.previousUserStatus)return 'ABORTED';
 return 'CONFLICT';
}
export function assertIdentityRecovery(){const j=pending();if(j&&outcome(j)==='CONFLICT')fail();}
export async function reconcileIdentityJournal(){const j=pending();if(!j)return 'NONE';const status=outcome(j);if(status==='CONFLICT')fail();await S.persist(K.identityJournal,{pending:null,last:{id:j.id,status,at:new Date().toISOString()}});return status;}
let queue=Promise.resolve();
export function commitIdentity(records,users,verificationId,userId){const run=queue.then(async()=>{
 await S.ready();await reconcileIdentityJournal();
 const r=records.find(v=>v.verificationId===verificationId&&v.userId===userId),u=users.find(v=>v.id===userId);if(!r||!u||r.status!==u.profileVerificationStatus||u.verificationId!==verificationId)fail();
 const before=S.get(K.verificationRecords,[]).find(v=>v.verificationId===verificationId),account=S.get(K.users,[]).find(v=>v.id===userId);if(!account||u.mobileNumber!==account.mobileNumber||u.accountStatus!==account.accountStatus||u.role!==account.role||JSON.stringify(u.roles??[])!==JSON.stringify(account.roles??[]))fail();
 // Merge only the intended target into the current ledgers; never rewrite unrelated records from a stale snapshot.
 const latestRecords=S.get(K.verificationRecords,[]),latestUsers=S.get(K.users,[]);
 const id='IDENTITY-COMMIT-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,12);
 const j={id,verificationId,userId,status:r.status,startedAt:new Date().toISOString(),previousRecordCommit:before?.identityCommitId??null,previousRecordStatus:before?.status??null,previousRevision:before?.revisionNumber??0,previousUserCommit:account.identityCommitId??null,previousUserVerificationId:account.verificationId??null,previousUserStatus:account.profileVerificationStatus};
 await S.persist(K.identityJournal,{pending:j});
 await S.persist(K.verificationRecords,before?latestRecords.map(v=>v.verificationId===verificationId?{...r,identityCommitId:id}:v):[...latestRecords,{...r,identityCommitId:id}]);
 await S.persist(K.users,latestUsers.map(v=>v.id===userId?{...u,identityCommitId:id}:v));
 // A marker cleanup error cannot reverse the committed authoritative records.
 try{await S.persist(K.identityJournal,{pending:null,last:{id,status:'COMMITTED',at:new Date().toISOString()}});}catch{/* subsequent restore can reconcile a matching committed intent */}
 return id;
 });queue=run.catch(()=>{});return run;}
