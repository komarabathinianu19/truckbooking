import React from 'react';
import {Truck,CalendarDays,ChevronRight,MapPin,Package,Clock} from 'lucide-react';
import {composeAddress} from '../../mock/utils/bookingValidation.js';
import {Panel,Heading} from './TruckUI.jsx';

const money=value=>value==null?'—':`₹${Number(value).toLocaleString('en-IN',{maximumFractionDigits:2})}`;
const dateText=value=>value?new Date(value).toLocaleString():'—';
const tones={REQUESTED:'amber',COUNTERED:'amber',CONFIRMED:'green',IN_TRANSIT:'blue',COMPLETED:'green',REJECTED:'red',UNAVAILABLE:'gray',CANCELLED:'red',RETURNED:'gray'};
function Status({r,L}){return <span className={`ob-status ${tones[r.status]||'gray'}`}>{L(r.status)}</span>}
function Route({r,L,full=false}){
 const pickup=full?(r.pickupAddr&&composeAddress(r.pickupAddr)||r.location):r.pickupAddr?.city||r.location;
 const drop=full?(r.dropAddr&&composeAddress(r.dropAddr)||r.destination):r.dropAddr?.city||r.destination;
 return <div className="ob-route">{[[L('pickupTo'),pickup,r.pickupPin,'pickup'],[L('dropTo'),drop,r.dropPin,'drop']].map(([title,value,pin,type])=><div className="ob-stop" key={type}><span className={`ob-dot ${type}`}><MapPin size={17}/></span><div className="min-w-0"><small>{title}</small><strong className={full?'':'ob-clamp'}>{value||'—'}</strong>{full&&pin&&<small>{L('pinSaved')}: {pin}</small>}</div></div>)}</div>
}
export function BookingSummary({r,L,onDetails}){return <article className="ob-card">
 <div className="ob-card-head"><span className="ob-truck"><Truck size={24}/></span><div className="min-w-0 flex-1"><h2>{r.reg||'—'}</h2><small>{r.id}</small></div><Status r={r} L={L}/></div>
 <Route r={r} L={L}/>
 <div className="ob-meta"><span><CalendarDays size={16}/>{r.date||'—'}{r.time&&` · ${r.time}`}</span><span><Package size={16}/>{r.load??'—'} t</span></div>
 <div className="ob-footer"><div><small>{L('fare')}</small><strong>{money(r.fare)}</strong></div><button type="button" onClick={onDetails} className="ob-button" aria-label={`${L('view')} · ${r.reg} · ${r.id}`}>{L('view')} <ChevronRight size={18}/></button></div>
 </article>}
function DetailValue({title,value}){return <div className="ob-value"><small>{title}</small><strong>{value??'—'}</strong></div>}
export function BookingDetailsInfo({r,L}){const item=(key,value)=><DetailValue key={key} title={L(key)} value={value}/>;return <>
 <Panel><div className="ob-card-head"><span className="ob-truck"><Truck size={26}/></span><div className="min-w-0 flex-1"><Heading>{r.reg||'—'}</Heading><small>{L('ownerBookingId')}: {r.id}</small></div><Status r={r} L={L}/></div><div className="ob-detail-grid">{item('customer',r.customerName||'—')}{item('ownerBookedOn',dateText(r.createdAt))}{item('ownerTripSchedule',[r.date,r.time].filter(Boolean).join(' · ')||'—')}</div></Panel>
 <Panel><Heading>{L('ownerTripRoute')}</Heading><Route r={r} L={L} full/></Panel>
 <Panel><Heading>{L('ownerLoadFare')}</Heading><div className="ob-detail-grid">{item('load',`${r.load??'—'} t`)}{item('fare',money(r.fare))}{item('fareMode',r.fareMode?L(r.fareMode):'—')}{item('goods',r.goods||'—')}</div></Panel>
 {r.driver&&<Panel><Heading>{L('ownerDriverDetails')}</Heading><div className="ob-detail-grid">{item('name',r.driver.name)}{item('mobile',r.driver.mobile)}{item('license',r.driver.license)}{r.driverAssignedAt&&item('ownerDriverAssignedOn',dateText(r.driverAssignedAt))}</div></Panel>}
 {!!r.history?.length&&<Panel><Heading>{L('ownerBookingHistory')}</Heading><div className="ob-history">{r.history.map((h,i)=><div key={i}><Clock size={17}/><div><strong>{L(h.status)}</strong><small>{dateText(h.at)}</small></div></div>)}</div>{r.completedAt&&item('ownerDeliveredOn',dateText(r.completedAt))}</Panel>}
 </>}
