import React, { useRef } from 'react'; import { View, TextInput } from 'react-native'; import { colors } from '../../theme/colors';
export default function OtpInput({ length=6, value, onChange, disabled }){
  const refs = useRef([]); const focus = i => refs.current[Math.max(0,Math.min(i,length-1))]?.focus();
  const onText = (i,txt) => { const d = txt.replace(/\D/g,''); if(!d){ onChange(value.slice(0,i)+value.slice(i+1)); return; }
    const v = (value.slice(0,i)+d).slice(0,length); onChange(v); focus(v.length); };
  const onKey = (i,e) => { if(e.nativeEvent.key==='Backspace' && !value[i] && i>0){ onChange(value.slice(0,i-1)); focus(i-1); } };
  return <View style={{ flexDirection:'row', justifyContent:'space-between' }}>{Array.from({length},(_,i)=>
    <TextInput key={i} ref={el=>refs.current[i]=el} value={value[i]||''} editable={!disabled} keyboardType="number-pad" textContentType="oneTimeCode" accessibilityLabel={'OTP digit '+(i+1)}
      maxLength={i===0?length:6} onChangeText={t=>onText(i,t)} onKeyPress={e=>onKey(i,e)} selectTextOnFocus
      style={{ width:'14.5%', height:56, borderRadius:12, borderWidth:1.5, borderColor:value[i]?colors.teal:colors.border, backgroundColor:'#fff', textAlign:'center', fontSize:22, fontWeight:'700', color:colors.text }}/>)}</View>; }
