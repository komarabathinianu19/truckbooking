// Manual selfie-only identity review. No UIDAI authentication or remote upload.
import {validatePersonalDetails,normalizePersonalDetails,GENDERS} from '../../validation/manualVerificationValidation.js';
import {mockStorage as S} from '../storage/mockStorage.js';
import {mockConfig as C} from '../config/mockConfig.js';
import {getSessionUser,loadUsers,isAuthorizedReviewer,mockReviewEnabled,isMockAdmin} from './session.mock.js';
import {commitIdentity} from './identityCommit.mock.js';
import {attachVerificationEvent,notifyVerificationEvent} from './notifications.mock.js';
const K=C.keys, METHOD='MANUAL_GOVERNMENT_ID', MODE='SELFIE_VIDEO_ONLY';
const clips=new Map(); // device-local ephemeral preview; never serialized
const rows=()=>S.get(K.verificationRecords,[])||[];
const drafts=()=>S.get(K.manualDrafts,{})||{};
const linked=u=>rows().find(r=>r.userId===u.id&&r.verificationId===u.verificationId&&r.method===METHOD);
const allowed=u=>u&&!isMockAdmin(u)&&!['VERIFIED','PENDING_REVIEW'].includes(u.profileVerificationStatus)&& (u.profileVerificationStatus!=='ACTION_REQUIRED'||linked(u)?.status==='ACTION_REQUIRED');
const requireOK=b=>{if(!b)throw Error('invalid');};
let queue=Promise.resolve();const run=fn=>{const p=queue.then(fn);queue=p.catch(()=>{});return p;};
export const selfieChecks=['video','declaration'];
export const isSelfieRecord=r=>r?.manualMode===MODE;
export const basicFields=['fullName','dateOfBirth','gender','addressLine1','villageCity','district','state','pinCode'];
export function validateSelfieDetails(data){
 const clean=data&&typeof data==='object'&&!Array.isArray(data)?data:{};
 const errors={...validatePersonalDetails(Object.fromEntries(basicFields.map(k=>[k,typeof clean[k]==='string'?clean[k]:'']))).errors};
 for(const k of basicFields)if(typeof clean[k]!=='string'||!clean[k].trim())errors[k]='REQUIRED';
 if(clean.gender&&!GENDERS.includes(clean.gender))errors.gender='INVALID_GENDER';
 for(const k of ['addressLine1','villageCity','district','state'])if(typeof clean[k]==='string'&&clean[k].trim().length>160)errors[k]='VALIDATION_FAILED';
 return {valid:!Object.keys(errors).length,errors};
}
const cleanDetails=(data,u)=>({...normalizePersonalDetails(Object.fromEntries(basicFields.map(k=>[k,data[k]]))),mobileNumber:u.mobileNumber});
const sameDetails=(a,b)=>basicFields.every(k=>a?.[k]===b?.[k]);
export async function getSelfieBasicDetails(){await S.ready();const u=getSessionUser();if(!allowed(u))return null;const old=linked(u),prior=drafts()[u.id],a=u.address||{};
 const saved=old?.personalDetails||{},locked=u.profileVerificationStatus==='ACTION_REQUIRED'&&isSelfieRecord(old)&&old.basicDetailsVersion===1&&validateSelfieDetails(saved).valid&&!old.requestedCorrections?.includes('details');
 const source=locked?saved:(prior?.userId===u.id?prior.personalDetails:null)||saved;
 const defaults={fullName:u.fullName||old?.fullName||'',dateOfBirth:u.dateOfBirth||'',gender:u.gender||'',addressLine1:a.line||'',villageCity:a.village||'',district:a.district||'',state:a.state||'',pinCode:a.pinCode||''};
 return {details:Object.fromEntries(basicFields.map(k=>[k,typeof source?.[k]==='string'?source[k]:defaults[k]])),mobileNumber:u.mobileNumber,locked};}
export async function beginSelfie(accepted,details){return run(async()=>{
 await S.ready();const u=getSessionUser();requireOK(accepted===true&&allowed(u));const old=linked(u),correction=u.profileVerificationStatus==='ACTION_REQUIRED';
 const now=new Date().toISOString(), prior=drafts()[u.id];
 requireOK(validateSelfieDetails(details).valid);const personalDetails=cleanDetails(details,u);
 if(correction&&isSelfieRecord(old)&&old.basicDetailsVersion===1&&validateSelfieDetails(old.personalDetails).valid&&!old.requestedCorrections?.includes('details'))requireOK(sameDetails(personalDetails,old.personalDetails));
 const d={draftId:'SELFIE-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),userId:u.id,method:METHOD,manualMode:MODE,basicDetailsVersion:1,personalDetails,currentStep:'SELFIE_VIDEO',profileVerificationStatus:correction?'ACTION_REQUIRED':'IN_PROGRESS',consent:{consentStatus:'ACCEPTED',consentTimestamp:now,consentVersion:'SELFIE_BASIC_DETAILS_1'},correctionMode:correction,verificationId:correction?old.verificationId:null,reviewedAt:correction?old.reviewedAt:null,reviewerRemarks:correction?old.reviewerRemarks:null,fullName:personalDetails.fullName,lastUpdatedAt:now};
 // Preserve only a historical legacy draft as an inactive archive; never require its fields.
 if(prior&&!isSelfieRecord(prior))d.legacyDraft=prior;else if(prior?.legacyDraft)d.legacyDraft=prior.legacyDraft;
 await S.persist(K.manualDrafts,{...drafts(),[u.id]:d});if(!correction&&u.profileVerificationStatus!=='IN_PROGRESS')await S.persist(K.users,loadUsers().map(x=>x.id===u.id?{...x,profileVerificationStatus:'IN_PROGRESS'}:x));return d;
 });}
export async function getSelfieDraft(){await S.ready();const u=getSessionUser();if(!allowed(u))return null;const d=drafts()[u.id];if(!isSelfieRecord(d)||d.basicDetailsVersion!==1||!validateSelfieDetails(d.personalDetails).valid||d.personalDetails.mobileNumber!==u.mobileNumber||d.userId!==u.id||d.method!==METHOD||d.consent?.consentStatus!=='ACCEPTED')return null;if(u.profileVerificationStatus==='ACTION_REQUIRED'&&(!d.correctionMode||d.verificationId!==u.verificationId||d.reviewedAt!==linked(u)?.reviewedAt))return null;if(u.profileVerificationStatus!=='ACTION_REQUIRED'&&d.correctionMode)return null;return d;}
export const MAX_VIDEO_BYTES=50*1024*1024;
export async function submitSelfie(draft,proof){return run(async()=>{
 await S.ready();const u=getSessionUser(),d=await getSelfieDraft();requireOK(d&&u&&draft?.draftId===d.draftId&&draft.userId===u.id&&proof?.confirmed===true&&Number.isFinite(proof.duration)&&proof.duration>=9.95&&proof.duration<=12);
 const demo=proof.sample===true;requireOK(demo?mockReviewEnabled():typeof proof.uri==='string'&&proof.uri.length>0&&Number.isFinite(proof.sizeBytes)&&proof.sizeBytes>0&&proof.sizeBytes<=MAX_VIDEO_BYTES&&/^video\/(mp4|webm|quicktime|3gpp|x-m4v)(;.*)?$/i.test(proof.mimeType||''));
 const old=d.correctionMode?linked(u):null;requireOK(!d.correctionMode||old?.status==='ACTION_REQUIRED'&&old.reviewedAt===d.reviewedAt);
 const now=new Date().toISOString(),id=old?.verificationId||'KYC_MAN_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,10),revision=old?(old.revisionNumber||0)+1:0;
 const r={...(old||{}),verificationId:id,userId:u.id,method:METHOD,manualMode:MODE,basicDetailsVersion:1,status:'PENDING_REVIEW',fullName:d.personalDetails.fullName,personalDetails:cleanDetails(d.personalDetails,u),consentAccepted:true,consentTimestamp:d.consent.consentTimestamp,videoReference:demo?'DEMO_VIDEO_10S':'LOCAL_SESSION_VIDEO',videoDuration:proof.duration,videoConfirmed:true,demoMode:true,adminVisible:true,submittedAt:old?.submittedAt||now,revisionNumber:revision,requestedCorrections:[],reason:null,rejectionReason:null,reviewerRemarks:null,...(old?{resubmittedAt:now,reviewHistory:[...(old.reviewHistory||[]),{previousStatus:old.status,updatedStatus:'PENDING_REVIEW',decisionAt:now,revisionNumber:revision,actorUserId:u.id,affectedSections:old.requestedCorrections?.includes('details')?['details','video']:['video'],previousPersonalDetails:old.personalDetails,requestedCorrections:old.requestedCorrections||[]}]}:{})};
 // Old documents remain in their historical record, but aren't used for selfie review.
 const event=old?'IDENTITY_RESUBMITTED':'IDENTITY_SUBMITTED';attachVerificationEvent(event,r,now);
 await commitIdentity(old?rows().map(x=>x.verificationId===id?r:x):[...rows(),r],loadUsers().map(x=>x.id===u.id?{...x,profileVerificationStatus:r.status,verificationId:id,verificationMethod:METHOD,verificationReason:null,requestedCorrections:[]}:x),id,u.id);
 discardClip(id);if(!demo)clips.set(id,{uri:proof.uri,revision,cleanup:typeof proof.cleanup==='function'?proof.cleanup:null});
 await notifyVerificationEvent(event,r);return r;
 });}
function discardClip(id){const c=clips.get(id);clips.delete(id);try{c?.cleanup?.();}catch{}}
export function reviewerSelfieSource(r){if(!isAuthorizedReviewer()||getSessionUser()?.id===r?.userId)return null;const stored=rows().find(x=>x.verificationId===r?.verificationId);if(!stored||stored.userId!==r.userId||stored.status!=='PENDING_REVIEW'||stored.revisionNumber!==r.revisionNumber)return null;const c=clips.get(stored.verificationId);return c?.revision===stored.revisionNumber?c.uri:null;}
export function selfieReviewReady(r){return isSelfieRecord(r)&&r.consentAccepted===true&&r.videoConfirmed===true&&Number.isFinite(r.videoDuration)&&r.videoDuration>=9.95&&r.videoDuration<=12&&(r.videoReference==='DEMO_VIDEO_10S'||!!reviewerSelfieSource(r));}
export async function decideSelfie(id,status,reason,dev,review={}){return run(async()=>{
 await S.ready();requireOK(dev===true&&isAuthorizedReviewer()&&review.reviewerId==='DEMO_ADMIN');const admin=getSessionUser(),r=rows().find(x=>x.verificationId===id),u=loadUsers().find(x=>x.id===r?.userId&&x.verificationId===id);
 requireOK(isSelfieRecord(r)&&r.status==='PENDING_REVIEW'&&u&&u.profileVerificationStatus==='PENDING_REVIEW'&&u.id!==admin.id&&(r.revisionNumber??0)===review.expectedRevision&&['VERIFIED','REJECTED','ACTION_REQUIRED'].includes(status));
 const entered=r.basicDetailsVersion===1;const pd=r.personalDetails;const name=String(entered?pd?.fullName||'':u.fullName||review.reviewedName||r.fullName||'').trim().slice(0,120);const remarks=String(reason||'').trim().slice(0,1000);
 requireOK(status==='VERIFIED'?entered&&selfieReviewReady(r)&&selfieChecks.every(k=>review.checks?.[k]===true)&&name.length>=2&&validateSelfieDetails(pd).valid&&pd.mobileNumber===u.mobileNumber&&r.fullName===name:!!remarks);
 const now=new Date().toISOString(),targets=status==='ACTION_REQUIRED'?(review.targets?.includes('details')?['details','video']:['video']):[],entry={reviewerId:'DEMO_ADMIN',reviewerUserId:admin.id,revisionNumber:r.revisionNumber??0,previousStatus:r.status,updatedStatus:status,decisionAt:now,remarks,checklist:review.checks||{},requestedCorrections:targets};
 const updated={...r,status,reason:remarks,reviewedAt:now,reviewerId:admin.id,reviewerRemarks:remarks,rejectionReason:status==='REJECTED'?remarks:null,requestedCorrections:targets,reviewHistory:[...(r.reviewHistory||[]),entry],...(status==='VERIFIED'?{fullName:name,personalDetails:{...r.personalDetails,fullName:name},nameSource:entered?'USER_ENTERED':u.fullName?'EXISTING_ACCOUNT':'REVIEWER_TRANSCRIPTION',approvalType:'ADMIN_APPROVED',verifiedAt:now}:{})};
 const event={VERIFIED:'IDENTITY_APPROVED',REJECTED:'IDENTITY_REJECTED',ACTION_REQUIRED:'IDENTITY_CORRECTIONS_REQUESTED'}[status];attachVerificationEvent(event,updated,now);
 await commitIdentity(rows().map(x=>x.verificationId===id?updated:x),loadUsers().map(x=>x.id===u.id?{...x,profileVerificationStatus:status,verificationReason:remarks,requestedCorrections:targets,...(status==='VERIFIED'?{fullName:name,...(entered?{dateOfBirth:pd.dateOfBirth,gender:pd.gender,address:{line:pd.addressLine1,village:pd.villageCity,district:pd.district,state:pd.state,pinCode:pd.pinCode},identitySource:'MANUAL_SELFIE_REVIEW'}:{}),verifiedAt:now,approvalType:'ADMIN_APPROVED',verificationMethod:METHOD}:{})}:x),id,u.id);
 discardClip(id);await notifyVerificationEvent(event,updated);return updated;
 });}
