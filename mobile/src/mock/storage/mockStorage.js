// AsyncStorage cache with ordered writes and fail-closed error handling.
import AsyncStorage from '@react-native-async-storage/async-storage';
import {mockConfig} from '../config/mockConfig.js';
import {validateSchema,storageCategory,schemaVersion} from './storageSchema.js';
// Permanent ledgers are never reset. A damaged temporary login challenge can be archived and retired.
const keys=mockConfig.keys;
const arrayIds=new Map([[keys.users,'id'],[keys.verificationRecords,'verificationId'],[keys.notifications,'id'],[keys.notificationOutbox,'id']]);
const critical=new Set([keys.users,keys.verificationRecords,keys.challenge,keys.aadhaarChallenge,keys.consents,keys.manualConsents,keys.manualDrafts,keys.storageSchema,keys.identityJournal]);
const marker=k=>k+'_present';
let affected='unknown',reason='UNKNOWN';
const error=()=>new Error('storage.recoveryRequired');
function diagnose(k,code){affected=storageCategory(k);reason=code;return error();}
function warn(){if(typeof __DEV__!=='undefined'&&__DEV__)console.warn('[TruckHive storage]',affected,reason);}
const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const valid=(k,v)=>{
 if(arrayIds.has(k)){const id=arrayIds.get(k);if(!Array.isArray(v)||v.some(x=>!object(x)||typeof x[id]!=='string'||!x[id].trim())||new Set(v.map(x=>x[id])).size!==v.length)throw error();}
 else if(!object(v))throw error();
 if(k===keys.session&&(!v.sessionId||!v.userId||!Number.isFinite(v.expiresAt)))throw error();
 return validateSchema(k,v);
};
const decode=(k,raw,wasPresent,fallback)=>{if(raw===null||raw===undefined){if(wasPresent)throw diagnose(k,'MISSING_MARKED_RECORD');return fallback;}let parsed;try{parsed=JSON.parse(raw);}catch{throw diagnose(k,'INVALID_JSON');}try{return valid(k,parsed);}catch{throw diagnose(k,'INVALID_SCHEMA_OR_CONFLICT');}};
const encode=(k,v)=>{try{return JSON.stringify(valid(k,v));}catch{throw diagnose(k,'INVALID_NEW_RECORD');}};
const resetConfirmed=confirmation=>{if(confirmation!=='DELETE_MOCK_DATA')throw Error('storage.resetConfirmation');};
const cache=new Map();let loading=null,queue=Promise.resolve(),fault=false,hydrated=false;
const check=()=>{if(fault||!hydrated)throw error();};
function enqueue(fn,isolated=false){const job=queue.then(async()=>{check();await fn();});queue=job.catch(()=>{if(!isolated){fault=true;warn();}});return job;}
function write(k,v){check();const raw=encode(k,v);decode(k,cache.get(k),critical.has(k)&&cache.has(marker(k)),null);return {raw,k};}
async function save(k,raw){try{
 // A login challenge is disposable, and its marker must never precede its data.
 if(k===keys.challenge){await AsyncStorage.setItem(k,raw);await AsyncStorage.setItem(marker(k),'1');return;}
 if(critical.has(k))await AsyncStorage.setItem(marker(k),'1');await AsyncStorage.setItem(k,raw);
 }catch{throw diagnose(k,'WRITE_FAILED');}}
async function restoreLoginChallenge(){const k=keys.challenge;try{decode(k,cache.get(k),cache.has(marker(k)),null);return;}catch{
 // Only the temporary login challenge is eligible. Archive the exact original
 // string and marker before retiring it. Never modify users or identity ledgers.
 const backup={raw:cache.get(k)??null,marker:cache.get(marker(k))??null,reason,archivedAt:new Date().toISOString()};
 try{const backupKey=k+'_recovery_'+Date.now()+'_'+Math.random().toString(36).slice(2);await AsyncStorage.setItem(backupKey,JSON.stringify(backup));await AsyncStorage.removeItem(marker(k));await AsyncStorage.removeItem(k);cache.delete(marker(k));cache.delete(k);}catch{throw diagnose(k,'CHALLENGE_RECOVERY_WRITE_FAILED');}
 }}
export const mockStorage={
 async ready(){if(!loading)loading=(async()=>{try{
 const all=Object.values(keys),expected=[...all,...all.filter(k=>critical.has(k)).map(marker)];let values;
 try{values=await AsyncStorage.multiGet(expected);}catch{throw diagnose(undefined,'READ_FAILED');}
 if(!Array.isArray(values)||values.length!==expected.length||new Set(values.map(x=>x[0])).size!==expected.length||expected.some(k=>!values.some(x=>x[0]===k)))throw diagnose(undefined,'PARTIAL_HYDRATION');
 for(const [k,v] of values)if(v!==null&&v!==undefined)cache.set(k,v);
 // Validate permanent data before touching any temporary challenge.
 for(const k of all)if(k!==keys.challenge)decode(k,cache.get(k),critical.has(k)&&cache.has(marker(k)),null);
 await restoreLoginChallenge();
 if(!cache.has(keys.storageSchema)){const raw=JSON.stringify({version:schemaVersion});await save(keys.storageSchema,raw);cache.set(marker(keys.storageSchema),'1');cache.set(keys.storageSchema,raw);}
 for(const k of critical)if(cache.has(k)&&!cache.has(marker(k))){try{await AsyncStorage.setItem(marker(k),'1');cache.set(marker(k),'1');}catch{throw diagnose(k,'WRITE_FAILED');}}
 affected='unknown';reason='NONE';hydrated=true;
 }catch{fault=true;warn();throw error();}})();await loading;await queue;check();},
 async retry(){await queue;cache.clear();fault=false;hydrated=false;loading=null;queue=Promise.resolve();await this.ready();return {status:"RECOVERED"};},
 diagnostic(){return {category:affected,reason};},
 get(k,fallback=null){check();return decode(k,cache.get(k),critical.has(k)&&cache.has(marker(k)),fallback);},
 set(k,v){const {raw}=write(k,v);cache.set(k,raw);if(critical.has(k))cache.set(marker(k),'1');enqueue(()=>save(k,raw)).catch(()=>{});},
 async persist(k,v){await this.ready();const {raw}=write(k,v);try{await enqueue(()=>save(k,raw),k===keys.notifications||k===keys.notificationOutbox||(k===keys.identityJournal&&v.pending===null));cache.set(k,raw);if(critical.has(k))cache.set(marker(k),'1');}catch{affected=storageCategory(k);reason='WRITE_FAILED';throw error();}},
 remove(k){check();if(critical.has(k))throw Error('storage.resetConfirmation');cache.delete(k);enqueue(()=>AsyncStorage.removeItem(k)).catch(()=>{});},
 async clearAll(confirmation){resetConfirmed(confirmation);await queue;try{for(const k of Object.values(keys)){await AsyncStorage.removeItem(k);await AsyncStorage.removeItem(marker(k));}cache.clear();fault=false;hydrated=false;loading=null;queue=Promise.resolve();await this.ready();}catch{fault=true;throw error();}},
};
