import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
for(const app of ['web','mobile']){
 const {availabilityQuickDates,reportingPresets,canChooseReportingTime,changeAvailabilityDate}=await import(`../${app}/src/mock/utils/availabilitySchedule.js`);
 const {truckLabel}=await import(`../${app}/src/translations/truckLabels.js`);
 const now=new Date(2026,11,31,14,1);
 assert.deepEqual(availabilityQuickDates(now).map(x=>x.value),['2026-12-31','2027-01-01','2027-01-02']);
 assert.deepEqual(availabilityQuickDates(new Date(2028,1,28,10)).map(x=>x.value),['2028-02-28','2028-02-29','2028-03-01']);
 assert.deepEqual(reportingPresets.map(x=>x.value),['08:00','14:00','19:00']);
 assert(!canChooseReportingTime('2026-12-31','14:00',+now));assert(canChooseReportingTime('2026-12-31','19:00',+now));assert(!canChooseReportingTime('','19:00',+now));
 assert.equal(changeAvailabilityDate({time:'08:00'},'2026-12-31',+now).time,'');assert.equal(changeAvailabilityDate({time:'08:00'},'2027-01-01',+now).time,'08:00');
 const f=readFileSync(new URL(`../${app}/src/${app==='web'?'pages/trucks/TruckFlow.jsx':'screens/trucks/TruckFlow.js'}`,import.meta.url),'utf8');
 for(const pattern of [/availabilityQuickDates\(\)/,/reportingPresets\.map/,/await api\.saveAvailabilityDraft/,/\.\.\.x\.availabilityDraft/,/await api\.checkAvailability/,/x\.notes/,/postScheduleClear/])assert.match(f,pattern);
 for(const lang of ['en','te','hi'])for(const key of ['postTomorrow','postDayAfter','postMorning','postAfternoon','postEvening','postNotes','postSaveDraft','postDraftSaved','postScheduleClear','postRateHint'])assert.notEqual(truckLabel(lang,key),key);
 console.log('PASS',app,'quick dates, reporting time, draft and notes wiring, review check, translations');
}
