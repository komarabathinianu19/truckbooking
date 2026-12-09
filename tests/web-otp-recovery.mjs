import assert from 'node:assert/strict';
const map=new Map();let failKey=null;
globalThis.localStorage={getItem:k=>map.get(k)??null,setItem:(k,v)=>{if(k===failKey)throw Error('write failure');map.set(k,v);},removeItem:k=>map.delete(k)};
const {mockStorage:S}=await import('../web/src/mock/storage/mockStorage.js');const {mockConfig:C}=await import('../web/src/mock/config/mockConfig.js');const A=await import('../web/src/services/authService.js');
C.delayMinMs=C.delayMaxMs=0;const K=C.keys,m=K.challenge+'_present';
const send=()=>A.sendOtp('9123456789');let r=await send();assert(r.success);assert((await A.verifyOtp(r.data.challengeId,C.demoOtp)).success);const users=map.get(K.users);const session=map.get(K.session);map.set('truckhive_test_trucks','preserve');
for(const raw of [null,'{broken','{}']){if(raw===null)map.delete(K.challenge);else map.set(K.challenge,raw);map.set(m,'1');assert((await send()).success);assert.equal(map.get(K.users),users);assert.equal(map.get(K.session),session);assert.equal(map.get('truckhive_test_trucks'),'preserve');console.log('PASS recover challenge',raw);}
assert.equal([...map.keys()].filter(k=>k.startsWith(K.challenge+'_recovery_')).length,3);
failKey=K.challenge;assert.equal((await send()).code,'storage.recoveryRequired');failKey=null;assert((await send()).success);console.log('PASS write error and retry');
map.set(K.users,'broken');assert.equal((await send()).code,'storage.recoveryRequired');assert.equal(map.get(K.users),'broken');map.set(K.users,users);console.log('PASS permanent records protected');
failKey=m;assert.equal((await send()).code,'storage.recoveryRequired');failKey=null;assert((await send()).success);console.log('PASS interrupted marker write');
