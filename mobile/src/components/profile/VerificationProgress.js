import React from 'react'; import { View, Text } from 'react-native'; import { Ionicons } from '@expo/vector-icons'; import { colors } from '../../theme/colors'; import { useLanguage } from '../../context/LanguageContext';
const STEPS = ['aadhaar.stepConsent','aadhaar.stepNumber','aadhaar.stepOtp','aadhaar.stepReview'];
export default function VerificationProgress({ step }){ const { t } = useLanguage(); // step: 1..4
  return <View accessibilityLabel={t('aadhaar.stepProgress',{ current:step, total:STEPS.length })} style={{ flexDirection:'row', marginBottom:22 }}>{STEPS.map((k,i)=>{ const n=i+1, done=n<step, cur=n===step;
    return <View key={k} style={{ flex:1, alignItems:'center' }}>
      <View style={{ flexDirection:'row', alignItems:'center', width:'100%' }}>
        <View style={{ flex:1, height:2, backgroundColor:i===0?'transparent':(done||cur?colors.teal:colors.border) }}/>
        <View style={{ width:30, height:30, borderRadius:15, alignItems:'center', justifyContent:'center', backgroundColor:done?colors.teal:cur?colors.navy:colors.border }}>
          {done?<Ionicons name="checkmark" size={16} color="#fff"/>:<Text style={{ color:cur?'#fff':colors.muted, fontWeight:'800', fontSize:13 }}>{n}</Text>}</View>
        <View style={{ flex:1, height:2, backgroundColor:i===STEPS.length-1?'transparent':(done?colors.teal:colors.border) }}/></View>
      <Text style={{ marginTop:5, fontSize:11, textAlign:'center', color:cur?colors.navy:colors.muted, fontWeight:cur?'700':'400' }}>{t(k)}</Text></View>; })}</View>; }
