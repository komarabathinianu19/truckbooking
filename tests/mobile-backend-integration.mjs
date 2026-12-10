// Contract-level test. Does not contact a live backend or native keychain.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
const storage = new Map(), secure = new Map();
globalThis.__DEV__ = true;
process.env.EXPO_PUBLIC_AUTH_API_BASE_URL = 'http://192.168.1.13:5173/auth-local';
process.env.EXPO_PUBLIC_AADHAAR_API_BASE_URL = 'http://192.168.1.13:5173/aadhaar-local';
globalThis.__testStorage = {
  getAllKeys: async () => [...storage.keys()],
  multiGet: async keys => keys.map(k => [k, storage.get(k) ?? null]),
  setItem: async (k,v) => { storage.set(k,v); },
  removeItem: async k => { storage.delete(k); },
};
globalThis.__testSecure = {
  getItemAsync: async k => secure.get(k) ?? null,
  setItemAsync: async (k,v) => { secure.set(k,v); },
  deleteItemAsync: async k => { secure.delete(k); },
};
registerHooks({resolve(s,c,n){
 if(s==='@react-native-async-storage/async-storage') return {url:'data:text/javascript,export default globalThis.__testStorage',shortCircuit:true};
 if(s==='expo-secure-store') return {url:'data:text/javascript,export const getItemAsync=globalThis.__testSecure.getItemAsync;export const setItemAsync=globalThis.__testSecure.setItemAsync;export const deleteItemAsync=globalThis.__testSecure.deleteItemAsync;',shortCircuit:true};
 return n(s,c);
}});
const imp=p=>import(new URL('../mobile/src/'+p,import.meta.url));
const {mockConfig:C}=await imp('mock/config/mockConfig.js');
const {mockStorage:S}=await imp('mock/storage/mockStorage.js');
const {authMock:A}=await imp('mock/services/auth.mock.js');
const {sessionMock:T,getSessionUser}=await imp('mock/services/session.mock.js');
const {aadhaarMock:I}=await imp('mock/services/aadhaarVerification.mock.js');
const {customerApi:P}=await imp('mock/services/customerApi.js');
C.delayMinMs=C.delayMaxMs=0;
const accounts=new Map(), access=new Map(), refresh=new Map(), challenges=new Map(), identityOwners=new Map();
let seq=0, rejectNextAccess=false;
const account=(mobile)=>{if(!accounts.has(mobile))accounts.set(mobile,{id:'CUS_'+(++seq),mobileNumber:mobile,mobileVerified:true,role:'CUSTOMER',accountStatus:'ACTIVE',demoMode:true,profileVerificationStatus:'NOT_VERIFIED'});return accounts.get(mobile);};
const issue=u=>{const accessToken='test-access-token-'.padEnd(30,'x')+(++seq),refreshToken='test-refresh-token-'.padEnd(30,'x')+(++seq);access.set(accessToken,u);refresh.set(refreshToken,u);return {customer:{...u},accessToken,refreshToken,expiresIn:900,tokenType:'Bearer'};};
const response=(data,status=200)=>new Response(JSON.stringify(status===200?{success:true,message:'OK',data}:{success:false,code:data,message:data}),{status});
const makeIdentity=(u,number)=>({challengeId:'identity-'+u.id,identity:{profileId:'fixture-'+u.id,fullName:'Synthetic '+u.id,maskedAadhaar:'XXXX XXXX '+number.slice(-4),isMockData:true,isRealAadhaarVerified:false,dateOfBirth:'1992-06-15',gender:'MALE',address:{pinCode:'500072',fullAddressRegional:'తెలుగు'},photo:{kind:'MOCK_AVATAR',initials:'S'}},verificationStatus:'DEMO_VERIFIED',isRealAadhaarVerified:false});
const first=account('+919999999999');first.profileVerificationStatus='DEMO_VERIFIED';first.profile=makeIdentity(first,'234567890125');identityOwners.set('234567890125',first.id);
// Omit internal test profile from customer views.
const view=u=>{const {profile,...v}=u;return v;};
const issueView=u=>({...issue(u),customer:view(u)});
globalThis.fetch=async(url,opts={})=>{
 const path=new URL(url).pathname, body=opts.body?JSON.parse(opts.body):{};
 if(path==='/auth-local/send-otp'){const id='challenge-'+(++seq);challenges.set(id,body.mobileNumber);return response({challengeId:id,expiresIn:300,resendAfter:30,demoMode:true,smsSent:false,maskedMobile:'XXXXXX9999'});}
 if(path==='/auth-local/verify-otp'){if(body.otp!=='123456')return response('INVALID_OTP',400);const m=challenges.get(body.challengeId);if(!m)return response('CHALLENGE_NOT_FOUND',404);challenges.delete(body.challengeId);return response(issueView(account(m)));}
 if(path==='/auth-local/refresh'){const u=refresh.get(body.refreshToken);if(!u)return response('UNAUTHORIZED',401);refresh.delete(body.refreshToken);return response(issueView(u));}
 const u=access.get(opts.headers?.Authorization?.replace('Bearer ',''));
 if(!u||rejectNextAccess){rejectNextAccess=false;return response('UNAUTHORIZED',401);}
 if(path==='/auth-local/me')return response(view(u));
 if(path==='/auth-local/logout'){refresh.delete(body.refreshToken);return response({});}
 if(path==='/aadhaar-local/health')return response({mode:'MOCK',customerId:u.id,authenticated:true,multiCustomerEnabled:true,isMockData:true,isRealAadhaarVerified:false});
 if(path==='/aadhaar-local/profile')return u.profile?response(u.profile):response('CHALLENGE_NOT_FOUND',404);
 if(path==='/aadhaar-local/consent'){u.consent=true;return response({});}
 if(path==='/aadhaar-local/send-otp'||path==='/aadhaar-local/validate'){
  if(identityOwners.has(body.aadhaarNumber)&&identityOwners.get(body.aadhaarNumber)!==u.id)return response('AADHAAR_ALREADY_LINKED',409);
  if(!u.consent)return response('CONSENT_REQUIRED',400);
  u.pending=makeIdentity(u,body.aadhaarNumber);u.number=body.aadhaarNumber;u.challengeStatus='ACTIVE';return response({challengeId:u.pending.challengeId,status:'ACTIVE',resendAfterAt:Date.now()+30000});
 }
 if(path==='/aadhaar-local/status')return response({challengeId:u.pending?.challengeId,status:u.challengeStatus});
 if(path==='/aadhaar-local/verify-otp'){if(body.otp!=='123456')return response('INVALID_OTP',400);u.challengeStatus='OTP_VERIFIED';return response({challengeId:u.pending.challengeId,status:u.challengeStatus});}
 if(path==='/aadhaar-local/fetch-details')return response(u.pending);
 if(path==='/aadhaar-local/confirm'){u.profile=u.pending;u.profileVerificationStatus='DEMO_VERIFIED';identityOwners.set(u.number,u.id);return response(u.profile);}
 throw Error('Unexpected path '+path);
};
const login=async m=>{const sent=await A.sendOtp(m);assert.equal(sent.success,true,JSON.stringify(sent));const verified=await A.verifyOtp(sent.data.challengeId,'123456');assert.equal(verified.success,true,JSON.stringify(verified));return verified.data.user;};
await S.ready();
const seed = {id:'USR000001',mobileNumber:'+919999999999',mobileVerified:true,fullName:null,email:null,profileImage:null,accountStatus:'ACTIVE',profileVerificationStatus:'NOT_VERIFIED',roles:[],createdAt:'2025-01-01T00:00:00.000Z',lastLoginAt:null};
await S.persist(C.keys.users,[seed]);
const truckKey='truckhive_mobile_trucks_v1';
storage.set(truckKey,JSON.stringify({trucks:[{id:'T1',ownerId:seed.id}],listings:[],requests:[]}));
let blocked=await A.sendOtp('9999999999');assert(blocked.success);blocked=await A.verifyOtp(blocked.data.challengeId,'123456');assert.equal(blocked.code,'LEGACY_ACCOUNT_CONFLICT');assert.equal(S.get(C.keys.users)[0].id,seed.id);assert(storage.get(truckKey).includes(seed.id));console.log('PASS referenced legacy account remains blocked and unchanged');
storage.delete(truckKey);
const u1=await login('9999999999');assert.equal(u1.id,first.id);assert.equal(u1.profileVerificationStatus,'VERIFIED');assert.equal(u1.address.fullAddressRegional,'తెలుగు');assert.equal(S.get(C.keys.users).length,1);assert.equal(JSON.parse(storage.get(C.keys.users+'_retired_pristine_seed_USR000001')).row.id,seed.id);console.log('PASS unused seed archived; existing backend profile and regional text');
assert(secure.size===1);assert(![...storage.values()].some(v=>v.includes('test-access-token')||v.includes('test-refresh-token')));console.log('PASS credentials isolated from mock storage');
const cold=await import(new URL('../mobile/src/mock/services/customerApi.js?cold',import.meta.url));await cold.hydrateCustomerSession();assert.equal(cold.getCustomerSession().customerId,u1.id);console.log('PASS cold credential hydration (simulated native keychain)');
rejectNextAccess=true;assert((await P.me()).success);assert((await T.restoreSession()).success);console.log('PASS access refresh and session restore');
assert((await T.logout()).success);assert.equal(secure.size,0);assert.equal(getSessionUser(),null);console.log('PASS logout');
const u2=await login('9999999998');assert.notEqual(u2.id,u1.id);assert.equal(u2.profileVerificationStatus,'NOT_VERIFIED');assert((await I.saveConsent()).success);const dup=await I.sendOtp('234567890125');assert.equal(dup.code,'AADHAAR_ALREADY_LINKED');console.log('PASS distinct customer and duplicate rejection');
const sent=await I.sendOtp('345678901239');assert(sent.success,JSON.stringify(sent));assert((await I.verifyOtp(sent.data.challengeId,'123456')).success);assert((await I.getIdentityDetails(sent.data.challengeId)).success);const confirmed=await I.confirm(sent.data.challengeId);assert(confirmed.success,JSON.stringify(confirmed));assert.equal(getSessionUser().maskedAadhaar,'XXXX XXXX 1239');assert.equal(getSessionUser().profileVerificationStatus,'VERIFIED');console.log('PASS new identity confirmation and local journal');
assert((await T.restoreSession()).success);assert((await T.logout()).success);const u1again=await login('9999999999');assert.equal(u1again.id,u1.id);assert.equal(u1again.maskedAadhaar,'XXXX XXXX 0125');console.log('PASS account switching');
await T.logout();const adminSent=await A.sendOtp('9000000001');const admin=await A.verifyOtp(adminSent.data.challengeId,C.demoAdminOtp);assert(admin.success,JSON.stringify(admin));assert.equal(admin.data.user.id,'MOCK_ADMIN_001');assert.equal(secure.size,0);assert.equal((await I.saveConsent()).code,'ACCESS_DENIED');console.log('PASS separate local reviewer');
