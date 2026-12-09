import React,{useEffect,useRef,useState,useId} from 'react';
import {MapPin,LocateFixed,CheckCircle2,Loader2,X} from 'lucide-react';
import {placeSearch} from '../../services/placeSearchService.js';
import {MIN_QUERY,pinString} from '../../services/placeSearch.core.js';
import {parsePin} from '../../mock/utils/mapLocations.js';
const css='w-full rounded-xl border border-line bg-white p-3 pl-10 pr-10 text-navy focus:outline-teal read-only:bg-slate-100';
// Search-as-you-type place picker. A location only counts as chosen when the user picks a
// suggestion (that is what sets `pin`); typing again clears the pin until another is picked.
export function MapLocation({title,address,pin,onAddress,onSelect,L,readOnly=false,locate=false,bias}){
 const id=useId(),box=useRef(null),req=useRef(0);
 const [items,setItems]=useState([]),[detail,setDetail]=useState(''),[open,setOpen]=useState(false),[state,setState]=useState('idle'),[active,setActive]=useState(-1);
 const chosen=!!parsePin(pin);
 useEffect(()=>{
  if(readOnly||chosen||!open)return;
  const q=String(address||'').trim();
  if(q.length<MIN_QUERY){setItems([]);setState('idle');return;}
  const n=++req.current,ctl=new AbortController();setState('loading');
  const t=setTimeout(async()=>{try{const r=await placeSearch.search(q,{signal:ctl.signal,bias});if(n!==req.current)return;setItems(r);setActive(-1);setState(r.length?'ready':'empty');}catch(e){if(n===req.current&&e?.name!=='AbortError'){setDetail(e?.detail||e?.message||'');setState('error');}}},350);
  return()=>{clearTimeout(t);ctl.abort();};
 },[address,open,chosen,readOnly]);
 useEffect(()=>{const away=e=>{if(box.current&&!box.current.contains(e.target))setOpen(false);};document.addEventListener('mousedown',away);return()=>document.removeEventListener('mousedown',away);},[]);
 const pick=async p=>{setState('loading');try{const r=await placeSearch.resolve(p);onSelect({address:r.label,pin:pinString(r.lat,r.lng),city:r.city||'',state:r.state||'',postcode:r.postcode||''});setOpen(false);setItems([]);setState('idle');}catch(e){setDetail(e?.detail||e?.message||'');setState('error');}};
 const here=()=>{if(!navigator.geolocation){setState('gpsError');return;}setState('loading');navigator.geolocation.getCurrentPosition(async pos=>{try{const r=await placeSearch.reverse(pos.coords.latitude,pos.coords.longitude);onSelect({address:r.label,pin:pinString(r.lat,r.lng),city:r.city||'',state:r.state||'',postcode:r.postcode||''});setOpen(false);setState('idle');}catch(e){setDetail(e?.detail||e?.message||'');setState('error');}},()=>setState('gpsError'),{enableHighAccuracy:true,timeout:10000});};
 const key=e=>{if(e.key==='Escape')setOpen(false);else if(e.key==='ArrowDown'&&items.length){e.preventDefault();setOpen(true);setActive(i=>(i+1)%items.length);}else if(e.key==='ArrowUp'&&items.length){e.preventDefault();setActive(i=>(i<=0?items.length:i)-1);}else if(e.key==='Enter'&&open&&active>=0&&items[active]){e.preventDefault();pick(items[active]);}};
 const showList=open&&!readOnly&&!chosen&&(items.length>0||['loading','empty','error'].includes(state));
 return <div ref={box} className="relative space-y-2">
  <label className="block space-y-2 text-sm font-semibold text-navy"><span>{title}</span>
   <div className="relative">
    {chosen?<CheckCircle2 size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-teal"/>:<MapPin size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"/>}
    <input role="combobox" aria-expanded={showList} aria-controls={id} aria-autocomplete="list" autoComplete="off" className={css} value={address||''} readOnly={readOnly} placeholder={L('searchPlace')}
     onChange={e=>{onAddress(e.target.value);setOpen(true);}} onFocus={()=>setOpen(true)} onKeyDown={key}/>
    {!readOnly&&!!address&&<button type="button" aria-label={L('clear')} onClick={()=>{onAddress('');setItems([]);setOpen(false);}} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted hover:bg-slate-100"><X size={16}/></button>}
   </div>
  </label>
  {showList&&<ul id={id} role="listbox" className="absolute z-30 mt-1 max-h-72 w-full overflow-auto rounded-xl border border-line bg-white shadow-card">
   {items.map((p,i)=><li key={p.id} role="option" aria-selected={i===active}><button type="button" onMouseDown={e=>e.preventDefault()} onClick={()=>pick(p)} className={'flex w-full items-start gap-3 px-3 py-3 text-left hover:bg-slate-100 '+(i===active?'bg-slate-100':'')}><MapPin size={18} className="mt-0.5 shrink-0 text-teal"/><span className="min-w-0"><span className="block truncate text-sm font-semibold text-navy">{p.primary}</span>{!!p.secondary&&<span className="block truncate text-xs text-muted">{p.secondary}</span>}</span></button></li>)}
   {state==='loading'&&<li className="flex items-center gap-2 px-3 py-3 text-sm text-muted"><Loader2 size={16} className="animate-spin"/>{L('searching')}</li>}
   {state==='empty'&&<li className="px-3 py-3 text-sm text-muted">{L('noPlaces')}</li>}
   {state==='error'&&<li className="px-3 py-3 text-sm text-slate-600">{L('placeSearchFailed')}{!!detail&&<span className="mt-1 block break-words text-xs text-slate-500">{detail}</span>}</li>}
   {placeSearch.provider==='google'&&items.length>0&&<li className="px-3 py-2 text-right text-[11px] text-muted">Powered by Google</li>}
  </ul>}
  {chosen?<p className="flex items-center gap-1 text-xs font-semibold text-teal"><CheckCircle2 size={14}/>{L('locationConfirmed')}</p>:!readOnly&&!!String(address||'').trim()&&!open&&<p className="text-xs text-muted">{L('pickFromList')}</p>}
  {state==='gpsError'&&<p className="text-xs text-red-700">{L('gpsError')}</p>}
  {locate&&!readOnly&&<button type="button" onClick={here} className="flex items-center gap-2 text-sm font-semibold text-teal"><LocateFixed size={16}/>{L('useCurrentLocation')}</button>}
 </div>;
}
