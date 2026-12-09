import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as web from '../web/src/pages/trucks/truckTabRoutes.js';
import * as mobile from '../mobile/src/screens/trucks/truckTabRoutes.js';
import {truckLabel as w} from '../web/src/translations/truckLabels.js';
import {truckLabel as m} from '../mobile/src/translations/truckLabels.js';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
for(const routes of [web,mobile]){
 assert.equal(routes.isTransactionScreen('bookingDetail'),true);
 assert.equal(routes.transactionBack('bookingDetail'),'requests');
 assert.equal(routes.activeServiceTab(false,'bookingDetail'),'bookings');
}
for(const [app,dir,ext] of [['web','pages','jsx'],['mobile','screens','js']]){
 const base=`${app}/src/${dir}/trucks/`,flow=read(`${base}TruckFlow.${ext}`),ui=read(`${base}OwnerBooking.${ext}`);
 const list=flow.split("{mode==='requests'&&!booking&&")[1].split("{mode==='bookingDetail'")[0];
 assert.match(list,/shownRequests.map\(r=><BookingSummary/);
 assert.doesNotMatch(list,/RequestCard|<Field/);
 assert.match(flow,/selectedBooking=visibleRequests.find\(r=>r.id===bookingId\)/);
 assert.match(flow,/mode==='bookingDetail'&&!booking&&!admin/);
 assert.match(flow,/closeBooking=\(\)=>\{if\(lock.current\)return;E\(''\);N\(''\);BI\(null\);M\('requests'\);\}/);
 assert.match(flow,/api.respond\(r.id,a,amount\)/);
 assert.match(flow,/<TripPanel r=\{r\}/);
 assert.doesNotMatch(flow,/trip\('complete'\)|trip\('start'\)/);
 for(const field of ['pickupAddr','dropAddr','pickupPin','dropPin','customerName','goods','fareMode','driver','history']) assert.ok(ui.includes(`r.${field}`));
 for(const key of ['ownerBookingDetails','ownerBookingId','ownerTripSchedule','ownerTripRoute','ownerLoadFare','ownerDriverDetails','ownerBookingHistory','ownerTripActions','ownerBookedOn','ownerDriverAssignedOn','ownerDeliveredOn'])for(const lang of ['en','te','hi']){assert.notEqual(w(lang,key),key);assert.equal(w(lang,key),m(lang,key));}
}
for(const file of ['mobile/src/screens/trucks/TruckTabs.js','mobile/src/screens/HomeScreen.js'])assert.match(read(file),/width:42,height:42,borderRadius:21/);
console.log('PASS: owner summary/detail separation, scoped live record lookup, preserved list filter, transaction back, existing actions, detail fields, translation parity and circular tab styles (static)');
