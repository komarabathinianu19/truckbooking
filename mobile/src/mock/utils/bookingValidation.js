import {normalizePin,parsePin} from './mapLocations.js';
const text=v=>String(v??'').trim();
const clean=v=>text(v).replace(/\s+/g,' ').toLowerCase();
function number(value,currency=false){
 let v=text(value);if(currency)v=v.replace(/^₹\s*/,'');
 if(!/^(?:\d+(?:\.\d+)?|\.\d+|\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d{1,2}(?:,\d{2})*,\d{3}(?:\.\d+)?)$/.test(v))return NaN;
 return Number(v.replace(/,/g,''));
}
export function validateBooking(listing,data){
 // New flow: full pickup/drop addresses (pickupAddr/dropAddr). Without them (older records/tests) the plain strings are used.
 let pickupAddr,dropAddr;
 if(data.pickupAddr||data.dropAddr){pickupAddr=validateAddressDetail(data.pickupAddr,'pickup');dropAddr=validateAddressDetail(data.dropAddr,'drop');}
 const destination=text(data.destination), pickup=text(data.pickup??listing.location);
 if(!pickup)throw Error('requestPickup');
 if(!destination)throw Error('requestDestination');
 if(listing.destinationMode==='preferred'&&(dropAddr?!dropInPreferredArea(listing,dropAddr):clean(destination)!==clean(listing.destination)))throw Error('requestPreferredDestination');
 const unit=data.loadUnit??'tonnes';if(!['tonnes','kg'].includes(unit))throw Error('requestLoad');
 const input=number(data.load),load=unit==='kg'?input/1000:input;
 if(!Number.isFinite(load)||load<=0)throw Error('requestLoad');
 const capacity=number(listing.spec?.capacity);if(!Number.isFinite(capacity)||capacity<=0||load>capacity)throw Error('requestCapacity');
 const fixed=number(listing.fare,true);const offer=listing.fareMode==='fixed'&&data.offer==null?fixed:number(data.offer,true);
 if(!Number.isFinite(offer)||offer<=0)throw Error('requestFare');
 if(listing.fareMode==='fixed'&&offer!==fixed)throw Error('requestFixedFare');
 return {...(pickupAddr?{pickupAddr,dropAddr}:{}),destination,pickup,load,offer,pickupPin:normalizePin(data.pickupPin??listing.locationPin),dropPin:normalizePin(data.dropPin??(listing.destinationMode==='preferred'?listing.destinationPin:''))};
}

// UI rule: pickup and drop must be places chosen from the in-app search (they carry coordinates).
// A preferred-destination listing fixes the drop, so only the pickup must be chosen there.
export function requireLocationPins(listing,data){
 if(!parsePin(data.pickupPin))throw Error('selectPickupFromList');
 if(listing.destinationMode!=='preferred'&&!parsePin(data.dropPin))throw Error('selectDropFromList');
 return true;
}

// ---- Full pickup / drop address (street, city, state, pincode) ----
const PIN=/^[1-9]\d{5}$/;
export const emptyAddress=(search='',pin='')=>({search,pin,line:'',landmark:'',city:'',state:'',pincode:''});
const part=v=>text(v).replace(/\s+/g,' ');
export function composeAddress(a={}){
 return [part(a.line),part(a.landmark),part(a.city),[part(a.state),part(a.pincode)].filter(Boolean).join(' - ')].filter(Boolean).join(', ');
}
// kind is 'pickup' or 'drop'. Throws e.g. pickupLine / dropPincode so the UI can show a field-specific message.
export function validateAddressDetail(a={},kind){
 const bad=k=>{throw Error(kind+k);};
 if(part(a.line).length<5)bad('Line');
 if(!part(a.city))bad('City');
 if(!part(a.state))bad('State');
 if(!PIN.test(part(a.pincode)))bad('Pincode');
 return {line:part(a.line),landmark:part(a.landmark),city:part(a.city),state:part(a.state),pincode:part(a.pincode),pin:normalizePin(a.pin)};
}
const rad=d=>d*Math.PI/180;
export function distanceKm(a,b){const h=Math.sin(rad(b.lat-a.lat)/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(rad(b.lng-a.lng)/2)**2;return 12742*Math.asin(Math.sqrt(h));}
export const PREFERRED_DROP_RADIUS_KM=60;
// A preferred-destination truck only goes to its listed area: the drop must be within 60 km of the
// listed destination pin (or, for older listings with no pin, mention the listed place).
export function dropInPreferredArea(listing,drop){
 const lp=parsePin(listing.destinationPin),dp=parsePin(drop.pin);
 if(lp&&dp)return distanceKm(lp,dp)<=PREFERRED_DROP_RADIUS_KM;
 const listed=clean(listing.destination);return !!clean(drop.city)&&listed.includes(clean(drop.city));
}
