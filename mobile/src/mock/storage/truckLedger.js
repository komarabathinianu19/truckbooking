import AsyncStorage from '@react-native-async-storage/async-storage';
const KEY='truckhive_mobile_trucks_v1';
export async function readLedger(){const raw=await AsyncStorage.getItem(KEY);if(raw===null||raw===undefined)return {trucks:[],listings:[],requests:[]};let x;try{x=JSON.parse(raw);}catch{throw Error('storageError');}
 // Damaged data is kept as it is and never replaced with an empty ledger.
 const sound=rows=>Array.isArray(rows)&&rows.every(r=>r&&typeof r.id==='string'&&r.id)&&new Set(rows.map(r=>r.id)).size===rows.length;
 if(!x||!['trucks','listings','requests'].every(k=>sound(x[k])))throw Error('storageError');return x;}
export async function writeLedger(x){await readLedger();await AsyncStorage.setItem(KEY,JSON.stringify(x));}
