import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {emptyMarketFilters,filterMarket} from '../web/src/mock/utils/marketFilters.js';
import {truckLabel as webLabel} from '../web/src/translations/truckLabels.js';
import {truckLabel as mobileLabel} from '../mobile/src/translations/truckLabels.js';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
for(const [app,dir,ext] of [['web','pages','jsx'],['mobile','screens','js']]){
 const base=`${app}/src/${dir}/trucks/`,flow=read(`${base}TruckFlow.${ext}`),ui=read(`${base}CustomerDashboard.${ext}`);
 assert.match(flow,/\[exploreType,ET\]=useState\('direct'\)/);
 assert.match(flow,/\[directFilters,DF\]=useState\(emptyMarketFilters\),\[scheduledFilters,SF\]=useState\(emptyMarketFilters\)/);
 assert.match(flow,/marketFilters=scheduledExplore\?scheduledFilters:directFilters/);
 assert.match(flow,/shownCatalog=filterMarket\(catalog,directFilters\),shownMarket=filterMarket\(market,scheduledFilters\)/);
 assert.match(flow,/const selectExploreType=v=>\{ET\(v\);FO\(false\);\}/);
 const explore=flow.split("{mode==='market'&&<>")[1].split("{mode==='marketDetail'")[0];
 assert.match(explore,/<CustomerExploreTabs L=\{L\} value=\{exploreType\} onChange=\{selectExploreType\}/);
 const [scheduled,direct]=explore.split('{scheduledExplore?<>')[1].split('</>:<>');
 assert.match(scheduled,/shownMarket.map/);assert.match(scheduled,/ownPublished.map/);assert.doesNotMatch(scheduled,/shownCatalog.map/);
 assert.match(direct,/shownCatalog.map/);assert.doesNotMatch(direct,/shownMarket.map|ownPublished.map/);
 assert.match(explore,/\{scheduledExplore&&<>\{field\('location'/);
 assert.match(explore,/\{scheduledExplore&&<>\{field\('maxFare'/);
 assert.match(ui,/x.direct&&x.postedAvailability/);assert.match(ui,/x.postedAvailability.location/);assert.match(ui,/x.postedAvailability.date/);assert.match(ui,/x.postedAvailability.time/);
 assert.match(ui,/\['direct','directTrucks',/);assert.match(ui,/\['scheduled','scheduledTrucks',/);
 assert.match(ui,app==='web'?/aria-pressed=\{value===key\}/:/accessibilityState=\{\{selected:active\}\}/);
}
const directFilters=emptyMarketFilters(),scheduledFilters={...emptyMarketFilters(),date:'2030-06-20',location:'Hyderabad'};
const spec={type:'Mini',wheels:'4',capacity:2};
const direct=[{id:'truck-1',direct:true,status:'BOOKED',spec}];
const scheduled=[{id:'post-1',direct:false,status:'AVAILABLE',date:'2030-06-20',location:'Hyderabad',spec},{id:'post-2',date:'2030-06-21',location:'Guntur',spec}];
assert.deepEqual(filterMarket(direct,directFilters).map(x=>x.id),['truck-1']);
assert.deepEqual(filterMarket(scheduled,scheduledFilters).map(x=>x.id),['post-1']);
assert.equal(filterMarket(direct,directFilters)[0].status,'BOOKED');
for(const key of ['directTrucks','scheduledTrucks','directExploreHint','scheduledExploreHint'])for(const lang of ['en','te','hi']){assert.notEqual(webLabel(lang,key),key);assert.equal(webLabel(lang,key),mobileLabel(lang,key));}
console.log('PASS: independent Explore tabs and filters, exclusive list rendering, scheduled-only controls, booked catalogue visibility, selected states and translations.');
