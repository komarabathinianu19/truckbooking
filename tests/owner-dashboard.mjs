import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as web from '../web/src/pages/trucks/ownerFilters.js';
import * as mobile from '../mobile/src/screens/trucks/ownerFilters.js';
import {truckLabel as w} from '../web/src/translations/truckLabels.js';
import {truckLabel as m} from '../mobile/src/translations/truckLabels.js';
assert.deepEqual(web.bookingGroups,mobile.bookingGroups);
assert.deepEqual(web.fleetGroups,mobile.fleetGroups);
const statuses=['REQUESTED','COUNTERED','CONFIRMED','IN_TRANSIT','COMPLETED','REJECTED','UNAVAILABLE'];
for(const status of statuses){assert(web.inGroup({status},null));assert.equal(web.bookingGroups.slice(1).filter(([,group])=>web.inGroup({status},group)).length,1);}
for(const k of ['ownerTitleTruck','ownerTitleAvailability','ownerFleetHint','ownerAdded','ownerAddTruck','closedBookings','ownerNoBookingHint','ownerNoFilterHint','ownerProfileHint','ownerRole'])for(const lang of ['en','te','hi']){assert.notEqual(w(lang,k),k);assert.equal(w(lang,k),m(lang,k));}
for(const [app,path,ext] of [['web','pages','jsx'],['mobile','screens','js']]){
 const source=readFileSync(new URL(`../${app}/src/${path}/trucks/TruckFlow.${ext}`,import.meta.url),'utf8');
 assert.match(source,/mode==='myTrucks'&&!admin&&!booking&&<OwnerTrucks/);
 assert.match(source,/mode==='requests'&&!booking&&/);
 assert.match(source,/if\(!eligible\)return layout/);
 const dash=readFileSync(new URL(`../${app}/src/${path}/trucks/OwnerDashboard.${ext}`,import.meta.url),'utf8');
 assert.match(dash,/x\.photos\?\.front/);assert.match(dash,/x\.status==='APPROVED'&&x\.bookingState==='AVAILABLE'&&!active\(x\.id\)/);assert.match(dash,/editStatus\(x\)/);assert.match(dash,/view\(x\)/);
}
console.log('PASS: owner filters cover current statuses, EN/TE/HI parity, owner-only routing, saved photos and approved-only posting controls (logic/static)');
