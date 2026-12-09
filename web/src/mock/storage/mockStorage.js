import {mockConfig} from '../config/mockConfig.js';
import {validateSchema,storageCategory,schemaVersion} from './storageSchema.js';
// Invalid data is retained verbatim. Never substitute an empty ledger for a damaged one.
const keys=mockConfig.keys;
const arrayIds=new Map([[keys.users,'id'],[keys.verificationRecords,'verificationId'],[keys.notifications,'id'],[keys.notificationOutbox,'id']]);
const critical=new Set([keys.users,keys.verificationRecords,keys.challenge,keys.aadhaarChallenge,keys.consents,keys.manualConsents,keys.manualDrafts,keys.storageSchema,keys.identityJournal]);
const marker=k=>k+'_present';
let affected='unknown',reason='UNKNOWN';
const error=()=>new Error('storage.recoveryRequired');
const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const valid=(k,v)=>{
 if(arrayIds.has(k)){const id=arrayIds.get(k);if(!Array.isArray(v)||v.some(x=>!object(x)||typeof x[id]!=='string'||!x[id].trim())||new Set(v.map(x=>x[id])).size!==v.length)throw error();}
 else if(!object(v))throw error();
 if(k===keys.session&&(!v.sessionId||!v.userId||!Number.isFinite(v.expiresAt)))throw error();
 return validateSchema(k,v);
};
const decode=(k,raw,wasPresent,fallback)=>{affected=storageCategory(k);if(raw===null||raw===undefined){if(wasPresent){reason='MISSING_MARKED_RECORD';throw error();}return fallback;}let parsed;try{parsed=JSON.parse(raw);}catch{reason='INVALID_JSON';throw error();}try{return valid(k,parsed);}catch{reason='INVALID_SCHEMA_OR_CONFLICT';throw error();}};
const encode=(k,v)=>{try{return JSON.stringify(valid(k,v));}catch{affected=storageCategory(k);reason="INVALID_NEW_RECORD";throw error();}};
const resetConfirmed=confirmation=>{if(confirmation!=='DELETE_MOCK_DATA')throw Error('storage.resetConfirmation');};
const read=k=>{try{return localStorage.getItem(k);}catch{affected=storageCategory(k.replace(/_present$/,''));reason='READ_FAILED';throw error();}};
function write(k,v){const raw=encode(k,v);
 decode(k,read(k),critical.has(k)&&read(marker(k))!==null,null);
 try{if(k===keys.challenge){localStorage.setItem(k,raw);localStorage.setItem(marker(k),'1');return;}if(critical.has(k))localStorage.setItem(marker(k),'1');localStorage.setItem(k,raw);}catch{reason='WRITE_FAILED';affected=storageCategory(k);throw error();}}
function restoreLoginChallenge(){const k=keys.challenge;const raw=read(k),present=read(marker(k));try{decode(k,raw,present!==null,null);return;}catch{
 const backup={raw,marker:present,reason,archivedAt:new Date().toISOString()};
 try{localStorage.setItem(k+'_recovery_'+Date.now()+'_'+Math.random().toString(36).slice(2),JSON.stringify(backup));localStorage.removeItem(marker(k));localStorage.removeItem(k);}catch{affected=storageCategory(k);reason='CHALLENGE_RECOVERY_WRITE_FAILED';throw error();}
 }}
export const mockStorage={
 async ready(){for(const k of Object.values(keys))if(k!==keys.challenge)decode(k,read(k),critical.has(k)&&read(marker(k))!==null,null);restoreLoginChallenge();if(read(keys.storageSchema)===null)write(keys.storageSchema,{version:schemaVersion});for(const k of critical)if(read(k)!==null&&read(marker(k))===null){try{localStorage.setItem(marker(k),'1');}catch{affected=storageCategory(k);reason='WRITE_FAILED';throw error();}}},
 async retry(){await this.ready();return {status:"RECOVERED"};},
 diagnostic(){return {category:affected,reason};},
 get(k,fallback=null){return decode(k,read(k),critical.has(k)&&read(marker(k))!==null,fallback);},
 set(k,v){write(k,v);}, async persist(k,v){write(k,v);},
 remove(k){if(critical.has(k))throw Error('storage.resetConfirmation');try{localStorage.removeItem(k);}catch{throw error();}},
 clearAll(confirmation){resetConfirmed(confirmation);try{for(const k of Object.values(keys)){localStorage.removeItem(k);localStorage.removeItem(marker(k));}}catch{throw error();}},
};
