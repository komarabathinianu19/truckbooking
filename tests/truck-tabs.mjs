import assert from 'node:assert/strict';
import {serviceTabs,activeServiceTab,isTransactionScreen,transactionBack} from '../mobile/src/screens/trucks/truckTabRoutes.js';
import {truckLabel} from '../mobile/src/translations/truckLabels.js';
const a=serviceTabs(false),b=serviceTabs(true);
assert.equal(truckLabel('en',a[2].label),'Booking');
assert.equal(truckLabel('en',b[2].label),'Bookings');
assert.deepEqual(a.map(x=>x.id),['home','myTrucks','bookings','profile']);
assert.deepEqual(b.map(x=>x.id),['home','explore','bookings','profile']);
assert.deepEqual(a.map(x=>x.mode),['home','myTrucks','requests','profile']);
assert.deepEqual(b.map(x=>x.mode),['bookingHome','market','requests','profile']);
for(const [booking,tabs] of [[false,a],[true,b]])for(const tab of tabs){assert.equal(activeServiceTab(booking,tab.mode),tab.id);assert.equal(isTransactionScreen(tab.mode),false);for(const lang of ['en','te','hi'])assert.notEqual(truckLabel(lang,tab.label),tab.label);}
for(const screen of ['form','detail','post','postReview','order','review'])assert.equal(isTransactionScreen(screen),true);
assert.equal(activeServiceTab(false,'myTrucks'),'myTrucks');
assert.equal(activeServiceTab(false,'listings'),'myTrucks');
assert.equal(transactionBack('form'),'myTrucks');
assert.equal(transactionBack('postReview'),'post');
assert.equal(transactionBack('order'),'market');
console.log('PASS: both tab orders, destinations, selected states, translations and transaction back routes');
