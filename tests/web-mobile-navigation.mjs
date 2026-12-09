import assert from 'node:assert/strict';
import * as web from '../web/src/pages/trucks/truckTabRoutes.js';
import * as mobile from '../mobile/src/screens/trucks/truckTabRoutes.js';
import {truckLabel as webLabel} from '../web/src/translations/truckLabels.js';
import {truckLabel as mobileLabel} from '../mobile/src/translations/truckLabels.js';
import {readFileSync} from 'node:fs';
for(const booking of [false,true]){
 assert.deepEqual(web.serviceTabs(booking),mobile.serviceTabs(booking));
 for(const tab of web.serviceTabs(booking)){
  assert.equal(web.activeServiceTab(booking,tab.mode),tab.id);
  for(const lang of ['en','te','hi']) assert.equal(webLabel(lang,tab.label),mobileLabel(lang,tab.label));
 }
 for(const mode of ['home','bookingHome','market','dashboard','myTrucks','listings','requests','profile','form','detail','post','postReview','order','review']){
  assert.equal(web.activeServiceTab(booking,mode),mobile.activeServiceTab(booking,mode));
  assert.equal(web.isTransactionScreen(mode),mobile.isTransactionScreen(mode));
  assert.equal(web.transactionBack(mode),mobile.transactionBack(mode));
 }
}
for(const key of ['toggleMenu','allServices','serviceNavigation'])for(const lang of ['en','te','hi'])assert.notEqual(webLabel(lang,key),key);
const sidebar=readFileSync(new URL('../web/src/pages/trucks/TruckSidebar.jsx',import.meta.url),'utf8');
assert.match(sidebar,/aria-expanded=\{open\}/);assert.match(sidebar,/!transaction&&<aside/);
const flow=readFileSync(new URL('../web/src/pages/trucks/TruckFlow.jsx',import.meta.url),'utf8');
assert.match(flow,/<ProfilePage embedded\/>/);assert.match(flow,/await api\.save\(a\.id,a\)/);assert.match(flow,/visibleRequests=requests\.filter/);
for(const [app,path] of [['web','pages/trucks/TruckFlow.jsx'],['mobile','screens/trucks/TruckFlow.js']]){const source=readFileSync(new URL('../'+app+'/src/'+path,import.meta.url),'utf8');assert.match(source,/booking\?'bookingHome':'home'/);assert.match(source,/mode==='bookingHome'/);assert.match(source,/mode==='market'/);assert.match(source,/!admin&&!booking&&<Button tone="secondary" onPress=\{\(\)=>go\('listings'\)\}/);}
console.log('PASS: independent web/mobile routes, tab order, translations, active states, transaction exits and sidebar wiring (static)');
