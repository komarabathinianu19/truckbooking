import {parsePin} from './mapLocations.js';
// Availability schedules use the device's local calendar and clock, not UTC dates.
const pad=n=>String(n).padStart(2,'0');
export function localDateString(d=new Date()){
 return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
}
export function normalizeAvailabilityTime(value){
 // Accept the legacy visible input hint (e.g. 09:30, 24h) and store HH:mm only.
 const match=String(value??'').trim().match(/^([0-9]{1,2}):([0-9]{2})(?:\s*,?\s*24h)?$/i);
 if(!match||Number(match[1])>23||Number(match[2])>59)return '';
 return `${pad(Number(match[1]))}:${match[2]}`;
}
export function scheduleTimestamp(date,time){
 const d=String(date??'').trim(), t=normalizeAvailabilityTime(time);
 if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||!t)return NaN;
 const instant=new Date(`${d}T${t}:00`);
 return Number.isFinite(instant.getTime())&&localDateString(instant)===d&&`${pad(instant.getHours())}:${pad(instant.getMinutes())}`===t?instant.getTime():NaN;
}
export function validateAvailability(data,now=Date.now()){
 const text=v=>String(v??'').trim();
 const date=text(data.date),time=normalizeAvailabilityTime(data.time),timestamp=scheduleTimestamp(date,time);
 if(!text(data.location))throw Error('availabilityLocation');
 if(!Number.isFinite(timestamp))throw Error('availabilitySchedule');
 if(timestamp<=now)throw Error('availabilityPast');
 if(!['any','preferred'].includes(data.destinationMode)||data.destinationMode==='preferred'&&!text(data.destination))throw Error('availabilityDestination');
 if(!['fixed','negotiable'].includes(data.fareMode)||!Number.isFinite(Number(data.fare))||Number(data.fare)<=0)throw Error('availabilityFare');
 if(text(data.notes).length>300)throw Error('postNotesTooLong');
 return {...data,notes:text(data.notes),location:text(data.location),date,time,destination:data.destinationMode==='preferred'?text(data.destination):'',fare:Number(data.fare)};
}

// Step-by-step validation for the posting wizard: 1 location+schedule, 2 destination, 3 fare.
// With requirePin the location must have been chosen from the place search (it carries coordinates).
// Errors carry `.step` so the UI can jump back to the step that needs fixing.
export function validateAvailabilityStep(data,step,{requirePin=false,now=Date.now()}={}){
 const text=v=>String(v??'').trim();
 const fail=key=>{const e=Error(key);e.step=step;throw e;};
 if(step===1){
  if(!text(data.location))fail('availabilityLocation');
  if(requirePin&&!parsePin(data.locationPin))fail('selectLocationFromList');
  const ts=scheduleTimestamp(text(data.date),normalizeAvailabilityTime(data.time));
  if(!Number.isFinite(ts))fail('availabilitySchedule');
  if(ts<=now)fail('availabilityPast');
 }
 if(step===2){
  if(!['any','preferred'].includes(data.destinationMode))fail('availabilityDestination');
  if(data.destinationMode==='preferred'){
   if(!text(data.destination))fail('availabilityDestination');
   if(requirePin&&!parsePin(data.destinationPin))fail('selectDestinationFromList');
  }
 }
 if(step===3&&(!['fixed','negotiable'].includes(data.fareMode)||!Number.isFinite(Number(data.fare))||Number(data.fare)<=0))fail('availabilityFare');
 return true;
}

// Quick choices are calendar-day offsets, not 24-hour arithmetic (DST safe).
export function availabilityQuickDates(now=new Date()){
 return ['pickerToday','postTomorrow','postDayAfter'].map((key,i)=>{const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+i,12);return {key,value:localDateString(d)};});
}
export const reportingPresets=[{key:'postMorning',value:'08:00'},{key:'postAfternoon',value:'14:00'},{key:'postEvening',value:'19:00'}];
export const canChooseReportingTime=(date,time,now=Date.now())=>Number.isFinite(scheduleTimestamp(date,time))&&scheduleTimestamp(date,time)>now;
export function changeAvailabilityDate(data,date,now=Date.now()){return {...data,date,time:canChooseReportingTime(date,data.time,now)?data.time:''};}
