// Backend adapter and client rules, checked against openapi.yaml with a fake fetch.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const spec=JSON.parse(readFileSync(new URL('../openapi.yaml',import.meta.url)));
let passed=0,failed=0;
for(const app of ['web','mobile']){
 const load=n=>import(`../${app}/src/services/${n}.js`);
 const {createApiClient}=await load('apiClient'),{createBackendMarketplace}=await load('backendMarketplace'),{resolveConfig}=await load('appConfig');
 const test=async(n,f)=>{try{await f();passed++;}catch(e){failed++;console.log('FAIL',app,n,e.message);}};
 const res=(status,body)=>({ok:status<300,status,text:async()=>JSON.stringify(body)});
 await test('production cannot run on mocks',()=>{assert.throws(()=>resolveConfig({appEnv:'production'}),/backend/);assert.equal(resolveConfig({}).mode,'mock');});
 await test('missing base URL fails clearly',()=>assert.rejects(createApiClient({}).request('GET','/x'),/apiNotConfigured/));
 await test('network failure surfaces; reads retry once, writes never',async()=>{let n=0;const c=createApiClient({baseUrl:'http://x',fetchImpl:async()=>{n++;throw Error('down');}});await assert.rejects(c.request('GET','/a'),/apiUnavailable/);assert.equal(n,2);n=0;await assert.rejects(c.request('POST','/a',{}),/apiUnavailable/);assert.equal(n,1);});
 await test('timeout and conflict are normalised',async()=>{const slow=createApiClient({baseUrl:'http://x',timeoutMs:10,fetchImpl:(u,o)=>new Promise((_,j)=>o.signal.addEventListener('abort',()=>j(Error('a'))))});await assert.rejects(slow.request('POST','/a',{}),/apiTimeout/);await assert.rejects(createApiClient({baseUrl:'http://x',fetchImpl:async()=>res(409,{})}).request('POST','/a',{}),/stale/);});
 await test('every adapter call exists in openapi and writes are idempotent',async()=>{
  const calls=[];const m=createBackendMarketplace(createApiClient({baseUrl:'http://x',getToken:()=>'t',fetchImpl:async(url,o)=>{calls.push([o.method,new URL(url).pathname,o.headers]);return res(200,o.method==='GET'?{items:[]}:{});}}));
  const trip=Object.keys((await import(`../${app}/src/mock/utils/tripEngine.js`)).TRANSITIONS);
  for(const k of Object.keys(m))if(!['trip','aftercare'].includes(k))await m[k]('ID','accept',{});
  for(const a of trip)await m.trip('ID',a);
  for(const a of ['proposeCharge','approveCharge','rejectCharge','reportPayment','ackPayment','disputePayment','raiseIssue','replyIssue','closeIssue','escalateIssue','rate'])await m.aftercare('ID',a);
  for(const [method,path,headers] of calls){const hit=Object.entries(spec.paths).some(([p,v])=>v[method.toLowerCase()]&&new RegExp('^'+p.replace(/{\w+}/g,'[^/]+')+'$').test(path));assert(hit,method+' '+path);assert.equal(headers.Authorization,'Bearer t');if(method!=='GET')assert(headers['Idempotency-Key']);}
 });
 await test('mock service and backend adapter expose the same operations',async()=>{const src=readFileSync(new URL(`../${app}/src/mock/services/truckAvailability.mock.js`,import.meta.url),'utf8');const body=src.slice(src.indexOf('export const truckMock={'));const names=[...body.matchAll(/^ (\w+):/gm)].map(x=>x[1]).sort();assert.deepEqual(Object.keys(createBackendMarketplace({})).sort(),names);});
 await test('damaged booking storage is preserved, not reset',async()=>{if(app!=='web')return;let raw='{broken';globalThis.localStorage={getItem:()=>raw,setItem:(k,v)=>{raw=v;}};const {readLedger,writeLedger}=await import('../web/src/mock/storage/truckLedger.js');await assert.rejects(readLedger(),/storageError/);await assert.rejects(writeLedger({trucks:[],listings:[],requests:[]}),/storageError/);assert.equal(raw,'{broken');});
}
console.log(JSON.stringify({passed,failed}));process.exitCode=failed?1:0;
