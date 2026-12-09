// Coordinates are stored as the string "lat, lng". They come from the in-app place search,
// never from the user typing them and never from Google Maps URLs.
const text=v=>String(v??'').trim();
export function parsePin(value){
 const raw=text(value);if(!raw)return null;
 const m=raw.match(/^([+-]?\d+(?:\.\d+)?)\s*,\s*([+-]?\d+(?:\.\d+)?)$/);
 if(!m)return null;const lat=Number(m[1]),lng=Number(m[2]);
 return Math.abs(lat)<=90&&Math.abs(lng)<=180?{lat,lng}:null;
}
export function normalizePin(value){if(!text(value))return '';const p=parsePin(value);if(!p)throw Error('invalidMapPin');return `${p.lat}, ${p.lng}`;}
