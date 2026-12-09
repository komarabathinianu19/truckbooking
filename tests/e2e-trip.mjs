// Real-browser check of a whole booking through the rendered web UI.
// Usage: `npm run dev` in web/, then `node tests/e2e-trip.mjs [baseUrl] [screenshotDir]`.
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);const {chromium}=require('playwright');
const base=process.argv[2]||'http://127.0.0.1:5173',shots=process.argv[3];
const browser=await chromium.launch();const page=await browser.newPage({viewport:{width:390,height:844}});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
const OWNER='9876500123',CUSTOMER='9876500456';
const ready=async()=>{await page.waitForTimeout(1900);const c=page.getByRole('button',{name:'Continue',exact:true});if(await c.count())await c.click();await page.waitForTimeout(300);};
await page.goto(base);await ready();
let requestId=await page.evaluate(async([OWNER,CUSTOMER])=>{
 const m=p=>import('/src/mock/'+p);
 const {mockStorage:S}=await m('storage/mockStorage.js'),{mockConfig:C}=await m('config/mockConfig.js'),{authMock:a}=await m('services/auth.mock.js'),{aadhaarMock:b}=await m('services/aadhaarVerification.mock.js'),T=await m('services/truckAvailability.mock.js');
 const t=T.truckMock;await S.ready();
 const login=async(n,otp=C.demoOtp)=>{const c=await a.sendOtp(n);const v=await a.verifyOtp(c.data.challengeId,otp);if(!v.success)throw Error(JSON.stringify(v));await S.ready();};
 const verify=async n=>{await b.saveConsent();const c=await b.sendOtp(n);await b.verifyOtp(c.data.challengeId,C.aadhaar.otp);await b.getIdentityDetails(c.data.challengeId);await b.confirm(c.data.challengeId);};
 const files=(k,p)=>Object.fromEntries(k.map(x=>[x,{ref:p+x,name:x+'.jpg',mime:'image/jpeg',size:10}]));
 await login(OWNER);await verify('200000001234');const d=await t.draft();
 await t.save(d.id,{step:4,reg:'TS09AB1234',rc:T.demoRC('TS09AB1234'),spec:{type:'heavy',body:'open',capacity:'16',wheels:'10',length:'20',width:'8',height:'8'},docs:files(T.DOCS,'d'),photos:files(T.PHOTOS,'p'),declaration:true});
 await t.submit(d.id);await login('+919000000001',C.demoAdminOtp);await t.decide(d.id,1,'APPROVED',Object.fromEntries(T.REVIEW_ITEMS.map(k=>[k,true])),'');
 await login(OWNER);const date=new Date(Date.now()+172800000).toISOString().slice(0,10);
 const l=await t.publish(d.id,{location:'Hyderabad',date,time:'12:00',destinationMode:'any',fareMode:'negotiable',fare:'12000'});
 await login(CUSTOMER);await verify('200000005678');const r=await t.request(l.id,{destination:'Pune',load:'10',offer:'12000'});
 await login(OWNER);await t.respond(r.id,'accept');return r.id;
},[OWNER,CUSTOMER]);
const as=async(mobile)=>{await page.evaluate(async n=>{const {authMock:a}=await import('/src/mock/services/auth.mock.js'),{mockConfig:C}=await import('/src/mock/config/mockConfig.js');const c=await a.sendOtp(n);const v=await a.verifyOtp(c.data.challengeId,C.demoOtp);if(!v.success)throw Error(JSON.stringify(v));},mobile);
 const owner=mobile===OWNER;await page.goto(base+(owner?'/truck-availability':'/truck-booking'));await ready();
 await page.getByRole('button',{name:owner?'Booking':/^(My )?Bookings?$/}).last().click();await page.waitForTimeout(300);
 await page.getByRole('button',{name:new RegExp(requestId)}).click();await page.waitForTimeout(300);};
const press=async name=>{await page.getByRole('button',{name,exact:true}).click();await page.waitForTimeout(700);};
const fill=async(label,v)=>page.getByLabel(label).fill(v);
const snap=async n=>{if(shots)await page.screenshot({path:`${shots}/${n}.png`,fullPage:true});};
let passed=0;const step=async(n,fn)=>{await fn();passed++;console.log('PASS',n);};
try{
 await step('owner assigns driver and reaches pickup',async()=>{await as(OWNER);await press('Assign driver');await fill('Driver name','Demo Driver').catch(()=>page.locator('label:has-text("Name") input').first().fill('Demo Driver'));await page.locator('label:has-text("obile") input').fill('9876543210');await page.locator('label:has-text("icen") input').fill('TS123456');await press('Assign driver');await press('Start towards pickup');await press('Reached pickup');});
 let code;
 await step('customer receives pickup code',async()=>{await as(CUSTOMER);await press('Get pickup code (demo)');code=(await page.locator('[role=status] p.text-3xl').innerText()).trim();await snap('customer-pickup-code');});
 await step('owner: wrong code refused, right code accepted, loading recorded',async()=>{await as(OWNER);await press('Verify pickup code');await fill('6-digit code','000000');await press('Verify pickup code');await page.getByText('Incorrect code.').first().waitFor();await fill('6-digit code',code);await press('Verify pickup code');await press('Start loading');await press('Record loaded goods');await fill('Actual weight (tonnes)','10');await fill('Packages','20');await press('Record loaded goods');await snap('owner-loaded');});
 await step('customer confirms load',async()=>{await as(CUSTOMER);await press('Confirm loaded goods');});
 await step('owner transports and unloads',async()=>{await as(OWNER);await press('Start transportation');await press('Reached destination');await press('Start unloading');await press('Record delivered goods');await fill('Actual weight (tonnes)','10');await fill('Packages','20');await press('Record delivered goods');});
 await step('customer gets delivery code',async()=>{await as(CUSTOMER);await press('Get delivery code (demo)');code=(await page.locator('[role=status] p.text-3xl').innerText()).trim();});
 await step('owner verifies delivery; proof shown',async()=>{await as(OWNER);await press('Verify delivery code');await fill('6-digit code',code);await press('Verify delivery code');await page.getByText(/Proof of delivery/).waitFor();await snap('owner-delivered');});
 await step('second booking: breakdown, failed delivery, approved return, charge',async()=>{
  requestId=await page.evaluate(async([OWNER,CUSTOMER])=>{const {truckMock:t}=await import('/src/mock/services/truckAvailability.mock.js'),{authMock:a}=await import('/src/mock/services/auth.mock.js'),{mockConfig:C}=await import('/src/mock/config/mockConfig.js');
   const login=async n=>{const c=await a.sendOtp(n);const v=await a.verifyOtp(c.data.challengeId,C.demoOtp);if(!v.success)throw Error(JSON.stringify(v));};
   await login(OWNER);const truck=(await t.list())[0];await t.makeAvailable(truck.id);const date=new Date(Date.now()+259200000).toISOString().slice(0,10);
   const l=await t.publish(truck.id,{location:'Hyderabad',date,time:'12:00',destinationMode:'any',fareMode:'negotiable',fare:'9000'});
   await login(CUSTOMER);const r=await t.request(l.id,{destination:'Nagpur',load:'8',offer:'9000'});await login(OWNER);await t.respond(r.id,'accept');
   await t.trip(r.id,'driver',{name:'Demo Driver',mobile:'9876543210',license:'TS123456'});await t.trip(r.id,'depart');await t.trip(r.id,'arrivePickup');
   await login(CUSTOMER);const code=(await t.trip(r.id,'pickupCode')).otp.code;await login(OWNER);await t.trip(r.id,'verifyPickup',{code});await t.trip(r.id,'startLoading');await t.trip(r.id,'finishLoading',{weight:8,packages:5,condition:'good'});
   await login(CUSTOMER);await t.trip(r.id,'confirmLoading');await login(OWNER);await t.trip(r.id,'start');return r.id;},[OWNER,CUSTOMER]);
  await as(OWNER);await press('Report breakdown');await fill('Remarks','Flat tyre').catch(()=>fill('Reason','Flat tyre'));await press('Report breakdown');await snap('owner-breakdown');
  await press('Repaired – resume trip');await fill('Reason','Tyre changed');await press('Repaired – resume trip');await press('Reached destination');
  await press('Cannot deliver');await fill('Reason','Warehouse closed');await press('Cannot deliver');await press('Propose return');await fill('Current place','Hyderabad');await fill('Reason','Warehouse closed');await press('Propose return');
  await press('Propose extra charge');await page.getByLabel('Charge type').selectOption('charge_return');await fill('Amount (₹)','1500');await fill('Remarks','Return distance');await press('Propose extra charge');
  await as(CUSTOMER);await press('Approve charge');await page.getByText(/Total with approved charges: ₹10,500/).waitFor();await press('Approve return');
  await as(OWNER);await press('Reached return point');await press('Record returned goods');await fill('Actual weight (tonnes)','8');await fill('Packages','5');await press('Record returned goods');
  await as(CUSTOMER);await press('Get return code (demo)');const rc=(await page.locator('[role=status] p.text-3xl').innerText()).trim();
  await as(OWNER);await press('Verify return code');await fill('6-digit code',rc);await press('Verify return code');await page.getByRole('heading',{name:'Goods returned'}).waitFor();await snap('owner-returned');
 });
 await step('notification opens the booking; escalated issue reaches admin and is closed',async()=>{
  await as(CUSTOMER);await press('Raise an issue');await fill('Remarks','Seal was broken');await press('Raise an issue');await press('Ask admin to review');await page.getByText('Sent to admin for review.').waitFor();
  await page.evaluate(async n=>{const {authMock:a}=await import('/src/mock/services/auth.mock.js'),{mockConfig:C}=await import('/src/mock/config/mockConfig.js');const c=await a.sendOtp(n);await a.verifyOtp(c.data.challengeId,C.demoOtp);},OWNER);
  await page.goto(base+'/truck-availability');await ready();await page.getByRole('button',{name:/● .*Issue sent to admin/}).click();await page.getByText('Seal was broken').waitFor();await snap('owner-from-notification');
  await page.evaluate(async()=>{const {authMock:a}=await import('/src/mock/services/auth.mock.js'),{mockConfig:C}=await import('/src/mock/config/mockConfig.js');const c=await a.sendOtp('+919000000001');await a.verifyOtp(c.data.challengeId,C.demoAdminOtp);});
  await page.goto(base+'/admin');await ready();await page.getByRole('button',{name:/Truck/}).first().click();await page.getByText('Escalated booking issues').waitFor();await fill('Remarks','Photos reviewed');await press('Reply and close');await page.getByText('No records',{exact:false}).or(page.getByText('Seal was broken')).first().waitFor();if(await page.getByText('Seal was broken').count())throw Error('issue still listed');await snap('admin-issues');
 });
}catch(e){console.log('FAIL',e.message.split('\n').slice(0,6).join(' | '));if(shots)await page.screenshot({path:shots+'/failure.png',fullPage:true});process.exitCode=1;}
console.log(JSON.stringify({passed,of:9,pageErrors:errors}));await browser.close();
