// Local calendar helpers. Date-only values never pass through UTC conversion.
export const pad=n=>String(n).padStart(2,'0');
export const isoDate=d=>`${String(d.getFullYear()).padStart(4,'0')}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
export function parseDate(value){
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return null;
 const d=new Date(`${value}T12:00:00`);
 return Number.isFinite(d.getTime())&&isoDate(d)===value?d:null;
}
export const localeFor=lang=>({te:'te-IN',hi:'hi-IN',en:'en-IN'}[lang]||'en-IN');
export const monthStart=d=>new Date(d.getFullYear(),d.getMonth(),1,12);
export const shiftMonth=(d,n)=>new Date(d.getFullYear(),d.getMonth()+n,1,12);
export const inRange=(value,min,max)=>!!parseDate(value)&&(!min||value>=min)&&(!max||value<=max);
export function monthAllowed(d,min,max){
 const first=isoDate(monthStart(d)),last=isoDate(new Date(d.getFullYear(),d.getMonth()+1,0,12));
 return (!min||last>=min)&&(!max||first<=max);
}
export function dateBounds(policy,now=new Date()){
 const today=isoDate(now);
 if(policy==='dob'){
  const min=new Date(now),max=new Date(now);min.setFullYear(min.getFullYear()-120);max.setFullYear(max.getFullYear()-18);
  return {min:isoDate(min),max:isoDate(max)};
 }
 // Scheduling and valid RCs must be today or later. A generous calendar horizon
 // keeps year selection finite without altering the booking service's validation.
 return {min:today,max:`${now.getFullYear()+100}-12-31`};
}
export function initialDate(value,min,max,now=new Date()){
 if(inRange(value,min,max))return value;
 const today=isoDate(now);
 return min&&today<min?min:max&&today>max?max:today;
}
export function calendarCells(month){
 const first=monthStart(month),days=new Date(first.getFullYear(),first.getMonth()+1,0,12).getDate();
 return [...Array(first.getDay()).fill(null),...Array.from({length:days},(_,i)=>isoDate(new Date(first.getFullYear(),first.getMonth(),i+1,12)))];
}
export function displayDate(value,lang){
 const d=parseDate(value);return d?d.toLocaleDateString(localeFor(lang),{day:'numeric',month:'short',year:'numeric'}):value||'';
}
export function monthForYear(month,year,min,max){
 const candidate=new Date(year,month.getMonth(),1,12);
 if(monthAllowed(candidate,min,max))return candidate;
 if(min&&year===parseDate(min).getFullYear())return monthStart(parseDate(min));
 if(max&&year===parseDate(max).getFullYear())return monthStart(parseDate(max));
 return candidate;
}
