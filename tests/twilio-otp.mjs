// Client side of the Twilio login OTP, against a fake backend (no network). Run: node tests/twilio-otp.mjs web|mobile
import assert from 'node:assert/strict';
const app=process.argv[2],map=new Map();globalThis.localStorage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};globalThis.__DEV__=true;
const root=new URL('../'+app+'/src/',import.meta.url).href;const imp=p=>import(root+p);
const {mockStorage:S}=await imp('mock/storage/mockStorage.js');const {mockConfig:C}=await imp('mock/config/mockConfig.js');
const {createTwilioAuth}=await imp('services/twilioAuth.js');const {demoAdmin}=await imp('mock/data/users.mock.js');
await S.ready();
// Fake backend: remembers the code per number, answers like OtpController does.
const codes=new Map(),calls=[];let down=false,limited=false;
const reply=(status,body)=>({ok:status<400,status,text:async()=>JSON.stringify(body)});
const fetchImpl=async(url,init)=>{calls.push({url,body:JSON.parse(init.body)});if(down)throw new TypeError('network');const b=JSON.parse(init.body);
 if(url.endsWith('/auth/otp/send')){if(limited)return reply(429,{success:false,code:'RATE_LIMITED'});if(!/^\+91[6-9]\d{9}$/.test(b.mobile))return reply(400,{success:false,code:'INVALID_MOBILE'});codes.set(b.mobile,'482913');return reply(200,{success:true,data:{maskedMobile:'x',expiresIn:600,resendAfter:30,otpLength:6}});}
 if(!codes.has(b.mobile))return reply(400,{success:false,code:'OTP_EXPIRED'});if(b.code!==codes.get(b.mobile))return reply(400,{success:false,code:'INVALID_OTP'});codes.delete(b.mobile);return reply(200,{success:true,data:{verified:true}});};
const a=createTwilioAuth({baseUrl:'http://api.test/api/v1',fetchImpl});
let n=0,fail=0;const test=async(name,fn)=>{try{await fn();n++;console.log('PASS',name)}catch(e){fail++;console.log('FAIL',name,e.message)}};
let ch;
await test('send posts the number to the backend and stores a challenge without the code',async()=>{const r=await a.sendOtp('+919876500777');assert(r.success,JSON.stringify(r));assert.equal(calls.at(-1).url,'http://api.test/api/v1/auth/otp/send');assert.deepEqual(calls.at(-1).body,{mobile:'+919876500777'});assert.equal(r.data.maskedMobile,'+91******0777');assert.equal(a.getDemoHint(),null);ch=r.data.challengeId;const g=await a.getActiveChallenge();assert(g.success);assert.equal(g.data.challengeId,ch);assert(!JSON.stringify(S.get(C.keys.challenge)).includes('482913'));});
await test('wrong code is rejected with attempts left',async()=>{const r=await a.verifyOtp(ch,'000000');assert.equal(r.code,'INVALID_OTP');assert.equal(r.attemptsLeft,C.maxAttempts-1);});
await test('correct code creates a user and session',async()=>{const r=await a.verifyOtp(ch,'482913');assert(r.success,JSON.stringify(r));assert.equal(r.data.isNewUser,true);assert.equal(r.data.user.mobileNumber,'+919876500777');assert(S.get(C.keys.session).userId===r.data.user.id);assert.equal(S.get(C.keys.challenge).status,'CONSUMED');});
await test('used challenge cannot be verified again',async()=>{const r=await a.verifyOtp(ch,'482913');assert.equal(r.code,'CHALLENGE_NOT_FOUND');});
await test('returning user keeps the same id',async()=>{const first=S.get(C.keys.users).find(u=>u.mobileNumber==='+919876500777').id;const s=await a.sendOtp('+919876500777');const v=await a.verifyOtp(s.data.challengeId,'482913');assert(v.success);assert.equal(v.data.isNewUser,false);assert.equal(v.data.user.id,first);});
await test('five wrong codes lock the challenge',async()=>{const s=await a.sendOtp('+919876500888');let r;for(let i=0;i<C.maxAttempts;i++)r=await a.verifyOtp(s.data.challengeId,'111111');assert.equal(r.code,'MAX_ATTEMPTS');assert.equal((await a.verifyOtp(s.data.challengeId,'482913')).success,false);});
await test('resend is blocked during cooldown, then sends a new challenge',async()=>{const s=await a.sendOtp('+919876500999');assert.equal((await a.resendOtp(s.data.challengeId)).code,'RESEND_COOLDOWN');const c=S.get(C.keys.challenge);S.set(C.keys.challenge,{...c,resendAfterAt:c.createdAt});await S.ready();const before=calls.length;const r=await a.resendOtp(s.data.challengeId);assert(r.success,JSON.stringify(r));assert.equal(calls.length,before+1);assert.notEqual(r.data.challengeId,s.data.challengeId);});
await test('backend rate limit and invalid mobile map to known codes',async()=>{limited=true;assert.equal((await a.sendOtp('+919876501111')).code,'RATE_LIMITED');limited=false;assert.equal((await a.sendOtp('+915876501111')).code,'INVALID_MOBILE');});
await test('network failure shows the generic service error and keeps no challenge',async()=>{await a.cancelChallenge();down=true;const r=await a.sendOtp('+919876502222');down=false;assert.equal(r.code,'SERVICE_FAILURE');assert.equal((await a.getActiveChallenge()).success,false);});
await test('expired code at the provider is reported as expired',async()=>{const s=await a.sendOtp('+919876503333');codes.delete('+919876503333');assert.equal((await a.verifyOtp(s.data.challengeId,'482913')).code,'OTP_EXPIRED');});
await test('the demo reviewer number can never log in through a real OTP',async()=>{const s=await a.sendOtp(demoAdmin.mobileNumber);const r=await a.verifyOtp(s.data.challengeId,'482913');assert.equal(r.success,false);assert.equal(r.code,'ACCESS_DENIED');});
console.log(app,JSON.stringify({passed:n,failed:fail}));if(fail)process.exitCode=1;
