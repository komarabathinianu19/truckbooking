import React,{useEffect,useRef,useState} from 'react';
import {View,Text,TextInput,Pressable,ActivityIndicator,StyleSheet} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {colors} from '../../theme/colors';
import {placeSearch} from '../../services/placeSearchService.js';
import {MIN_QUERY,pinString} from '../../services/placeSearch.core.js';
import {parsePin} from '../../mock/utils/mapLocations.js';
// Search-as-you-type place picker. A location only counts as chosen when the user taps a
// suggestion (that sets `pin`); typing again clears the pin until another is chosen.
export function MapLocation({title,address,pin,onAddress,onSelect,L,readOnly=false,bias}){
 const req=useRef(0);
 const [items,setItems]=useState([]),[detail,setDetail]=useState(''),[open,setOpen]=useState(false),[state,setState]=useState('idle');
 const chosen=!!parsePin(pin);
 useEffect(()=>{
  if(readOnly||chosen||!open)return;
  const q=String(address||'').trim();
  if(q.length<MIN_QUERY){setItems([]);setState('idle');return;}
  const n=++req.current,ctl=new AbortController();setState('loading');
  const t=setTimeout(async()=>{try{const r=await placeSearch.search(q,{signal:ctl.signal,bias});if(n!==req.current)return;setItems(r);setState(r.length?'ready':'empty');}catch(e){if(n===req.current&&e?.name!=='AbortError'){setDetail(e?.detail||e?.message||'');setState('error');}}},350);
  return()=>{clearTimeout(t);ctl.abort();};
 },[address,open,chosen,readOnly]);
 const pick=async p=>{setState('loading');try{const r=await placeSearch.resolve(p);onSelect({address:r.label,pin:pinString(r.lat,r.lng),city:r.city||'',state:r.state||'',postcode:r.postcode||''});setOpen(false);setItems([]);setState('idle');}catch(e){setDetail(e?.detail||e?.message||'');setState('error');}};
 const showList=open&&!readOnly&&!chosen&&(items.length>0||['loading','empty','error'].includes(state));
 return <View style={{gap:6}}>
  <Text style={s.label}>{title}</Text>
  <View>
   <Ionicons name={chosen?'checkmark-circle':'location-outline'} size={20} color={chosen?colors.teal:colors.muted} style={{position:'absolute',left:12,top:14,zIndex:1}}/>
   <TextInput accessibilityLabel={title} style={[s.input,readOnly&&{backgroundColor:'#EEF2F7'}]} value={address||''} editable={!readOnly} placeholder={L('searchPlace')} placeholderTextColor={colors.muted} autoCorrect={false} onFocus={()=>setOpen(true)} onChangeText={v=>{onAddress(v);setOpen(true);}}/>
   {!readOnly&&!!address&&<Pressable accessibilityRole="button" accessibilityLabel={L('clear')} onPress={()=>{onAddress('');setItems([]);setOpen(false);}} style={{position:'absolute',right:8,top:10,padding:6}}><Ionicons name="close" size={18} color={colors.muted}/></Pressable>}
  </View>
  {showList&&<View style={s.list}>
   {items.map(p=><Pressable key={p.id} accessibilityRole="button" onPress={()=>pick(p)} style={s.row}><Ionicons name="location" size={18} color={colors.teal}/><View style={{flex:1}}><Text numberOfLines={1} style={{fontWeight:'700',color:colors.navy}}>{p.primary}</Text>{!!p.secondary&&<Text numberOfLines={1} style={{fontSize:12,color:colors.muted}}>{p.secondary}</Text>}</View></Pressable>)}
   {state==='loading'&&<View style={[s.row,{alignItems:'center'}]}><ActivityIndicator color={colors.teal}/><Text style={{color:colors.muted}}>{L('searching')}</Text></View>}
   {state==='empty'&&<Text style={{padding:12,color:colors.muted}}>{L('noPlaces')}</Text>}
   {state==='error'&&<View style={{padding:12,gap:4}}><Text style={{color:colors.muted}}>{L('placeSearchFailed')}</Text>{!!detail&&<Text selectable style={{fontSize:12,color:colors.muted}}>{detail}</Text>}</View>}
   {placeSearch.provider==='google'&&items.length>0&&<Text style={{padding:8,fontSize:11,color:colors.muted,textAlign:'right'}}>Powered by Google</Text>}
  </View>}
  {chosen?<Text style={{fontSize:12,fontWeight:'700',color:colors.teal}}>{L('locationConfirmed')}</Text>:!readOnly&&!!String(address||'').trim()&&!open&&<Text style={{fontSize:12,color:colors.muted}}>{L('pickFromList')}</Text>}
 </View>;
}
const s=StyleSheet.create({label:{fontSize:14,fontWeight:'700',color:colors.navy},input:{padding:13,paddingLeft:40,paddingRight:40,borderRadius:10,borderWidth:1,borderColor:colors.border,color:colors.navy,backgroundColor:'white'},list:{borderWidth:1,borderColor:colors.border,borderRadius:12,backgroundColor:'white',overflow:'hidden'},row:{flexDirection:'row',gap:10,padding:12,borderBottomWidth:StyleSheet.hairlineWidth,borderBottomColor:colors.border}});
