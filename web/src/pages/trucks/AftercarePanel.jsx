import React,{useState} from 'react';
import {marketplace as api} from '../../services/marketplaceService.js';
import {aftercareActions,finalFare,openIssues,CHARGE_TYPES} from '../../mock/utils/aftercare.js';
import {Heading,Label,Field,Button} from './TruckUI.jsx';
const FIELDS={proposeCharge:['type','amount','reason'],reportPayment:['amount'],disputePayment:['reason'],raiseIssue:['reason'],replyIssue:['reason'],closeIssue:[],escalateIssue:[],approveCharge:[],rejectCharge:[],ackPayment:[],rate:['stars','comment']};
const LABEL={type:'chargeTypeLabel',amount:'amountLabel',reason:'tripRemarks',stars:'starsLabel',comment:'tripRemarks'};
function Act({r,a,L,perform,reload,extra={},title}){
 const fields=FIELDS[a],[open,O]=useState(false),[v,V]=useState({});
 const send=()=>perform(async()=>{await api.aftercare(r.id,a,{...v,...extra});O(false);V({});await reload();});
 if(fields.length&&!open)return <Button tone="secondary" onPress={()=>O(true)}>{title||L('act_'+a)}</Button>;
 return <div className="space-y-3">{fields.map(k=><Field key={k} L={L} label={L(k==='amount'&&a==='reportPayment'?'paidSoFar':LABEL[k])} options={k==='type'?CHARGE_TYPES.map(t=>'charge_'+t):k==='stars'?['1','2','3','4','5']:undefined} numeric={k==='amount'} value={k==='type'&&v.type?'charge_'+v.type:v[k]||''} onChange={x=>V(o=>({...o,[k]:k==='type'?x.replace('charge_',''):x}))}/>)}<div className="flex flex-wrap gap-2"><Button onPress={send}>{title||L('act_'+a)}</Button>{!!fields.length&&<Button tone="secondary" onPress={()=>O(false)}>{L('tripClose')}</Button>}</div></div>;
}
const rupees=n=>'₹'+Number(n).toLocaleString('en-IN');
export default function AftercarePanel({r,user,L,perform,reload}){
 const actor=r.ownerId===user.id?'owner':'customer',allowed=aftercareActions(r,actor);if(!allowed.length)return null;
 const p={r,L,perform,reload};
 return <div className="space-y-3"><Heading>{L('moneySupport')}</Heading>
  <Label>{L('agreedFare')}: {rupees(r.fare)} · {L('finalFareLabel')}: {rupees(finalFare(r))}</Label>
  {(r.charges||[]).map(c=><div key={c.id} className="space-y-2"><Label>{L('charge_'+c.type)} {rupees(c.amount)} · {L('state_'+c.status)} — {c.note}</Label>{c.status==='PROPOSED'&&allowed.includes('approveCharge')&&<div className="flex flex-wrap gap-2"><Act {...p} a="approveCharge" extra={{chargeId:c.id}}/><Act {...p} a="rejectCharge" extra={{chargeId:c.id}}/></div>}</div>)}
  {r.payment&&<Label>{L('paidSoFar')}: {rupees(r.payment.total)} · {L('state_'+r.payment.status)}{r.payment.note?' — '+r.payment.note:''}</Label>}
  <Label>{L('noGateway')}</Label>
  {(r.issues||[]).map(i=><div key={i.id} className="space-y-2"><Label>{L('issueLabel')} · {L('state_'+i.status)}</Label>{i.messages.map((m,n)=><Label key={n}>{L(m.by==='owner'?'truckOwnerLabel':m.by==='admin'?'admin':'customer')}: {m.text}</Label>)}{i.status==='OPEN'&&<><Act {...p} a="replyIssue" extra={{issueId:i.id}}/>{!i.escalated?<Act {...p} a="escalateIssue" extra={{issueId:i.id}}/>:<Label>{L('withAdmin')}</Label>}{i.by===actor&&<Act {...p} a="closeIssue" extra={{issueId:i.id}}/>}</>}</div>)}
  {['owner','customer'].map(who=>r.ratings?.[who]&&<Label key={who}>{L(who==='owner'?'truckOwnerLabel':'customer')}: {r.ratings[who].stars}/5 {r.ratings[who].comment}</Label>)}
  {['proposeCharge','reportPayment','ackPayment','disputePayment','raiseIssue','rate'].filter(a=>allowed.includes(a)).map(a=><Act key={a} {...p} a={a}/>)}
 </div>;
}
