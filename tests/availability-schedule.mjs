import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
for(const app of ['web','mobile']){
 const {validateAvailability:v,localDateString:d,scheduleTimestamp:t,normalizeAvailabilityTime:n}=await import(`../${app}/src/mock/utils/availabilitySchedule.js`);
 const now=new Date('2026-12-05T17:30:00').getTime();
 const input={location:' Guntur ',date:'2026-12-13',time:'09:30, 24h',destinationMode:'any',destination:'',fareMode:'fixed',fare:'5000'};
 const result=v(input,now);assert.equal(result.time,'09:30');assert.equal(result.location,'Guntur');assert.equal(result.fare,5000);
 assert.equal(t(result.date,result.time),new Date('2026-12-13T09:30:00').getTime());
 assert.equal(n('9:30'),'09:30');assert.equal(n('24:00'),'');assert.equal(n('10:60'),'');assert.equal(n('09:30, 24h extra'),'');
 for(const date of ['2026-02-30','2026-13-01','2026-00-01','2026-12-00','2026-2-1'])assert(Number.isNaN(t(date,'09:30')));
 assert.equal(d(new Date('2026-12-05T00:01:00')),'2026-12-05');
 assert.equal(v({...input,date:'2026-12-05',time:'17:31'},now).time,'17:31');
 for(const time of ['17:30','17:29'])assert.throws(()=>v({...input,date:'2026-12-05',time},now),/availabilityPast/);
 for(const [patch,error] of [[{location:' '},'availabilityLocation'],[{time:' '},'availabilitySchedule'],[{destinationMode:'preferred'},'availabilityDestination'],[{fare:'0'},'availabilityFare'],[{fare:'abc'},'availabilityFare'],[{date:'2026-12-04'},'availabilityPast']])assert.throws(()=>v({...input,...patch},now),new RegExp(error));
 assert.equal(v({...input,destinationMode:'preferred',destination:' Pune '},now).destination,'Pune');
 const flow=readFileSync(new URL(`../${app}/src/${app==='web'?'pages/trucks/TruckFlow.jsx':'screens/trucks/TruckFlow.js'}`,import.meta.url),'utf8');
 assert.match(flow,/validateAvailability\(post\)/);assert.match(flow,/await api\.publish\(post\.truckId,post\)/);
 assert.match(flow,/<SchedulePicker kind="date" value=\{post.date\}/);
 assert.match(flow,/<SchedulePicker kind="time" value=\{post.time\} date=\{post.date\}/);
 console.log(`PASS ${app} screenshot regression, local date, exact time, invalid fields, schedule wiring`);
}
