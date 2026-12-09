// Charges, reported payments, support issues and ratings. Pure; never changes trip status or releases a truck.
export const CHARGE_TYPES=['waiting','route','replacement','return','cancellation','other'];
const text=(v,max=300)=>String(v??'').trim().slice(0,max);
const fail=k=>{throw new Error(k);};
const need=(v)=>{const t=text(v);if(!t)fail('remarksRequired');return t;};
const money=v=>{const n=Number(v);if(!Number.isFinite(n)||n<=0||n>10000000||Math.round(n*100)!==n*100)fail('amountInvalid');return n;};
const LIVE=['CONFIRMED','IN_TRANSIT','COMPLETED','RETURNED','CANCELLED'];
export const finalFare=r=>(r.status==='CANCELLED'?0:Number(r.fare))+(r.charges||[]).filter(c=>c.status==='APPROVED').reduce((s,c)=>s+c.amount,0);
export const openIssues=r=>(r.issues||[]).filter(i=>i.status==='OPEN');
export function aftercareActions(r,actor){
 if(!LIVE.includes(r.status))return [];
 const out=[],pending=(r.charges||[]).some(c=>c.status==='PROPOSED'),paid=r.payment;
 if(actor==='owner'){out.push('proposeCharge');if(paid&&paid.status==='REPORTED')out.push('ackPayment','disputePayment');}
 else{if(pending)out.push('approveCharge','rejectCharge');if(finalFare(r)>0)out.push('reportPayment');}
 out.push('raiseIssue');
 if(openIssues(r).some(i=>!i.escalated))out.push('escalateIssue');
 if(openIssues(r).length){out.push('replyIssue');if(openIssues(r).some(i=>i.by===actor))out.push('closeIssue');}
 if(r.status==='COMPLETED'&&!r.ratings?.[actor]&&!openIssues(r).length)out.push('rate');
 return out;
}
export function applyAftercare(r,actor,action,data={},nowMs=Date.now()){
 if(!['owner','customer'].includes(actor))fail('access');
 if(!aftercareActions(r,actor).includes(action))fail('locked');
 const at=new Date(nowMs).toISOString(),uid=p=>p+((r.charges?.length||0)+(r.issues?.length||0)+1)+'-'+nowMs.toString(36);
 if(action==='proposeCharge'){
  if(!CHARGE_TYPES.includes(data.type))fail('chargeType');
  const amount=money(data.amount),note=need(data.reason);
  if((r.charges||[]).some(c=>c.status==='PROPOSED'&&c.type===data.type))fail('chargePending');
  r.charges=[...(r.charges||[]),{id:uid('CHG'),type:data.type,amount,note,status:'PROPOSED',at}];
 }
 if(action==='approveCharge'||action==='rejectCharge'){
  // The client names the charge it saw, so a newer proposal is never approved by accident.
  const c=(r.charges||[]).find(c=>c.id===data.chargeId&&c.status==='PROPOSED');if(!c)fail('stale');
  c.status=action==='approveCharge'?'APPROVED':'REJECTED';c.decidedAt=at;
 }
 // Reports are cumulative totals ("paid so far"), so repeats replace rather than add.
 if(action==='reportPayment'){const total=money(data.amount);if(total>finalFare(r))fail('paymentExceeds');r.payment={total,status:'REPORTED',at,history:[...(r.payment?.history||[]),{total,at}]};}
 if(action==='ackPayment')r.payment={...r.payment,status:'ACKNOWLEDGED',decidedAt:at};
 if(action==='disputePayment')r.payment={...r.payment,status:'DISPUTED',note:need(data.reason),decidedAt:at};
 if(action==='raiseIssue')r.issues=[...(r.issues||[]),{id:uid('ISS'),by:actor,status:'OPEN',at,messages:[{by:actor,text:need(data.reason),at}]}];
 if(action==='replyIssue'){const i=openIssues(r).find(i=>i.id===data.issueId);if(!i)fail('stale');i.messages.push({by:actor,text:need(data.reason),at});}
 if(action==='escalateIssue'){const i=openIssues(r).find(i=>i.id===data.issueId&&!i.escalated);if(!i)fail('stale');i.escalated=true;i.escalatedAt=at;}
 if(action==='closeIssue'){const i=openIssues(r).find(i=>i.id===data.issueId&&i.by===actor);if(!i)fail('access');i.status='CLOSED';i.closedAt=at;}
 if(action==='rate'){const stars=Number(data.stars);if(!Number.isInteger(stars)||stars<1||stars>5)fail('ratingInvalid');r.ratings={...r.ratings,[actor]:{stars,comment:text(data.comment),at,reg:r.reg,driver:r.driver?.name||''}};}
 r.updatedAt=at;
}
// Admin may comment on and close escalated issues only. It cannot touch trip status, cargo, fare or charges.
export function applyAdminIssue(r,issueId,note,resolve,nowMs=Date.now()){
 const i=openIssues(r).find(i=>i.id===issueId&&i.escalated);if(!i)fail('stale');
 const at=new Date(nowMs).toISOString();i.messages.push({by:'admin',text:need(note),at});
 if(resolve){i.status='CLOSED';i.closedAt=at;i.closedBy='admin';}r.updatedAt=at;
}
