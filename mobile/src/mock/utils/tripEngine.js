// Trip state machine (pickup -> delivery). Pure: no storage, no UI. The backend must enforce the same table.
export const OTP_TTL_MS=10*60*1000, OTP_MAX_ATTEMPTS=5;
export const CONDITIONS=['good','damaged','short'];
export const STAGES=['AWAITING_DRIVER','DRIVER_ASSIGNED','APPROACHING','AT_PICKUP','PICKUP_VERIFIED','LOADING','LOADED','LOAD_CONFIRMED','IN_TRANSIT','AT_DESTINATION','UNLOADING','UNLOADED','DELIVERED','CANCELLED','BROKEN_DOWN','DELIVERY_FAILED','RETURN_PROPOSED','RETURNING','RETURN_ARRIVED','RETURN_UNLOADED','RETURNED'];
const CANCELLABLE=STAGES.slice(0,5), DRIVER_EDIT=STAGES.slice(0,4);
// action: [actor, allowed stages, next stage (null = unchanged)]
export const TRANSITIONS={
 driver:['owner',DRIVER_EDIT,null], depart:['owner',['DRIVER_ASSIGNED'],'APPROACHING'],
 arrivePickup:['owner',['APPROACHING'],'AT_PICKUP'], pickupCode:['customer',['AT_PICKUP'],null],
 verifyPickup:['owner',['AT_PICKUP'],'PICKUP_VERIFIED'], startLoading:['owner',['PICKUP_VERIFIED'],'LOADING'],
 finishLoading:['owner',['LOADING'],'LOADED'], confirmLoading:['customer',['LOADED'],'LOAD_CONFIRMED'],
 rejectLoading:['customer',['LOADED'],'LOADING'], start:['owner',['LOAD_CONFIRMED'],'IN_TRANSIT'],
 location:['owner',['IN_TRANSIT'],null], arriveDestination:['owner',['IN_TRANSIT'],'AT_DESTINATION'],
 startUnloading:['owner',['AT_DESTINATION'],'UNLOADING'], finishUnloading:['owner',['UNLOADING'],'UNLOADED'],
 deliveryCode:['customer',['UNLOADED'],null], verifyDelivery:['owner',['UNLOADED'],'DELIVERED'],
 cancel:['either',CANCELLABLE,'CANCELLED'],
 breakdown:['owner',['IN_TRANSIT','RETURNING'],'BROKEN_DOWN'], repairUpdate:['owner',['BROKEN_DOWN'],null], resume:['owner',['BROKEN_DOWN'],null],
 failDelivery:['owner',['AT_DESTINATION'],'DELIVERY_FAILED'], retryDelivery:['owner',['DELIVERY_FAILED'],'AT_DESTINATION'],
 proposeReturn:['owner',['DELIVERY_FAILED'],'RETURN_PROPOSED'], approveReturn:['customer',['RETURN_PROPOSED'],'RETURNING'], rejectReturn:['customer',['RETURN_PROPOSED'],'DELIVERY_FAILED'],
 arriveReturn:['owner',['RETURNING'],'RETURN_ARRIVED'], finishReturnUnloading:['owner',['RETURN_ARRIVED'],'RETURN_UNLOADED'],
 returnCode:['customer',['RETURN_UNLOADED'],null], verifyReturn:['owner',['RETURN_UNLOADED'],'RETURNED'],
};
const text=(v,max=300)=>String(v??'').trim().slice(0,max);
const fail=k=>{throw new Error(k);};
export function stageOf(r){
 if(r.status==='CANCELLED')return 'CANCELLED';
 if(r.status==='RETURNED')return 'RETURNED';
 if(r.status==='COMPLETED')return 'DELIVERED';
 if(r.stage)return r.stage;
 if(r.status==='IN_TRANSIT')return 'IN_TRANSIT';
 if(r.status==='CONFIRMED')return r.driver?'DRIVER_ASSIGNED':'AWAITING_DRIVER';
 return null;
}
export function allowedActions(r,actor){const s=stageOf(r);return Object.keys(TRANSITIONS).filter(a=>{const [who,from]=TRANSITIONS[a];return (who===actor||who==='either')&&from.includes(s);});}
function cargo(data,capacity){
 const weight=Number(data.weight),packages=Number(data.packages);
 if(!Number.isFinite(weight)||weight<=0)fail('cargoWeight');
 if(Number.isFinite(capacity)&&capacity>0&&weight>capacity)fail('requestCapacity');
 if(!Number.isInteger(packages)||packages<1)fail('cargoPackages');
 if(!CONDITIONS.includes(data.condition))fail('cargoCondition');
 const remarks=text(data.remarks);if(data.condition!=='good'&&!remarks)fail('remarksRequired');
 return {weight,packages,condition:data.condition,remarks};
}
export function deliveryDiscrepancy(r,b=r.unloading){const a=r.loading;if(!b)return false;return b.condition!=='good'||!!a&&(b.packages!==a.packages||Math.abs(b.weight-a.weight)>a.weight*0.02);}
const randomCode=()=>String(Math.floor(100000+Math.random()*900000));
// Returns {effect} or {error} (error = wrong code: the attempt count must still be persisted).
export function applyTrip(r,actor,action,data={},{capacity,nowMs=Date.now(),makeCode=randomCode}={}){
 const rule=TRANSITIONS[action];
 if(!rule||!['CONFIRMED','IN_TRANSIT'].includes(r.status))fail('locked');
 const [who,from,to]=rule,stage=stageOf(r),at=new Date(nowMs).toISOString();
 if(who!=='either'&&who!==actor)fail('access');
 if(!from.includes(stage))fail(action==='cancel'?'cargoOnBoard':'locked');
 let effect=null;
 if(action==='driver'){
  const name=text(data.name,80),license=text(data.license,30),mobile=text(data.mobile);
  if(!name||!/^[6-9]\d{9}$/.test(mobile)||license.length<4)fail('driverInvalid');
  if(r.driver){const reason=text(data.reason);if(!reason)fail('replaceReason');r.driverHistory=[...(r.driverHistory||[]),{...r.driver,replacedAt:at,reason}];}
  r.driver={name,mobile,license};r.driverAssignedAt=at;
 }
 const CODE={pickupCode:'pickup',deliveryCode:'delivery',returnCode:'return'},VERIFY={verifyPickup:'pickup',verifyDelivery:'delivery',verifyReturn:'return'};
 if(CODE[action]){
  if(action==='returnCode'&&deliveryDiscrepancy(r,r.returnUnloading)){if(data.acceptDiscrepancy!==true)fail('discrepancyAck');r.discrepancyAcceptedAt=at;}
  if(action==='deliveryCode'&&deliveryDiscrepancy(r)){if(data.acceptDiscrepancy!==true)fail('discrepancyAck');r.discrepancyAcceptedAt=at;}
  r.otp={purpose:CODE[action],code:makeCode(),expiresAt:nowMs+OTP_TTL_MS,attempts:0};
 }
 if(VERIFY[action]){
  const purpose=VERIFY[action],o=r.otp;
  if(!o||o.purpose!==purpose)fail('otpMissing');
  if(nowMs>o.expiresAt)fail('otpExpired');
  if(o.attempts>=OTP_MAX_ATTEMPTS)fail('otpLocked');
  if(text(data.code)!==o.code){o.attempts+=1;return {error:o.attempts>=OTP_MAX_ATTEMPTS?'otpLocked':'otpWrong'};}
  delete r.otp;
 }
 if(action==='finishLoading')r.loading={...cargo(data,capacity),at};
 if(action==='rejectLoading'){const reason=text(data.reason);if(!reason)fail('remarksRequired');r.loadingDispute={reason,at,record:r.loading};delete r.loading;}
 if(action==='location'){const place=text(data.place,200);if(!place)fail('locationRequired');r.locations=[...(r.locations||[]),{place,at,source:'manual'}].slice(-50);}
 if(action==='finishUnloading')r.unloading={...cargo(data,capacity),at};
 if(action==='start')effect='DEPARTED';
 const reason=()=>{const v=text(data.reason);if(!v)fail('remarksRequired');return v;};
 const incident=(type)=>{r.incidents=[...(r.incidents||[]),{type,note:reason(),at,by:actor}];};
 if(action==='breakdown'){incident('breakdown');r.resumeStage=stage;}
 if(action==='repairUpdate')incident('repair');
 if(action==='resume')incident('resumed');
 if(action==='failDelivery')incident('deliveryFailed');
 if(action==='proposeReturn'){const place=text(data.place,200);if(!place)fail('locationRequired');r.returnPlan={place,reason:reason(),proposedAt:at};}
 if(action==='approveReturn')r.returnPlan={...r.returnPlan,approvedAt:at};
 if(action==='rejectReturn'){incident('returnRejected');delete r.returnPlan;}
 if(action==='finishReturnUnloading')r.returnUnloading={...cargo(data,capacity),at};
 if(action==='verifyReturn'){effect='RETURNED';r.returnProof=Object.freeze({bookingId:r.id,place:r.returnPlan.place,reason:r.returnPlan.reason,loaded:r.loading||null,returned:r.returnUnloading,verification:'RETURN_CODE',returnedAt:at});}

 if(action==='verifyDelivery'){
  effect='DELIVERED';
  r.pod=Object.freeze({bookingId:r.id,reg:r.reg,driver:{name:r.driver.name},pickup:r.location,destination:r.destination,goods:r.goods||'',loaded:r.loading||null,delivered:r.unloading,discrepancyAccepted:!!r.discrepancyAcceptedAt,fare:r.fare,verification:'DELIVERY_CODE',deliveredAt:at});
 }
 if(action==='cancel'){const reason=text(data.reason);if(!reason)fail('cancelReason');r.cancellation={by:actor,reason,at,stage};delete r.otp;effect='CANCELLED';}
 const next=action==='resume'?r.resumeStage:to||(action==='driver'&&stage==='AWAITING_DRIVER'?'DRIVER_ASSIGNED':stage);
 r.stage=next;r.updatedAt=at;
 if(next!==stage)r.events=[...(r.events||[]),{stage:next,by:actor,at}];
 return {effect};
}
// What a participant may see: the owner never receives the code, the customer sees a masked licence.
export function viewFor(r,userId){
 const v={...r};
 delete v.notices;delete v.noticeSeq;
 if(v.customerId!==userId)delete v.otp;
 if(v.ownerId!==userId){const mask=d=>d&&{...d,license:'••••'+String(d.license).slice(-4)};if(v.driver)v.driver=mask(v.driver);if(v.driverHistory)v.driverHistory=v.driverHistory.map(mask);}
 return v;
}
