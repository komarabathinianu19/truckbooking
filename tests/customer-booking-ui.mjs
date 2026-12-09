import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as web from '../web/src/pages/trucks/truckTabRoutes.js';
import * as mobile from '../mobile/src/screens/trucks/truckTabRoutes.js';
import {truckLabel as w} from '../web/src/translations/truckLabels.js';
import {truckLabel as m} from '../mobile/src/translations/truckLabels.js';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
for(const routes of [web,mobile]){
 assert.equal(routes.isTransactionScreen('marketDetail'),true);
 assert.equal(routes.activeServiceTab(true,'marketDetail'),'explore');
 assert.equal(routes.transactionBack('marketDetail'),'market');
 assert.equal(routes.activeServiceTab(true,'bookingDetail'),'bookings');
 assert.equal(routes.transactionBack('bookingDetail'),'requests');
}
for(const [app,dir,ext] of [['web','pages','jsx'],['mobile','screens','js']]){
 const base=`${app}/src/${dir}/trucks/`,flow=read(`${base}TruckFlow.${ext}`),ui=read(`${base}CustomerDashboard.${ext}`);
 assert.match(flow,/mode==='bookingHome'&&<CustomerHome/);
 assert.match(flow,/shownMarket.map\(x=><CustomerTruck/);
 assert.match(flow,/selectedListing.status!=='AVAILABLE'/);assert.match(flow,/shownCatalog.map\(x=><CustomerTruck/);
 assert.match(flow,/go\('order'\)/);
 assert.match(flow,/api.request\(order.listing.id,payload\)/);
 assert.match(flow,/mode==='bookingDetail'&&booking&&!admin/);
 assert.match(flow,/!own&&r.status==='COUNTERED'/);
 const list=flow.split("{mode==='requests'&&booking&&")[1].split("{mode==='bookingDetail'")[0];
 assert.match(list,/visibleRequests.map\(r=><BookingSummary/);assert.doesNotMatch(list,/RequestCard|<Field/);
 assert.match(ui,/previewFile\(file\)/);assert.match(ui,/market.length/);assert.match(ui,/requests.length/);
}
for(const key of ['customerService','customerTitleBooking','customerExplore','customerExploreHint','customerNoBookingHint','customerNoTrucks','customerTruckDetails','customerProfileHint','customerAccountSettings'])for(const lang of ['en','te','hi']){assert.notEqual(w(lang,key),key);assert.equal(w(lang,key),m(lang,key));}
console.log('PASS: customer home counts, compact cards, live listing lookup and booking guard, detail navigation, counteroffers, translation parity (static)');
