import {addNotice,noticeOther,noticesFor} from '../utils/notices.js';
import {applyAftercare,applyAdminIssue} from '../utils/aftercare.js';
import {applyTrip,viewFor} from '../utils/tripEngine.js';
import {validateBooking} from '../utils/bookingValidation.js';
import {normalizePin} from '../utils/mapLocations.js';
import {validateAvailability,scheduleTimestamp,localDateString,normalizeAvailabilityTime} from '../utils/availabilitySchedule.js';
import {getSessionUser,trustedIdentity,isAuthorizedReviewer} from './session.mock.js';
import {mockStorage} from '../storage/mockStorage.js';
import {readLedger,writeLedger} from '../storage/truckLedger.js';
export const DOCS=['rc','insurance','fitness','permit','pollution','tax'];
export const PHOTOS=['front','rear','left','right','speedometer','interior'];
export const TYPES=['mini','pickup','light','medium','heavy','container','trailer','tanker','tipper','reefer'];
export const BODIES=['open','closed','flatbed','container','tanker','tipper','reefer'];
export const WHEELS=['4','6','8','10','12','14','16','18','22'];
export const FUELS=['diesel','petrol','cng','electric','hybrid'];
export const RC_FIELDS=['registeredOwner','manufacturer','model','year','fuel','rcValidity'];
export const SPEC_FIELDS=['type','body','capacity','wheels','length','width','height'];
export const REVIEW_ITEMS=['details',...DOCS,...PHOTOS];
const now=()=>new Date().toISOString();
const id=p=>p+'-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10);
const fail=k=>{throw new Error(k);};
const text=v=>String(v??'').trim();
const positive=v=>Number.isFinite(Number(v))&&Number(v)>0;
const date=v=>/^\d{4}-\d{2}-\d{2}$/.test(v||'')&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
const futureDate=v=>date(v)&&v>=localDateString();
export const normalizeReg=v=>text(v).toUpperCase().replace(/[\s-]/g,'');
export const validReg=v=>/^(?:[A-Z]{2}\d{1,2}[A-Z]{0,3}\d{4}|\d{2}BH\d{4}[A-Z]{1,2})$/.test(normalizeReg(v));
export const blank=()=>({step:1,ownerType:'individual',companyName:'',gst:'',reg:'',rcMode:'manual',rc:{},spec:{},docs:{},photos:{},declaration:false});
const fileValid=(f,photo)=>f&&typeof f.ref==='string'&&f.ref&&typeof f.name==='string'&&f.name&&Number.isFinite(f.size)&&f.size>0&&f.size<=10*1024*1024&&(/^(image\/(jpeg|png|webp))$/.test(f.mime)||(!photo&&f.mime==='application/pdf'));
export function validateStep(a,step){
 if(step===1){if(!['individual','company'].includes(a.ownerType))fail('ownerInvalid');if(a.ownerType==='company'&&!text(a.companyName))fail('companyRequired');if(a.ownerType==='company'&&text(a.gst)&&!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(text(a.gst).toUpperCase()))fail('gstInvalid');if(!validReg(a.reg))fail('regInvalid');if(!RC_FIELDS.every(k=>text(a.rc?.[k]))||!FUELS.includes(a.rc.fuel)||!/^\d{4}$/.test(a.rc.year)||+a.rc.year<1950||+a.rc.year>new Date().getFullYear()||!futureDate(a.rc.rcValidity))fail('rcInvalid');if(!TYPES.includes(a.spec?.type)||!BODIES.includes(a.spec.body)||!WHEELS.includes(a.spec.wheels)||!['capacity','length','width','height'].every(k=>positive(a.spec[k])))fail('specInvalid');}
 if(step===2&&!DOCS.every(k=>fileValid(a.docs?.[k],false)))fail('docsRequired');
 if(step===3&&(!PHOTOS.every(k=>fileValid(a.photos?.[k],true))||new Set(PHOTOS.map(k=>a.photos[k].fingerprint||a.photos[k].ref)).size!==6))fail('photosRequired');
 if(step===4&&!a.declaration)fail('declareRequired');
 return true;
}
export function demoRC(reg){const r=normalizeReg(reg);if(r!=='TS09AB1234')return null;return {registeredOwner:'Demo Transport Owner',manufacturer:'Tata',model:'LPT 1613',year:'2022',fuel:'diesel',rcValidity:'2035-12-31'};}
const listeners=new Set();
export function subscribeMarketplace(listener){listeners.add(listener);return ()=>listeners.delete(listener);}
function notify(){for(const listener of [...listeners]){try{listener();}catch{}}}
const pending=r=>['REQUESTED','COUNTERED'].includes(r.status);
function transition(r,status){r.history=[...(r.history||[{status:r.status,at:r.createdAt}]),{status,at:now()}];r.status=status;r.updatedAt=now();}
function closeRequests(db,x){for(const r of db.requests)if(r.listingId===x.id&&pending(r)){transition(r,'UNAVAILABLE');addNotice(r,r.customerId,'unavailable');}}
const busyTruck=(db,truckId)=>db.requests.some(r=>r.truckId===truckId&&['CONFIRMED','IN_TRANSIT'].includes(r.status));
function bookingState(db,t){if(busyTruck(db,t.id))return 'BOOKED';if(t.bookingState==='AWAITING_AVAILABILITY')return t.bookingState;if(!t.bookingState&&db.requests.some(r=>r.truckId===t.id&&r.status==='COMPLETED')&&!db.listings.some(x=>x.truckId===t.id&&x.status==='AVAILABLE'&&!x.direct&&scheduleTimestamp(x.date,x.time)>Date.now()))return 'AWAITING_AVAILABILITY';return 'AVAILABLE';}
function marketable(db,x){const t=db.trucks.find(t=>t.id===x.truckId&&t.userId===x.userId);return x.status==='AVAILABLE'&&scheduleTimestamp(x.date,x.time)>Date.now()&&t?.status==='APPROVED'&&bookingState(db,t)==='AVAILABLE';}
function publicPhoto(f){return f?{ref:f.ref,mime:f.mime,size:f.size,name:'Truck photo'}:null;}
function catalogEntry(db,t){return {id:'DIRECT-'+t.id,truckId:t.id,reg:t.reg,spec:Object.fromEntries(SPEC_FIELDS.map(k=>[k,t.spec?.[k]])),manufacturer:t.rc?.manufacturer||'',model:t.rc?.model||'',fuel:t.rc?.fuel||'',location:'',locationPin:'',date:'',time:'',destinationMode:'any',destination:'',destinationPin:'',fareMode:'negotiable',fare:null,notes:'',status:bookingState(db,t),direct:true,verified:true,photo:publicPhoto(t.photos?.front),gallery:['front','rear','left','right'].map(k=>({key:k,file:publicPhoto(t.photos?.[k])})).filter(x=>x.file)};}

function publicListing(db,x){const t=db.trucks.find(t=>t.id===x.truckId&&t.userId===x.userId);const spec=Object.fromEntries(SPEC_FIELDS.map(k=>[k,x.spec?.[k]]));const photo=t?.photos?.front;return {id:x.id,truckId:x.truckId,reg:x.reg,spec,location:x.location,locationPin:x.locationPin||'',date:x.date,time:x.time,destinationMode:x.destinationMode,destination:x.destination,destinationPin:x.destinationPin||'',fareMode:x.fareMode,fare:x.fare,notes:x.notes||'',status:x.status,verified:t?.status==='APPROVED',photo:photo?{ref:photo.ref,mime:photo.mime,size:photo.size,name:'Truck photo'}:null};}
function listingFields(data){data=validateAvailability(data);return {location:data.location,locationPin:normalizePin(data.locationPin),date:data.date,time:data.time,destinationMode:data.destinationMode,destination:data.destination,destinationPin:data.destinationMode==='preferred'?normalizePin(data.destinationPin):'',fareMode:data.fareMode,fare:data.fare,notes:data.notes};}
let queue=Promise.resolve();
function run(fn,write=false){const p=queue.then(async()=>{await mockStorage.ready();const db=await readLedger();const user=getSessionUser();if(!user)fail('access');const expired=db.listings.filter(x=>x.status==='AVAILABLE'&&!marketable(db,x));for(const x of expired){x.status='EXPIRED';x.updatedAt=now();closeRequests(db,x);}if(expired.length){await writeLedger(db);notify();}const out=await fn(db,user);if(write){await writeLedger(db);notify();}return JSON.parse(JSON.stringify(out??null));});queue=p.catch(()=>{});return p;}
function owner(u){if(!trustedIdentity(u)||isAuthorizedReviewer())fail('verifyRequired');return u;}
function admin(){if(!isAuthorizedReviewer())fail('access');}
function own(db,u,truckId){owner(u);const a=db.trucks.find(t=>t.id===truckId&&t.userId===u.id);if(!a)fail('access');return a;}
function editable(a){return ['DRAFT','CORRECTION_REQUIRED'].includes(a.status);}
function unique(db,a){if(db.trucks.some(t=>t.id!==a.id&&t.status!=='REJECTED'&&t.status!=='DRAFT'&&normalizeReg(t.reg)===normalizeReg(a.reg)))fail('duplicate');}
const snapshot=u=>({id:u.id,name:u.fullName||'',mobile:u.mobileNumber,address:u.address||null,verificationId:u.verificationId});
function change(db,a,status,remarks='',targets=[]){a.status=status;a.remarks=remarks;a.targets=targets;a.updatedAt=now();a.history.push({status,remarks,targets,at:a.updatedAt});}
function checkPosting(db,u,truckId,listingId){
 const a=own(db,u,truckId);if(a.status!=='APPROVED')fail('approvedRequired');if(bookingState(db,a)!=='AVAILABLE')fail('truckNotAvailable');
 if(listingId){const x=db.listings.find(x=>x.id===listingId&&x.truckId===truckId&&x.userId===u.id);if(!x)fail('access');if(!marketable(db,x))fail('listingUnavailable');if(db.requests.some(r=>r.listingId===x.id&&pending(r)))fail('pendingListingRequests');}
 else if(db.listings.some(x=>x.truckId===a.id&&!x.direct&&['AVAILABLE','RESERVED','IN_TRANSIT'].includes(x.status)))fail('listingExists');
 return a;
}
const draftFields=data=>({...Object.fromEntries(['location','locationPin','date','time','destinationMode','destination','destinationPin','fareMode','fare','notes'].map(k=>[k,text(data[k]).slice(0,k==='notes'?300:500)])),prefilled:!!data.prefilled});
export const truckMock={
 checkAvailability:(truckId,data,listingId)=>run((db,u)=>{checkPosting(db,u,truckId,listingId);listingFields(data);return true;}),
 saveAvailabilityDraft:(truckId,data)=>run((db,u)=>{const a=checkPosting(db,u,truckId);a.availabilityDraft=draftFields(data);a.updatedAt=now();return a.availabilityDraft;},true),
 list:()=>run((db,u)=>{owner(u);return db.trucks.filter(a=>a.userId===u.id).map(a=>({...a,bookingState:a.status==='APPROVED'?bookingState(db,a):null}));}),
 draft:()=>run((db,u)=>{owner(u);const a={...blank(),id:id('TRK'),userId:u.id,owner:snapshot(u),status:'DRAFT',revision:0,history:[],remarks:'',targets:[],createdAt:now(),updatedAt:now()};db.trucks.push(a);return a;},true),
 save:(truckId,data)=>run((db,u)=>{const a=own(db,u,truckId);if(!editable(a))fail('locked');for(const k of Object.keys(blank()))if(k in data)a[k]=data[k];a.reg=normalizeReg(a.reg);if(a.step>1&&validReg(a.reg))unique(db,a);a.owner=snapshot(u);a.updatedAt=now();return a;},true),
 submit:(truckId)=>run((db,u)=>{const a=own(db,u,truckId);if(!editable(a))fail('locked');for(let i=1;i<=4;i++)validateStep(a,i);unique(db,a);a.revision++;a.submittedAt=now();change(db,a,'PENDING_REVIEW');return a;},true),
 reviews:()=>run(db=>{admin();return db.trucks.filter(a=>a.status!=='DRAFT');}),
 decide:(truckId,revision,status,checks,remarks,targets=[])=>run(db=>{admin();const a=db.trucks.find(x=>x.id===truckId);if(!a||a.status!=='PENDING_REVIEW'||a.revision!==revision)fail('stale');if(!['APPROVED','CORRECTION_REQUIRED','REJECTED'].includes(status))fail('access');if(status==='APPROVED'){if(!REVIEW_ITEMS.every(k=>checks?.[k]===true))fail('checksRequired');for(let i=1;i<=4;i++)validateStep(a,i);unique(db,a);}else if(!text(remarks))fail('remarksRequired');if(status==='CORRECTION_REQUIRED'&&(!targets.length||targets.some(k=>!REVIEW_ITEMS.includes(k))))fail('targetsRequired');change(db,a,status,text(remarks),status==='CORRECTION_REQUIRED'?targets:[]);if(status==='APPROVED')a.bookingState='AVAILABLE';return a;},true),
 availability:()=>run((db,u)=>{owner(u);return db.listings.filter(x=>x.userId===u.id&&!x.direct).map(x=>({...publicListing(db,x),pendingCount:db.requests.filter(r=>r.listingId===x.id&&pending(r)).length}));}),
 publish:(truckId,data)=>run((db,u)=>{const a=checkPosting(db,u,truckId);const x={id:id('AVL'),truckId:a.id,userId:u.id,reg:a.reg,spec:a.spec,...listingFields(data),status:'AVAILABLE',createdAt:now()};db.listings.push(x);delete a.availabilityDraft;return publicListing(db,x);},true),
 updateListing:(listingId,data)=>run((db,u)=>{owner(u);const x=db.listings.find(a=>a.id===listingId&&a.userId===u.id);if(!x)fail('access');if(!marketable(db,x))fail('listingUnavailable');if(db.requests.some(r=>r.listingId===x.id&&pending(r)))fail('pendingListingRequests');Object.assign(x,listingFields(data),{updatedAt:now()});return publicListing(db,x);},true),
 withdrawListing:(listingId)=>run((db,u)=>{owner(u);const x=db.listings.find(a=>a.id===listingId&&a.userId===u.id);if(!x)fail('access');if(!marketable(db,x))fail('listingUnavailable');x.status='WITHDRAWN';x.updatedAt=now();closeRequests(db,x);return publicListing(db,x);},true),
 market:()=>run((db,u)=>{owner(u);return db.listings.filter(x=>!x.direct&&x.userId!==u.id&&marketable(db,x)).map(x=>publicListing(db,x));}),
 catalog:()=>run((db,u)=>{owner(u);return db.trucks.filter(t=>t.status==='APPROVED'&&t.userId!==u.id).map(t=>{const post=db.listings.find(x=>!x.direct&&x.truckId===t.id&&x.userId===t.userId&&marketable(db,x));return {...catalogEntry(db,t),postedAvailability:post?{location:post.location,date:post.date,time:post.time}:null};});}),
 makeAvailable:(truckId)=>run((db,u)=>{const t=own(db,u,truckId);if(t.status!=='APPROVED')fail('approvedRequired');if(busyTruck(db,t.id))fail('truckNotAvailable');t.bookingState='AVAILABLE';t.updatedAt=now();return t;},true),
 requests:()=>run((db,u)=>{owner(u);return db.requests.filter(x=>x.ownerId===u.id||x.customerId===u.id).map(x=>viewFor(x,u.id));}),
 request:(listingId,data)=>run((db,u)=>{owner(u);let x;const direct=listingId.startsWith('DIRECT-');if(direct){const t=db.trucks.find(t=>'DIRECT-'+t.id===listingId);if(!t||t.status!=='APPROVED'||t.userId===u.id||bookingState(db,t)!=='AVAILABLE')fail('listingUnavailable');const time=normalizeAvailabilityTime(data.time);if(!(scheduleTimestamp(data.date,time)>Date.now()))fail('availabilityPast');x={...catalogEntry(db,t),id:id('DIR'),userId:t.userId,date:data.date,time,location:text(data.pickup),locationPin:normalizePin(data.pickupPin),status:'AVAILABLE',createdAt:now()};}else{x=db.listings.find(a=>a.id===listingId);if(!x||x.direct||x.userId===u.id||!marketable(db,x))fail('listingUnavailable');}if(!direct&&data.listing&&(['location','date','time','destinationMode','destination','fareMode','fare'].some(k=>data.listing[k]!==x[k])||['locationPin','destinationPin','notes'].some(k=>(data.listing[k]||'')!==(x[k]||''))))fail('listingChanged');const validated=validateBooking(x,data);if(db.requests.some(r=>r.truckId===x.truckId&&r.customerId===u.id&&['REQUESTED','COUNTERED','CONFIRMED','IN_TRANSIT'].includes(r.status)))fail('duplicateRequest');if(direct)db.listings.push(x);const r={source:direct?'DIRECT':'SCHEDULED',fareMode:x.fareMode,id:id('REQ'),listingId:x.id,truckId:x.truckId,reg:x.reg,ownerId:x.userId,customerId:u.id,customerName:u.fullName,location:validated.pickup,listedLocation:x.location,pickupPin:validated.pickupPin,dropPin:validated.dropPin,...(validated.pickupAddr?{pickupAddr:validated.pickupAddr,dropAddr:validated.dropAddr}:{}),date:x.date,time:x.time,destination:validated.destination,load:validated.load,goods:text(data.goods).slice(0,200),fare:validated.offer,status:'REQUESTED',createdAt:now(),history:[{status:'REQUESTED',at:now()}]};addNotice(r,r.ownerId,'request');db.requests.push(r);return viewFor(r,u.id);},true),
 respond:(requestId,action,amount)=>run((db,u)=>{owner(u);const r=db.requests.find(x=>x.id===requestId);if(!r)fail('access');const x=db.listings.find(a=>a.id===r.listingId);if(!x)fail('access');const byOwner=r.ownerId===u.id,byCustomer=r.customerId===u.id;if(!(byOwner&&r.status==='REQUESTED'||byCustomer&&r.status==='COUNTERED'))fail('access');if(action==='reject'){transition(r,'REJECTED');noticeOther(r,u.id,'reject');return viewFor(r,u.id);}if(!marketable(db,x))fail('listingUnavailable');if(action==='counter'&&byOwner&&x.fareMode==='negotiable'&&positive(amount)){r.fare=Number(amount);transition(r,'COUNTERED');noticeOther(r,u.id,'counter');return viewFor(r,u.id);}if(action!=='accept')fail('requestInvalid');transition(r,'CONFIRMED');noticeOther(r,u.id,'accept');x.status='RESERVED';const t=db.trucks.find(t=>t.id===x.truckId);t.bookingState='BOOKED';for(const other of db.listings.filter(a=>a.truckId===x.truckId)){if(other.id!==x.id&&other.status==='AVAILABLE'){other.status='WITHDRAWN';other.updatedAt=now();}closeRequests(db,other);}return viewFor(r,u.id);},true),
 notifications:()=>run((db,u)=>{owner(u);return noticesFor(db.requests,u.id);}),
 markNotificationsRead:(requestId)=>run((db,u)=>{owner(u);for(const r of db.requests)if(r.id===requestId)for(const n of r.notices||[])if(n.to===u.id)n.read=true;return true;},true),
 adminIssues:()=>run(db=>{admin();return db.requests.flatMap(r=>(r.issues||[]).filter(i=>i.status==='OPEN'&&i.escalated).map(i=>({...i,requestId:r.id,reg:r.reg,status:i.status,bookingStatus:r.status})));}),
 adminIssueReply:(requestId,issueId,note,resolve=false)=>run(db=>{admin();const r=db.requests.find(r=>r.id===requestId);if(!r)fail('access');applyAdminIssue(r,issueId,note,resolve);for(const to of [r.ownerId,r.customerId])addNotice(r,to,resolve?'adminResolved':'adminReply');return true;},true),
 aftercare:(requestId,action,data={})=>run((db,u)=>{owner(u);const r=db.requests.find(a=>a.id===requestId&&(a.ownerId===u.id||a.customerId===u.id));if(!r)fail('access');applyAftercare(r,r.ownerId===u.id?'owner':'customer',action,data);noticeOther(r,u.id,action);return viewFor(r,u.id);},true),
 trip:async(requestId,action,data={})=>{const out=await run((db,u)=>{owner(u);const r=db.requests.find(a=>a.id===requestId&&(a.ownerId===u.id||a.customerId===u.id));if(!r)fail('access');const x=db.listings.find(a=>a.id===r.listingId);if(!x)fail('access');const t=db.trucks.find(t=>t.id===r.truckId);const result=applyTrip(r,r.ownerId===u.id?'owner':'customer',action,data,{capacity:Number(x.spec?.capacity??t?.spec?.capacity)});if(result.error)return {tripError:result.error};noticeOther(r,u.id,action);if(result.effect==='DEPARTED'){transition(r,'IN_TRANSIT');x.status='IN_TRANSIT';}if(result.effect==='DELIVERED'){transition(r,'COMPLETED');x.status='COMPLETED';r.completedAt=now();if(t)t.bookingState='AWAITING_AVAILABILITY';}if(result.effect==='RETURNED'){transition(r,'RETURNED');x.status='COMPLETED';r.returnedAt=now();if(t)t.bookingState='AWAITING_AVAILABILITY';}if(result.effect==='CANCELLED'){transition(r,'CANCELLED');x.status='WITHDRAWN';x.updatedAt=now();if(t)t.bookingState='AVAILABLE';}return viewFor(r,u.id);},true);if(out?.tripError)throw new Error(out.tripError);return out;},
};
