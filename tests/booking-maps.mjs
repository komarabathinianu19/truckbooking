import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
for(const app of ['web','mobile']){
 const {validateBooking:v}=await import(`../${app}/src/mock/utils/bookingValidation.js`);
 const {parsePin,normalizePin}=await import(`../${app}/src/mock/utils/mapLocations.js`);
 const {truckLabel}=await import(`../${app}/src/translations/truckLabels.js`);
 const x={location:'Guntur',spec:{capacity:'1'},destinationMode:'any',fareMode:'fixed',fare:50000};
 const b={destination:'Guntur',pickup:'Guntur',load:'500',loadUnit:'kg',offer:'₹50,000',pickupPin:'16.3067, 80.4365',dropPin:'16.32,80.44'};
 assert.deepEqual(v(x,b),{destination:'Guntur',pickup:'Guntur',load:0.5,offer:50000,pickupPin:'16.3067, 80.4365',dropPin:'16.32, 80.44'});
 assert.equal(v(x,{...b,load:1000}).load,1);assert.equal(v(x,{...b,load:'1,000'}).load,1);assert.equal(v(x,{...b,load:'.5',loadUnit:'tonnes'}).load,.5);
 assert.equal(v(x,{...b,offer:undefined}).offer,50000);
 for(const [patch,err] of [[{load:'1001'},'requestCapacity'],[{load:'0'},'requestLoad'],[{load:' '},'requestLoad'],[{load:'0x1'},'requestLoad'],[{loadUnit:'litres'},'requestLoad'],[{offer:'49999'},'requestFixedFare'],[{offer:'50,00'},'requestFare'],[{pickup:' '},'requestPickup'],[{destination:' '},'requestDestination'],[{dropPin:'91, 80'},'invalidMapPin']])assert.throws(()=>v(x,{...b,...patch}),new RegExp(err));
 assert.throws(()=>v({...x,destinationMode:'preferred',destination:'Pune'},b),/requestPreferredDestination/);
 assert.equal(v({...x,fareMode:'negotiable'},{...b,offer:'₹1,00,000'}).offer,100000);
 assert.deepEqual(parsePin('16.3, 80.4'),{lat:16.3,lng:80.4});assert.equal(normalizePin(' '),'');assert.equal(parsePin('1,181'),null);
 for(const key of ['requestCapacity','requestLoad','requestFare','requestFixedFare','requestPickup','requestDestination','requestPreferredDestination','invalidMapPin','searchPlace','searching','noPlaces','placeSearchFailed','locationConfirmed','pickFromList','selectPickupFromList','selectDropFromList','selectLocationFromList','selectDestinationFromList','postStepLocation','postStepDestination','postStepFare','lastDropHint','pickupTo','dropTo','weightUnit','kg','tonnes'])for(const lang of ['en','te','hi'])assert.notEqual(truckLabel(lang,key),key);
 const flow=readFileSync(new URL(`../${app}/src/${app==='web'?'pages/trucks/TruckFlow.jsx':'screens/trucks/TruckFlow.js'}`,import.meta.url),'utf8');assert.match(flow,/validateBooking\(order.listing,payload\)/);assert.match(flow,/loadUnit:'tonnes'/);assert.match(flow,/AddressForm title=\{L\('dropHeading'\)\}/);assert.doesNotMatch(flow,/google\.com\/maps|Linking|MapRoute/);
 console.log(`PASS ${app}: 1 tonne/₹50,000 screenshot scenario, kg conversion, fixed fare, specific errors, stored coordinates and UI wiring`);
}
