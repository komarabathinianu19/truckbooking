import React, { useEffect, useState } from 'react'; import { View, Text, Pressable, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from 'react-native'; import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../theme/colors'; import { useLanguage } from '../../context/LanguageContext';
import OtpInput from '../../components/auth/OtpInput'; import PrimaryButton from '../../components/common/PrimaryButton'; import VerificationProgress from '../../components/profile/VerificationProgress';
import { getActiveAadhaarChallenge, verifyAadhaarOtp, resendAadhaarOtp, cancelAadhaarVerification, getDemoAadhaarOtpHint } from '../../services/verificationService';
export default function AadhaarOTPScreen({ navigation }){ const { t, err } = useLanguage();
 const [ch,setCh]=useState(null); const [otp,setOtp]=useState(''); const [busy,setBusy]=useState(false); const [error,setError]=useState(''); const [info,setInfo]=useState(''); const [left,setLeft]=useState(0);
 useEffect(()=>{ getActiveAadhaarChallenge().then(r=>{ if(!r.success) navigation.replace('AadhaarEntry'); else if(r.data.status==='OTP_VERIFIED') navigation.replace('IdentityReview'); else setCh(r.data); }); },[navigation]);
 useEffect(()=>{ if(!ch) return; const tick=()=>setLeft(Math.max(0,Math.ceil((ch.resendAfterAt-Date.now())/1000))); tick(); const id=setInterval(tick,500); return ()=>clearInterval(id); },[ch]);
 if(!ch) return <View style={{ flex:1, alignItems:'center', justifyContent:'center' }}><ActivityIndicator color={colors.teal}/></View>;
 const submit = async () => { if(busy||otp.length!==6) return; setError(''); setInfo(''); setBusy(true); const r = await verifyAadhaarOtp(ch.challengeId, otp); setBusy(false);
  if(r.success){ navigation.replace('IdentityReview'); return; }
  setError(err(r.code,r.message)+(r.code==='INVALID_OTP'&&r.attemptsLeft!=null?' '+t('aadhaar.attemptsLeft',{ count:r.attemptsLeft }):'')); setOtp(''); };
 const resend = async () => { if(busy||left>0) return; setError(''); setBusy(true); const r = await resendAadhaarOtp(ch.challengeId); setBusy(false);
  if(r.success){ const a = await getActiveAadhaarChallenge(); if(a.success) setCh(a.data); setOtp(''); setInfo(t('aadhaar.resent')); } else setError(err(r.code,r.message)); };
 const change = async () => { await cancelAadhaarVerification(ch.challengeId,'CHANGE_AADHAAR'); navigation.replace('AadhaarEntry'); };
 return <SafeAreaView style={{ flex:1, backgroundColor:colors.bg }} edges={['bottom']}><KeyboardAvoidingView style={{ flex:1 }} behavior={Platform.OS==='ios'?'padding':undefined}><ScrollView contentContainerStyle={{ padding:20 }} keyboardShouldPersistTaps="handled">
  <VerificationProgress step={3}/>
  <Text style={{ fontSize:26, fontWeight:'800', color:colors.navy }}>{t('aadhaar.otpTitle')}</Text>
  <Text style={{ color:colors.muted, marginTop:10 }}>{t('aadhaar.otpSentTo',{ mobile:'+91 '+ch.maskedMobile })}</Text>
  <View style={{ marginTop:24 }}><OtpInput value={otp} onChange={v=>{ setOtp(v); setError(''); }} disabled={busy}/></View>
  <Text style={{ marginTop:14, backgroundColor:'rgba(215,172,84,.18)', color:colors.navy, padding:10, borderRadius:10, overflow:'hidden' }}>{t('aadhaar.demoOtpHint',{ otp:getDemoAadhaarOtpHint() })}</Text>
  {!!error&&<Text accessibilityRole="alert" style={{ color:colors.error, marginTop:12 }}>{error}</Text>}{!!info&&<Text style={{ color:colors.success, marginTop:12 }}>{info}</Text>}
  <View style={{ marginTop:22 }}><PrimaryButton title={busy?t('aadhaar.verifying'):t('aadhaar.verifyOtp')} onPress={submit} disabled={otp.length!==6} loading={busy}/></View>
  <View style={{ flexDirection:'row', flexWrap:'wrap', justifyContent:'space-between', marginTop:22 }}>
   {left>0?<Text style={{ color:colors.muted, marginRight:12 }}>{t('aadhaar.resendCountdown',{ seconds:left })}</Text>:<Pressable onPress={resend} hitSlop={10}><Text style={{ color:colors.blue, fontWeight:'700' }}>{t('aadhaar.resendOtp')}</Text></Pressable>}
   <Pressable onPress={change} hitSlop={10}><Text style={{ color:colors.muted, textDecorationLine:'underline', fontWeight:'600' }}>{t('aadhaar.changeAadhaar')}</Text></Pressable></View>
 </ScrollView></KeyboardAvoidingView></SafeAreaView>; }
