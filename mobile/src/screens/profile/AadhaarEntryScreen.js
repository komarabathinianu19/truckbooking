import React, { useEffect, useState } from 'react'; import { View, Text, TextInput, Pressable, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from 'react-native'; import { SafeAreaView } from 'react-native-safe-area-context'; import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors'; import { useLanguage } from '../../context/LanguageContext';
import PrimaryButton from '../../components/common/PrimaryButton'; import VerificationProgress from '../../components/profile/VerificationProgress';
import { sendAadhaarOtp, getDemoAadhaarNumber } from '../../services/verificationService'; import { getVerificationStatus } from '../../services/profileService';
import { formatAadhaar, sanitizeAadhaar, validateAadhaar } from '../../validation/aadhaarValidation';
export default function AadhaarEntryScreen({ navigation }){ const { t, err } = useLanguage();
 const [value,setValue]=useState(''); const [busy,setBusy]=useState(false); const [error,setError]=useState(''); const [ready,setReady]=useState(false);
 useEffect(()=>{ getVerificationStatus().then(r=>{ if(!r.success||r.data.status==='VERIFIED') return navigation.goBack(); if(!r.data.consentAccepted) return navigation.replace('AadhaarConsent'); setReady(true); }); },[navigation]);
 // onChangeText also covers paste: spaces/dashes are stripped and the value is capped at 12 digits.
 const onChange = txt => { setValue(formatAadhaar(sanitizeAadhaar(txt))); setError(''); };
 const send = async () => { if(busy) return; const v = validateAadhaar(value); if(!v.valid){ setError(err(v.code)); return; }
  setBusy(true); setError(''); const r = await sendAadhaarOtp({ aadhaarNumber:v.normalized }); setBusy(false); if(r.success) navigation.navigate('AadhaarOTP'); else setError(err(r.code,r.message)); };
 if(!ready) return <View style={{ flex:1, alignItems:'center', justifyContent:'center' }}><ActivityIndicator color={colors.teal}/></View>;
 return <SafeAreaView style={{ flex:1, backgroundColor:colors.bg }} edges={['bottom']}><KeyboardAvoidingView style={{ flex:1 }} behavior={Platform.OS==='ios'?'padding':undefined}><ScrollView contentContainerStyle={{ padding:20 }} keyboardShouldPersistTaps="handled">
  <VerificationProgress step={2}/>
  <View style={{ backgroundColor:'#fff', borderRadius:16, borderWidth:1, borderColor:colors.border, padding:18 }}>
   <View style={{ flexDirection:'row', alignItems:'center' }}><View style={{ backgroundColor:colors.navy, borderRadius:12, padding:10 }}><Ionicons name="finger-print" size={24} color={colors.gold}/></View><Text style={{ flex:1, marginLeft:12, fontSize:20, fontWeight:'800', color:colors.navy }}>{t('aadhaar.title')}</Text></View>
   <Text style={{ marginTop:18, fontWeight:'700', color:colors.navy }}>{t('aadhaar.enterNumber')}</Text><Text style={{ color:colors.muted, marginTop:8 }}>{t('aadhaar.numberLabel')}</Text>
   <TextInput value={value} onChangeText={onChange} editable={!busy} keyboardType="number-pad" maxLength={14} placeholder="XXXX XXXX XXXX" placeholderTextColor={colors.muted} accessibilityLabel={t('aadhaar.numberLabel')}
    style={{ marginTop:6, borderWidth:1.5, borderColor:error?colors.error:colors.border, borderRadius:12, paddingHorizontal:14, height:56, fontSize:22, fontWeight:'700', letterSpacing:2, color:colors.text, backgroundColor:'#fff' }}/>
   <Pressable disabled={busy} onPress={()=>{ setValue(getDemoAadhaarNumber()); setError(''); }} hitSlop={8} style={{ marginTop:12, alignSelf:'flex-start' }}><Text style={{ color:colors.blue, fontWeight:'700', textDecorationLine:'underline' }}>{t('aadhaar.useDemo')}</Text></Pressable>
   <Text style={{ marginTop:14, backgroundColor:'rgba(215,172,84,.18)', color:colors.navy, padding:10, borderRadius:10, overflow:'hidden' }}>{t('aadhaar.demoNotice')}</Text>
   {!!error&&<Text accessibilityRole="alert" style={{ color:colors.error, marginTop:12 }}>{error}</Text>}
   <View style={{ marginTop:18 }}><PrimaryButton title={busy?t('aadhaar.sending'):t('aadhaar.sendOtp')} onPress={send} disabled={sanitizeAadhaar(value).length!==12} loading={busy}/></View></View>
 </ScrollView></KeyboardAvoidingView></SafeAreaView>; }
