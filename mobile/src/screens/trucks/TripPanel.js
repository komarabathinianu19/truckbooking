import React,{useState} from 'react';
import {marketplace as api} from '../../services/marketplaceService.js';
import {allowedActions,stageOf,deliveryDiscrepancy,CONDITIONS} from '../../mock/utils/tripEngine.js';
import {View,Text} from 'react-native';
import {Heading,Label,Field,Button,Check,Actions} from './TruckUI';
const FIELDS={driver:['name','mobile','license','reason'],finishLoading:['weight','packages','condition','remarks'],finishUnloading:['weight','packages','condition','remarks'],verifyPickup:['code'],verifyDelivery:['code'],rejectLoading:['reason'],location:['place'],cancel:['reason'],breakdown:['reason'],repairUpdate:['reason'],resume:['reason'],failDelivery:['reason'],proposeReturn:['place','reason'],rejectReturn:['reason'],finishReturnUnloading:['weight','packages','condition','remarks'],verifyReturn:['code']};
const LABEL={name:'name',mobile:'mobile',license:'license',reason:'tripReason',weight:'tripWeight',packages:'tripPackages',condition:'tripCondition',remarks:'tripRemarks',code:'tripCode',place:'tripPlace'};
function Action({r,a,L,perform,reload}){
 const fields=(FIELDS[a]||[]).filter(k=>!(a==='driver'&&k==='reason'&&!r.driver));
 const [open,O]=useState(false),[v,V]=useState(a==='driver'&&r.driver?{...r.driver}:{condition:'good'}),[ack,A]=useState(false);
 const needsAck=a==='deliveryCode'&&deliveryDiscrepancy(r)||a==='returnCode'&&deliveryDiscrepancy(r,r.returnUnloading);
 const send=()=>perform(async()=>{await api.trip(r.id,a,{...v,acceptDiscrepancy:ack});O(false);await reload();});
 const title=L(a==='driver'&&r.driver?'trip_replaceDriver':'trip_'+a);
 if(fields.length&&!open)return <Button tone={a==='cancel'?'danger':'secondary'} onPress={()=>O(true)}>{title}</Button>;
 return <View style={{gap:12}}>{needsAck&&<Check label={L('tripAckDiscrepancy')} value={ack} onChange={A}/>}{fields.map(k=><Field key={k} L={L} label={L(LABEL[k])} options={k==='condition'?CONDITIONS:undefined} numeric={['weight','packages','code','mobile'].includes(k)} value={v[k]||''} onChange={x=>V(o=>({...o,[k]:x}))}/>)}<Actions><Button tone={a==='cancel'?'danger':undefined} onPress={send}>{title}</Button>{!!fields.length&&<Button tone="secondary" onPress={()=>O(false)}>{L('tripClose')}</Button>}</Actions></View>;
}
export default function TripPanel({r,user,L,perform,reload}){
 const stage=stageOf(r);if(!stage)return null;const actor=r.ownerId===user.id?'owner':'customer';
 const cargo=(title,c)=>c&&<Label>{L(title)}: {c.weight} t · {c.packages} {L('tripPackages')} · {L(c.condition)}{c.remarks?' — '+c.remarks:''}</Label>;
 return <View style={{gap:12}}><Heading>{L('stage_'+stage)}</Heading>
  {actor==='customer'&&r.otp&&<View accessibilityLiveRegion="polite" style={{borderWidth:1,borderColor:'#e2e9f2',borderRadius:12,padding:16,gap:6}}><Label>{L('tripShareCode')}</Label><Text style={{fontSize:30,fontWeight:'900',letterSpacing:6,color:'#0d2443'}}>{r.otp.code}</Text></View>}
  {actor==='customer'&&r.driver&&<Label>{L('driver')}: {r.driver.name} · {r.driver.mobile} · {r.driver.license}</Label>}
  {cargo('tripLoaded',r.loading)}{cargo('tripDelivered',r.unloading)}
  {!!r.locations?.length&&<Label>{L('tripLastLocation')}: {r.locations.at(-1).place} · {new Date(r.locations.at(-1).at).toLocaleString()}</Label>}
  {(r.incidents||[]).map((i,n)=><Label key={n} danger={i.type==='breakdown'}>{L('incident_'+i.type)}: {i.note}</Label>)}
  {r.returnPlan&&<Label>{L('tripReturnTo')}: {r.returnPlan.place} — {r.returnPlan.reason}</Label>}
  {cargo('tripReturned',r.returnUnloading)}
  {stage==='BROKEN_DOWN'&&<Label danger>{L('notDispatch')}</Label>}
  {r.cancellation&&<Label danger>{L('CANCELLED')}: {r.cancellation.reason}</Label>}
  {r.pod&&<Label>{L('tripPod')}: {r.pod.bookingId} · {new Date(r.pod.deliveredAt).toLocaleString()}{r.pod.discrepancyAccepted?' · '+L('tripAccepted'):''}</Label>}
  {allowedActions(r,actor).map(a=><Action key={a+stage} r={r} a={a} L={L} perform={perform} reload={reload}/>)}
  {actor==='owner'&&['DELIVERED','RETURNED'].includes(stage)&&<Label>{L('reactivationHint')}</Label>}
 </View>;
}
