import React from 'react';
import {MapLocation} from './MapLocation';
import {Field,Label} from './TruckUI';
// Full address for a pickup or drop point: search finds the place on the map (coordinates, city, state,
// pincode are pre-filled), then the customer completes the exact street address.
export function AddressForm({title,value,onChange,L,locate,bias,error,hint}){
 const set=(k,v)=>onChange({...value,[k]:v});
 return <div className="space-y-3 rounded-2xl border border-line p-4">
  <h3 className="text-base font-extrabold text-navy">{title}</h3>
  {!!hint&&<Label>{hint}</Label>}
  <MapLocation title={L('addrSearch')} address={value.search} pin={value.pin} onAddress={v=>onChange({...value,search:v,pin:''})} L={L} locate={locate} bias={bias}
   onSelect={p=>onChange({...value,search:p.address,pin:p.pin,city:p.city||value.city,state:p.state||value.state,pincode:/^[1-9]\d{5}$/.test(p.postcode||'')?p.postcode:value.pincode})}/>
  <Field label={L('addrLine')} value={value.line} onChange={v=>set('line',v)} multiline/>
  <Field label={L('addrLandmark')} value={value.landmark} onChange={v=>set('landmark',v)}/>
  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
   <Field label={L('addrCity')} value={value.city} onChange={v=>set('city',v)}/>
   <Field label={L('addrState')} value={value.state} onChange={v=>set('state',v)}/>
  </div>
  <Field label={L('addrPincode')} value={value.pincode} onChange={v=>set('pincode',v.replace(/\D/g,'').slice(0,6))} numeric/>
  {!!error&&<Label danger>{L(error)}</Label>}
 </div>;
}
