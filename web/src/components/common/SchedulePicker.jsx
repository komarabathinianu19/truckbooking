import {useId,useRef,useState} from 'react';
import {CalendarDays,Clock,ChevronDown,ChevronLeft,ChevronRight,Lock} from 'lucide-react';
import {normalizeAvailabilityTime,scheduleTimestamp} from '../../mock/utils/availabilitySchedule.js';
import {pad,isoDate,parseDate,localeFor,monthStart,shiftMonth,inRange,monthAllowed,dateBounds,initialDate,calendarCells,displayDate,monthForYear} from './calendar.js';
import './schedule-picker.css';

// A keyboard-accessible browser dialog. Opening, cancelling or navigating does not mutate the form.
export default function SchedulePicker({kind='date',value,date,onChange,L,lang,label,policy='future',readOnly=false,allowClear=false,hideLabel=false}){
 const dialog=useRef(null),trigger=useRef(null),id=useId();
 const [month,M]=useState(()=>monthStart(new Date())),[selected,S]=useState(''),[hour,H]=useState(0),[minute,N]=useState(0),[error,E]=useState('');
 const isDate=kind==='date',locale=localeFor(lang),{min,max}=dateBounds(policy),today=isoDate(new Date()),time=pad(hour)+':'+pad(minute),title=label||L(kind);
 const open=()=>{
  if(readOnly)return;E('');
  if(isDate){S(inRange(value,min,max)?value:'');M(monthStart(parseDate(initialDate(value,min,max))));}
  else{const next=new Date(Date.now()+60000),t=normalizeAvailabilityTime(value)||pad(next.getHours())+':'+pad(next.getMinutes());H(Number(t.slice(0,2)));N(Number(t.slice(3)));}
  dialog.current?.showModal();
 };
 const close=()=>dialog.current?.close();
 const visibleSelection=inRange(selected,min,max)&&selected.slice(0,7)===isoDate(month).slice(0,7);
 const confirm=()=>{
  if(isDate){if(!visibleSelection)return;onChange(selected);}
  else{if(date&&(!Number.isFinite(scheduleTimestamp(date,time))||scheduleTimestamp(date,time)<=Date.now())){E('availabilityPast');return;}onChange(time);}
  close();
 };
 const shift=n=>{const m=shiftMonth(month,n);if(monthAllowed(m,min,max))M(m);};
 const display=isDate?displayDate(value,lang):normalizeAvailabilityTime(value)||value;
 const years=Array.from({length:parseDate(max).getFullYear()-parseDate(min).getFullYear()+1},(_,i)=>parseDate(min).getFullYear()+i);
 const arrow=(n,key,Icon)=><button type="button" className="th-picker-arrow" aria-label={L(key)} disabled={!monthAllowed(shiftMonth(month,n),min,max)} onClick={()=>shift(n)}><Icon size={20}/></button>;
 const timeSelect=(title,count,current,set)=><label className="th-picker-time-field"><span>{title}</span><select value={current} onChange={e=>{set(+e.target.value);E('');}}>{Array.from({length:count},(_,i)=><option key={i} value={i}>{pad(i)}</option>)}</select></label>;
 return <div className="th-picker-field">
  {!hideLabel&&<span className="th-picker-label" id={`${id}-label`}>{title}</span>}
  <button ref={trigger} type="button" disabled={readOnly} className="th-picker-trigger" aria-label={`${title}: ${display||L(isDate?'pickDate':'pickTime')}`} aria-haspopup="dialog" onClick={open}>{isDate?<CalendarDays size={20}/>:<Clock size={20}/>}<span className={value?'':'th-picker-placeholder'}>{display||L(isDate?'pickDate':'pickTime')}</span>{readOnly?<Lock size={16}/>:<ChevronDown size={18}/>}</button>
  <dialog ref={dialog} className="th-picker-dialog" aria-labelledby={`${id}-title`} onClose={()=>trigger.current?.focus()} onClick={e=>{if(e.target===e.currentTarget){const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();}}}>
   <div className="th-picker-content">
    <h2 id={`${id}-title`}>{title}</h2>
    {isDate?<>
     <div className="th-picker-month">{arrow(-1,'pickerPrevious',ChevronLeft)}<select aria-label={L('pickerMonth')} value={month.getMonth()} onChange={e=>M(new Date(month.getFullYear(),+e.target.value,1,12))}>{Array.from({length:12},(_,i)=>{const m=new Date(month.getFullYear(),i,1,12);return <option key={i} value={i} disabled={!monthAllowed(m,min,max)}>{m.toLocaleDateString(locale,{month:'long'})}</option>;})}</select><select aria-label={L('pickerYear')} value={month.getFullYear()} onChange={e=>M(monthForYear(month,+e.target.value,min,max))}>{years.map(y=><option key={y} value={y}>{y}</option>)}</select>{arrow(1,'pickerNext',ChevronRight)}</div>
     <div className="th-picker-grid">
      {Array.from({length:7},(_,i)=><span key={'w'+i} className="th-picker-weekday">{new Date(2024,0,7+i).toLocaleDateString(locale,{weekday:'short'})}</span>)}
      {calendarCells(month).map((d,i)=>d?<button key={d} type="button" className={`th-picker-day${d===selected?' is-selected':''}${d===today?' is-today':''}`} aria-label={displayDate(d,lang)} aria-pressed={d===selected} disabled={!inRange(d,min,max)} onClick={()=>S(d)}>{parseDate(d).getDate()}</button>:<span key={'blank'+i}/>)}
     </div>
     <p className="th-picker-selection" aria-live="polite">{selected?displayDate(selected,lang):L('pickDate')}</p>
     {inRange(today,min,max)&&<button type="button" className="th-picker-today" onClick={()=>{M(monthStart(new Date()));S(today);}}>{L('pickerToday')}</button>}
    </>:<><p className="th-picker-clock">{time}</p><div className="th-picker-time">{timeSelect(L('pickerHour'),24,hour,H)}{timeSelect(L('pickerMinute'),60,minute,N)}</div></>}
    {!!error&&<p role="alert" className="th-picker-error">{L(error)}</p>}
    <div className="th-picker-footer">{allowClear&&<button type="button" onClick={()=>{onChange('');close();}}>{L('pickerClear')}</button>}<button type="button" onClick={close}>{L('back')}</button><button type="button" className="th-picker-confirm" disabled={isDate&&!visibleSelection} onClick={confirm}>{L('pickerConfirm')}</button></div>
   </div>
  </dialog>
 </div>;
}
