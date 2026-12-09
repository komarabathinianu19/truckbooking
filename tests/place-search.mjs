// Place search + location rules for both apps. The network is mocked: no real map service is called.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const photon=(name,extra={},lon=80.43,lat=16.3)=>({type:'Feature',geometry:{type:'Point',coordinates:[lon,lat]},properties:{name,osm_type:'N',osm_id:Math.abs(name.length*7+lon),countrycode:'IN',state:'Andhra Pradesh',...extra}});
for(const app of ['web','mobile']){
 const {createPlaceSearch,pinString,MIN_QUERY}=await import(`../${app}/src/services/placeSearch.core.js`);
 const {validateAvailabilityStep}=await import(`../${app}/src/mock/utils/availabilitySchedule.js`);
 const {requireLocationPins,validateBooking,composeAddress,emptyAddress,validateAddressDetail,distanceKm}=await import(`../${app}/src/mock/utils/bookingValidation.js`);
 const {truckLabel}=await import(`../${app}/src/translations/truckLabels.js`);
 let calls=[];
 const fetchImpl=async(url,opt)=>{calls.push({url:String(url),opt});return {ok:true,json:async()=>({features:[photon('Guntur',{district:'Guntur',postcode:'522001'}),photon('Guntur',{district:'Guntur',postcode:'522001'}),photon('Guntur Junction',{city:'Guntur',street:'Station Road',housenumber:'4'},80.44,16.31),photon('Guntur, Nepal',{countrycode:'NP'}),{geometry:{coordinates:['x','y']},properties:{name:'Broken'}},photon('Guntur Market',{city:'Guntur'},80.45,16.32)]})};};
 const ps=createPlaceSearch({fetchImpl});
 // short queries make no request
 assert.deepEqual(await ps.search('gu'),[]);assert.equal(calls.length,0);assert.equal(MIN_QUERY,3);
 const r=await ps.search('  guntur ',{bias:{lat:16.3,lng:80.4}});
 assert.equal(calls.length,1);const u=new URL(calls[0].url);
 assert.equal(u.hostname,'photon.komoot.io');assert.equal(u.searchParams.get('q'),'guntur');assert.equal(u.searchParams.get('lat'),'16.3');assert.ok(u.searchParams.get('bbox'));
 assert.deepEqual(r.map(x=>x.primary),['Guntur','Guntur Junction','Guntur Market'],'duplicates, non-India and malformed results are dropped');
 assert.equal(r[0].lat,16.3);assert.equal(r[0].lng,80.43);assert.match(r[0].label,/^Guntur, .*Andhra Pradesh/);assert.match(r[1].secondary,/Station Road/);
 await ps.search('guntur');assert.equal(calls.length,1,'repeat query is served from cache');
 assert.equal(r[0].city,'Guntur');assert.equal(r[0].postcode,'522001');assert.equal(r[0].state,'Andhra Pradesh');
 assert.equal(await ps.resolve(r[0]),r[0],'photon results already have coordinates');
 assert.equal(pinString(16.3,80.43),'16.300000, 80.430000');
 // failures surface as an error the UI can show
 const bad=createPlaceSearch({fetchImpl:async()=>({ok:false,status:503})});await assert.rejects(()=>bad.search('vijayawada'),/placeSearchFailed/);
 // a Google failure is not hidden: its own reason reaches the screen (no silent fallback to another source)
 const gbad=createPlaceSearch({googleKey:'BAD',fetchImpl:async()=>({ok:false,status:403,json:async()=>({error:{message:'Places API (New) has not been used in project 123 before or it is disabled.'}})})});
 await assert.rejects(()=>gbad.search('guntur'),e=>e.message==='placeSearchFailed'&&/HTTP 403 · Places API \(New\) has not been used/.test(e.detail));
 await assert.rejects(()=>createPlaceSearch({fetchImpl:async()=>{throw new TypeError('Network request failed');}}).search('guntur'),e=>/Network request failed/.test(e.detail));
 const lb=[];await createPlaceSearch({googleKey:'K',fetchImpl:async(u,o)=>{lb.push(JSON.parse(o.body));return {ok:true,json:async()=>({})};}}).search('guntur',{bias:{lat:16.3,lng:80.4}});assert.equal(lb[0].locationBias.circle.center.latitude,16.3);assert.equal(lb[0].languageCode,'en');
 // reverse geocode (current location)
 const rev=await createPlaceSearch({fetchImpl:async()=>({ok:true,json:async()=>({features:[photon('Benz Circle',{city:'Vijayawada'})]})})}).reverse(16.5,80.6);
 assert.equal(rev.primary,'Benz Circle');assert.equal(rev.lat,16.5);
 const empty=await createPlaceSearch({fetchImpl:async()=>({ok:true,json:async()=>({features:[]})})}).reverse(16.5,80.6);assert.equal(empty.source,'gps');
 // Google Places (New) adapter: autocomplete, then coordinates on resolve
 const gcalls=[];const g=createPlaceSearch({googleKey:'KEY',fetchImpl:async(url,opt)=>{gcalls.push({url:String(url),opt});return {ok:true,json:async()=>String(url).endsWith('places:autocomplete')?{suggestions:[{placePrediction:{placeId:'abc',text:{text:'Guntur, Andhra Pradesh, India'},structuredFormat:{mainText:{text:'Guntur'},secondaryText:{text:'Andhra Pradesh, India'}}}}]}:{location:{latitude:16.3,longitude:80.4},formattedAddress:'Guntur, Andhra Pradesh, India',addressComponents:[{types:['locality'],longText:'Guntur'},{types:['administrative_area_level_1'],longText:'Andhra Pradesh'},{types:['postal_code'],longText:'522001'}]}};}});
 const gs=await g.search('guntur');assert.equal(g.provider,'google');assert.equal(gs[0].lat,null);assert.equal(gcalls[0].opt.headers['X-Goog-Api-Key'],'KEY');assert.deepEqual(JSON.parse(gcalls[0].opt.body).includedRegionCodes,['in']);
 const gr=await g.resolve(gs[0]);assert.equal(gr.lat,16.3);assert.equal(gr.postcode,'522001');assert.equal(gr.city,'Guntur');assert.match(gcalls[1].url,/places\/abc/);assert.equal(gcalls[1].opt.headers['X-Goog-FieldMask'],'location,formattedAddress,addressComponents');

 // Photon down -> falls back to Nominatim
 const fb=[];const nom=createPlaceSearch({fetchImpl:async(url)=>{fb.push(String(url));if(String(url).includes('photon'))return {ok:false,status:503};return {ok:true,json:async()=>[{place_id:9,lat:'16.5',lon:'80.6',name:'Benz Circle',display_name:'Benz Circle, Vijayawada, Krishna, Andhra Pradesh, 520010, India',address:{city:'Vijayawada',state:'Andhra Pradesh',postcode:'520010'}}]};}});
 const nr=await nom.search('benz');assert.equal(fb.length,2);assert.match(fb[1],/nominatim\.openstreetmap\.org\/search\?.*countrycodes=in/);assert.equal(nr[0].postcode,'520010');assert.equal(nr[0].lat,16.5);assert.equal(nr[0].city,'Vijayawada');

 // all free sources chain: Photon and Nominatim down -> Open-Meteo answers; empty Photon result also falls through
 const chain=[];const om=createPlaceSearch({fetchImpl:async(url,opt)=>{url=String(url);chain.push(url.split('/')[2]);if(url.includes('photon'))return {ok:false,status:500};if(url.includes('nominatim'))return {ok:false,status:403};return {ok:true,json:async()=>({results:[{id:1,name:'Tenali',latitude:16.24,longitude:80.64,admin1:'Andhra Pradesh',admin2:'Guntur',postcodes:['522201'],country_code:'IN'}]})};}});
 const or=await om.search('tenali');assert.deepEqual(chain,['photon.komoot.io','nominatim.openstreetmap.org','geocoding-api.open-meteo.com']);assert.equal(or[0].label,'Tenali, Guntur, Andhra Pradesh');assert.equal(or[0].postcode,'522201');assert.equal(or[0].source,'open-meteo');
 assert.match(chain.join(),/open-meteo/);
 const none=await createPlaceSearch({fetchImpl:async()=>({ok:true,json:async()=>({features:[],results:[]})})}).search('qqqqq');assert.deepEqual(none,[],'empty everywhere is not an error');
 const allBad=createPlaceSearch({fetchImpl:async()=>{throw new TypeError('Network request failed');}});await assert.rejects(()=>allBad.search('guntur'),/placeSearchFailed/);
 // native apps identify themselves to Nominatim
 const hdr=[];await createPlaceSearch({fetchImpl:async(u,o)=>{hdr.push(o?.headers||{});return {ok:false,status:500};}}).search('abc').catch(()=>{});assert.ok(hdr.some(h=>h['User-Agent']),'User-Agent sent outside the browser');
 // full address: compose, validate, preferred-area rule
 const addr={...emptyAddress('Benz Circle','16.5, 80.6'),line:'Flat 4B, Sai Residency, MG Road',landmark:'Near Benz Circle',city:'Vijayawada',state:'Andhra Pradesh',pincode:'520010'};
 assert.equal(composeAddress(addr),'Flat 4B, Sai Residency, MG Road, Near Benz Circle, Vijayawada, Andhra Pradesh - 520010');
 assert.equal(composeAddress({...addr,landmark:''}),'Flat 4B, Sai Residency, MG Road, Vijayawada, Andhra Pradesh - 520010');
 for(const [patch,err] of [[{line:'MG'},'dropLine'],[{city:' '},'dropCity'],[{state:''},'dropState'],[{pincode:'52001'},'dropPincode'],[{pincode:'052001'},'dropPincode'],[{pincode:'5200AB'},'dropPincode']])assert.throws(()=>validateAddressDetail({...addr,...patch},'drop'),new RegExp('^Error: '+err+'$'),err);
 assert.throws(()=>validateAddressDetail({...addr,line:''},'pickup'),/pickupLine/);
 const listing={location:'Guntur',spec:{capacity:'1'},destinationMode:'any',fareMode:'fixed',fare:50000};
 const pk={...addr,search:'Guntur',pin:'16.3, 80.4',line:'Plot 12, Brodipet 3rd Line',city:'Guntur',pincode:'522002'};
 const order={pickupAddr:pk,dropAddr:addr,pickup:composeAddress(pk),destination:composeAddress(addr),pickupPin:pk.pin,dropPin:addr.pin,load:'500',loadUnit:'kg',offer:50000};
 const ok=validateBooking(listing,order);assert.equal(ok.pickupAddr.pincode,'522002');assert.equal(ok.dropAddr.city,'Vijayawada');assert.match(ok.destination,/520010$/);
 assert.throws(()=>validateBooking(listing,{...order,dropAddr:{...addr,pincode:''}}),/dropPincode/);assert.throws(()=>validateBooking(listing,{...order,pickupAddr:{...pk,line:''}}),/pickupLine/);
 const prefL={...listing,destinationMode:'preferred',destination:'Vijayawada, Krishna, Andhra Pradesh',destinationPin:'16.5062, 80.648'};
 assert.ok(validateBooking(prefL,order),'drop within 60 km of the listed destination');
 assert.throws(()=>validateBooking(prefL,{...order,dropAddr:{...addr,pin:'17.385, 78.4867',city:'Hyderabad',state:'Telangana',pincode:'500001'},destination:'x, Hyderabad'}),/requestPreferredDestination/);
 assert.ok(validateBooking({...prefL,destinationPin:''},order),'old listing without a pin: city must match the listed destination');
 assert.throws(()=>validateBooking({...prefL,destinationPin:''},{...order,dropAddr:{...addr,pin:'',city:'Hyderabad'}}),/requestPreferredDestination/);
 assert.ok(Math.abs(distanceKm({lat:16.5062,lng:80.648},{lat:17.385,lng:78.4867})-Math.round(distanceKm({lat:16.5062,lng:80.648},{lat:17.385,lng:78.4867})))<1&&distanceKm({lat:16.5062,lng:80.648},{lat:17.385,lng:78.4867})>200);
 for(const k of ['addrSearch','addrLine','addrLandmark','addrCity','addrState','addrPincode','pickupHeading','dropHeading','preferredDropHint','pickupLine','pickupPincode','dropLine','dropCity','dropState','dropPincode'])for(const lang of ['en','te','hi'])assert.notEqual(truckLabel(lang,k),k);
 // posting wizard validation
 const tomorrow=new Date(Date.now()+864e5),pad=n=>String(n).padStart(2,'0'),date=`${tomorrow.getFullYear()}-${pad(tomorrow.getMonth()+1)}-${pad(tomorrow.getDate())}`;
 const post={location:'Guntur',locationPin:'16.3, 80.4',date,time:'10:30',destinationMode:'preferred',destination:'Vijayawada',destinationPin:'16.5, 80.6',fareMode:'fixed',fare:'5000'};
 for(const i of [1,2,3])assert.ok(validateAvailabilityStep(post,i,{requirePin:true}));
 const step=(patch,i,err,opts={requirePin:true})=>assert.throws(()=>validateAvailabilityStep({...post,...patch},i,opts),e=>e.message===err&&e.step===i,err);
 step({location:' '},1,'availabilityLocation');step({locationPin:''},1,'selectLocationFromList');step({date:'2000-01-01'},1,'availabilityPast');step({time:'25:00'},1,'availabilitySchedule');
 step({destination:''},2,'availabilityDestination');step({destinationPin:''},2,'selectDestinationFromList');step({fare:'0'},3,'availabilityFare');step({fareMode:'x'},3,'availabilityFare');
 assert.ok(validateAvailabilityStep({...post,locationPin:''},1),'legacy data without a pin still validates when pins are not required');
 assert.ok(validateAvailabilityStep({...post,destinationMode:'any',destination:'',destinationPin:''},2,{requirePin:true}),'any-destination needs no drop');
 // booking: pickup and drop must be chosen from search; a preferred destination only needs the pickup
 const any={destinationMode:'any'},pref={destinationMode:'preferred'};
 assert.ok(requireLocationPins(any,{pickupPin:'16.3, 80.4',dropPin:'16.5, 80.6'}));
 assert.throws(()=>requireLocationPins(any,{pickupPin:'',dropPin:'16.5, 80.6'}),/selectPickupFromList/);
 assert.throws(()=>requireLocationPins(any,{pickupPin:'16.3, 80.4',dropPin:''}),/selectDropFromList/);
 assert.ok(requireLocationPins(pref,{pickupPin:'16.3, 80.4',dropPin:''}));
 assert.throws(()=>requireLocationPins(pref,{pickupPin:'',dropPin:'16.5, 80.6'}),/selectPickupFromList/);
 for(const k of ['useCurrentLocation','gpsError','clear','stepOf','anyDestinationHint','pickupAreaHint'])for(const lang of ['en','te','hi'])assert.notEqual(truckLabel(lang,k),k);
 // UI wiring: no external Google Maps, in-app picker used for all four location fields
 const dir=app==='web'?'pages/trucks':'screens/trucks',ext=app==='web'?'jsx':'js';
 const flow=readFileSync(new URL(`../${app}/src/${dir}/TruckFlow.${ext}`,import.meta.url),'utf8'),pick=readFileSync(new URL(`../${app}/src/${dir}/MapLocation.${ext}`,import.meta.url),'utf8');
 assert.equal((flow.match(/<MapLocation /g)||[]).length,2);assert.equal((flow.match(/<AddressForm /g)||[]).length,2);assert.match(flow,/composeAddress\(order.pickupAddr\)/);assert.doesNotMatch(readFileSync(new URL(`../${app}/src/services/placeSearch.core.js`,import.meta.url),'utf8'),/new URL|searchParams/,'React Native has no URL.searchParams');assert.match(flow,/validateAvailabilityStep\(post,postStep/);assert.doesNotMatch(flow,/requirePin|requireLocationPins/,'a missing map pin never blocks the user');assert.match(flow,/lastDropHint/);
 assert.doesNotMatch(pick+flow,/google\.com\/maps|openURL|target="_blank"/);assert.match(pick,/placeSearch\.search/);
 console.log(`PASS ${app}: autocomplete (dedupe, India-only, cache, errors), Google adapter, reverse geocode, posting steps, pickup/drop selection rules, in-app wiring`);
}
