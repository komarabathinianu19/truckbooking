// Version 1 is the existing unwrapped record format. No record conversion is performed.
import {mockConfig as C} from '../config/mockConfig.js';
const K=C.keys;
const obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const str=v=>typeof v==='string'&&v.trim().length>0;
const integer=v=>Number.isSafeInteger(v)&&v>=0;
const date=v=>typeof v==='string'&&/^\d{4}-\d\d-\d\dT/.test(v)&&Number.isFinite(Date.parse(v));
const one=(v,values)=>values.split(' ').includes(v);
const check=(v,condition)=>{if(!condition)throw Error('storage.recoveryRequired');return v;};
const optional=(v,k,fn)=>{if(v[k]!==undefined&&v[k]!==null)check(v,fn(v[k]));};
const unique=(rows,fn)=>{const ids=rows.map(fn).filter(v=>v!==undefined&&v!==null&&v!=='');check(rows,new Set(ids).size===ids.length);};
const array=(r,k,fn)=>{if(r[k]===undefined||r[k]===null)return;check(r,Array.isArray(r[k]));for(const x of r[k]){check(x,obj(x));fn(x);} };
export const schemaVersion=1;
export const storageCategory=k=>Object.keys(K).find(n=>K[n]===k)||'unknown';
export function validateSchema(k,v){
 if(k===K.identityJournal){check(v,obj(v)&&Object.hasOwn(v,'pending'));if(v.pending!==null){const j=v.pending;check(j,obj(j)&&[j.id,j.verificationId,j.userId,j.status,j.previousUserStatus].every(str)&&date(j.startedAt)&&integer(j.previousRevision));}return v;}
 if(k===K.storageSchema){check(v,obj(v)&&v.version===schemaVersion);return v;}
 if(k===K.users){unique(v,u=>u.mobileNumber);for(const u of v){optional(u,'mobileNumber',str);optional(u,'mobileVerified',x=>typeof x==='boolean');optional(u,'accountStatus',x=>one(x,'ACTIVE DISABLED INACTIVE SUSPENDED BLOCKED'));optional(u,'profileVerificationStatus',x=>one(x,'NOT_VERIFIED PENDING OTP_SENT OTP_VERIFIED IN_PROGRESS PENDING_REVIEW VERIFIED REJECTED ACTION_REQUIRED FAILED CANCELLED'));optional(u,'roles',x=>Array.isArray(x)&&x.every(str));const reserved=u.id==='MOCK_ADMIN_001'||u.mobileNumber==='+919000000001';const privileged=[u.role,...(u.roles||[])].some(x=>['ADMIN','MOCK_ADMIN','SUPER_ADMIN','SUPERADMIN'].includes(String(x).toUpperCase()));if(reserved||privileged)check(u,u.id==='MOCK_ADMIN_001'&&u.mobileNumber==='+919000000001'&&Array.isArray(u.roles)&&u.roles.length===1&&u.roles[0]==='MOCK_ADMIN'&&(!u.role||u.role==='MOCK_ADMIN'));}}
 if(k===K.challenge||k===K.aadhaarChallenge){check(v,str(v.challengeId)&&integer(v.attempts)&&v.attempts<=5&&[v.createdAt,v.expiresAt,v.resendAfterAt].every(integer)&&v.expiresAt>=v.createdAt&&v.resendAfterAt>=v.createdAt&&one(v.status,'ACTIVE INVALIDATED CONSUMED EXPIRED MAX_ATTEMPTS OTP_VERIFIED REJECTED'));if(k===K.challenge)check(v,v.type==='MOBILE_LOGIN'&&str(v.mobileNumber));else check(v,str(v.userId));}
 if(k===K.verificationRecords)for(const r of v){optional(r,'userId',str);optional(r,'status',x=>one(x,'VERIFIED PENDING_REVIEW REJECTED ACTION_REQUIRED NOT_VERIFIED FAILED'));optional(r,'revisionNumber',integer);}
 if(k===K.verificationRecords)for(const r of v){const applicationId=r.verificationId;array(r,'notificationEvents',e=>{const types='IDENTITY_SUBMITTED IDENTITY_APPROVED IDENTITY_REJECTED IDENTITY_CORRECTIONS_REQUESTED IDENTITY_RESUBMITTED';const key=e.type==='IDENTITY_SUBMITTED'?'finalCEvents.IDENTITY_SUBMITTED':`verificationNotifications.${e.type}`;check(e,one(e.type,types)&&e.recipientUserId===r.userId&&e.applicationId===applicationId&&e.relatedRecordId===applicationId&&e.id===JSON.stringify([r.userId,applicationId,e.revision,e.type])&&integer(e.revision)&&e.revision<=(r.revisionNumber??0)&&date(e.createdAt)&&e.titleKey===(e.type==='IDENTITY_SUBMITTED'?key:key+'.title')&&e.messageKey===(e.type==='IDENTITY_SUBMITTED'?key:key+'.message')&&e.bookingId===null&&e.destination==='profile'&&e.read===false);});if(r.notificationEvents)unique(r.notificationEvents,e=>e.id);}
 if(k===K.notifications||k===K.notificationOutbox)for(const r of v){optional(r,'recipientUserId',str);optional(r,'read',x=>typeof x==='boolean');optional(r,'createdAt',date);optional(r,'revision',integer);}
 if([K.consents,K.manualConsents,K.manualDrafts].includes(k))for(const r of Object.values(v))check(r,obj(r));
 return v;
}
