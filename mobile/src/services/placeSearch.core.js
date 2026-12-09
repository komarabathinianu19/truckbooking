// In-app place search. The customer types, we return matching places with
// coordinates, and the app never opens Google Maps.
//
// Default provider: Photon (OpenStreetMap data, no API key, built for
// search-as-you-type). Optional provider: Google Places API (New), used
// automatically when a key is supplied. Both return the same shape:
//   {id, primary, secondary, label, lat, lng, source}
// Google results are resolved to coordinates when the user picks one (resolve()).
const PHOTON='https://photon.komoot.io';
const GOOGLE='https://places.googleapis.com/v1';
const INDIA_BBOX='68.1,6.7,97.4,35.8';
export const MIN_QUERY=3;
const qs=o=>Object.entries(o).filter(([,v])=>v!==undefined&&v!==null&&v!=='').map(([k,v])=>encodeURIComponent(k)+'='+encodeURIComponent(v)).join('&');
const NOMINATIM='https://nominatim.openstreetmap.org';
const METEO='https://geocoding-api.open-meteo.com/v1/search';
// Browsers refuse to let pages set User-Agent; native apps should identify themselves (Nominatim requires it).
const nativeHeaders=typeof document==='undefined'?{'User-Agent':'TruckHive/1.0 (transport marketplace app)'}:{};
const clean=v=>String(v??'').replace(/\s+/g,' ').trim();
export const pinString=(lat,lng)=>`${Number(lat).toFixed(6)}, ${Number(lng).toFixed(6)}`;
const uniq=a=>a.filter((x,i)=>x&&a.findIndex(y=>y.toLowerCase()===x.toLowerCase())===i);
function photonPlace(f){
 const p=f?.properties||{},c=f?.geometry?.coordinates;
 if(!Array.isArray(c)||!Number.isFinite(+c[0])||!Number.isFinite(+c[1]))return null;
 if(p.countrycode&&String(p.countrycode).toUpperCase()!=='IN')return null;
 const street=clean([p.housenumber,p.street].filter(Boolean).join(' '));
 const primary=clean(p.name)||street||clean(p.city||p.district||p.state);
 if(!primary)return null;
 const area=uniq([street&&street!==primary?street:'',p.locality,p.district,p.city&&p.city!==primary?p.city:'',p.county,p.state,p.postcode].map(clean));
 const secondary=area.filter(x=>x.toLowerCase()!==primary.toLowerCase()).join(', ');
 return {id:`${p.osm_type||'x'}${p.osm_id||''}:${c[1]},${c[0]}`,primary,secondary,label:secondary?`${primary}, ${secondary}`:primary,lat:+c[1],lng:+c[0],city:clean(p.city||p.locality||p.district||p.county),state:clean(p.state),postcode:clean(p.postcode),source:'photon'};
}
export function createPlaceSearch({fetchImpl=(...a)=>fetch(...a),googleKey='',country='in',limit=6}={}){
 const cache=new Map();let session=Math.random().toString(36).slice(2)+Date.now().toString(36);
 const remember=(k,v)=>{cache.set(k,v);if(cache.size>60)cache.delete(cache.keys().next().value);};
 // Failures keep a readable reason (HTTP status, Google's own message, or the network error) in `.detail`
 // so the screen can show what is actually wrong instead of a generic message.
 async function json(url,opt){
  let r;try{r=await fetchImpl(url,opt);}catch(e){if(e?.name==='AbortError')throw e;const x=Error('placeSearchFailed');x.detail='Network: '+(e?.message||'request failed');throw x;}
  if(!r.ok){let m='';try{const b=await r.json();m=b?.error?.message||b?.message||'';}catch{}const x=Error('placeSearchFailed');x.detail='HTTP '+r.status+(m?' · '+clean(m).slice(0,160):'');throw x;}
  return r.json();
 }
 async function searchPhoton(q,{signal,bias}){
  const near=bias&&Number.isFinite(bias.lat)&&Number.isFinite(bias.lng)?{lat:bias.lat,lon:bias.lng}:{};
  const data=await json(PHOTON+'/api/?'+qs({q,limit:limit+4,lang:'en',bbox:INDIA_BBOX,...near}),{signal,headers:nativeHeaders});
  const seen=new Set();
  return (data.features||[]).map(photonPlace).filter(Boolean).filter(x=>!seen.has(x.label.toLowerCase())&&seen.add(x.label.toLowerCase())).slice(0,limit);
 }
 async function searchGoogle(q,{signal,bias}){
  const data=await json(GOOGLE+'/places:autocomplete',{method:'POST',signal,headers:{'Content-Type':'application/json','X-Goog-Api-Key':googleKey},body:JSON.stringify({input:q,languageCode:'en',includedRegionCodes:[country],sessionToken:session,...(bias&&Number.isFinite(bias.lat)&&Number.isFinite(bias.lng)?{locationBias:{circle:{center:{latitude:bias.lat,longitude:bias.lng},radius:50000}}}:{})})});
  return (data.suggestions||[]).map(s=>s.placePrediction).filter(Boolean).slice(0,limit).map(p=>({id:p.placeId,primary:clean(p.structuredFormat?.mainText?.text||p.text?.text),secondary:clean(p.structuredFormat?.secondaryText?.text),label:clean(p.text?.text),lat:null,lng:null,city:'',state:'',postcode:'',source:'google'}));
 }
 // Fallback used only when Photon is unreachable.
 async function searchNominatim(q,{signal}){
  const data=await json(NOMINATIM+'/search?'+qs({q,format:'jsonv2',addressdetails:1,countrycodes:country,limit}),{signal,headers:{...nativeHeaders,'Accept-Language':'en'}});
  return (Array.isArray(data)?data:[]).map(d=>{const a=d.address||{},lat=+d.lat,lng=+d.lon;if(!Number.isFinite(lat)||!Number.isFinite(lng))return null;
   const label=clean(d.display_name),parts=label.split(',').map(clean),primary=clean(d.name)||parts[0];
   return {id:'nom'+d.place_id,primary,secondary:parts.filter(x=>x!==primary).join(', '),label,lat,lng,city:clean(a.city||a.town||a.village||a.suburb||a.county),state:clean(a.state),postcode:clean(a.postcode),source:'nominatim'};}).filter(Boolean);
 }
 // Third free source (town/city level): used if both OpenStreetMap services fail.
 async function searchMeteo(q,{signal}){
  const data=await json(METEO+'?'+qs({name:q,count:limit,language:'en',countryCode:country.toUpperCase()}),{signal});
  return (data.results||[]).map(d=>{if(!Number.isFinite(d.latitude)||!Number.isFinite(d.longitude))return null;
   const area=uniq([d.admin3,d.admin2,d.admin1].map(clean)).filter(x=>x.toLowerCase()!==clean(d.name).toLowerCase());
   return {id:'om'+d.id,primary:clean(d.name),secondary:area.join(', '),label:[clean(d.name),...area].join(', '),lat:d.latitude,lng:d.longitude,city:clean(d.name),state:clean(d.admin1),postcode:clean((d.postcodes||[])[0]),source:'open-meteo'};}).filter(Boolean);
 }
 return {
  provider:googleKey?'google':'osm',
  async search(query,{signal,bias}={}){
   const q=clean(query);if(q.length<MIN_QUERY)return [];
   const key=(googleKey?'g:':'p:')+q.toLowerCase();if(cache.has(key))return cache.get(key);
   let out;
   if(googleKey)out=await searchGoogle(q,{signal,bias});
   else{
    // Free sources in order; the first that answers with results wins. Only if all of them fail is an error thrown.
    let lastError=null;out=[];
    for(const source of [searchPhoton,searchNominatim,searchMeteo]){
     try{const r=await source(q,{signal,bias});lastError=null;if(r.length){out=r;break;}}
     catch(e){if(e?.name==='AbortError')throw e;lastError=e;}
    }
    if(lastError&&!out.length)throw lastError;
   }
   remember(key,out);return out;
  },
  // Google suggestions carry no coordinates until chosen; Photon ones already do.
  async resolve(place,{signal}={}){
   if(Number.isFinite(place.lat)&&Number.isFinite(place.lng))return place;
   if(place.source!=='google')throw Error('placeSearchFailed');
   const d=await json(`${GOOGLE}/places/${encodeURIComponent(place.id)}?sessionToken=${session}`,{signal,headers:{'X-Goog-Api-Key':googleKey,'X-Goog-FieldMask':'location,formattedAddress,addressComponents'}});
   session=Math.random().toString(36).slice(2)+Date.now().toString(36);
   const lat=d.location?.latitude,lng=d.location?.longitude;if(!Number.isFinite(lat)||!Number.isFinite(lng))throw Error('placeSearchFailed');
   const part=t=>clean((d.addressComponents||[]).find(c=>(c.types||[]).includes(t))?.longText);
   return {...place,lat,lng,label:clean(d.formattedAddress)||place.label,city:part('locality')||part('administrative_area_level_2'),state:part('administrative_area_level_1'),postcode:part('postal_code')};
  },
  async reverse(lat,lng,{signal}={}){
   if(googleKey)throw Error('placeSearchFailed');
   const data=await json(PHOTON+'/reverse?'+qs({lat,lon:lng,lang:'en'}),{signal,headers:nativeHeaders});const p=(data.features||[]).map(photonPlace).find(Boolean);
   return p?{...p,lat,lng}:{id:`gps:${lat},${lng}`,primary:pinString(lat,lng),secondary:'',label:pinString(lat,lng),lat,lng,source:'gps'};
  },
 };
}
