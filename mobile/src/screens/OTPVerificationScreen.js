import React, { useEffect, useState } from 'react'; import { View, Text, Pressable, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from 'react-native'; import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../theme/colors'; import { useAuth } from '../context/AuthContext'; import { useLanguage } from '../context/LanguageContext';
import { getActiveChallenge, verifyOtp, resendOtp, cancelChallenge, getDemoHint } from '../services/authService';
import OtpInput from '../components/auth/OtpInput'; import PrimaryButton from '../components/common/PrimaryButton';
const fmt = s => String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
export default function OTPVerificationScreen({ navigation }){ const { t, err } = useLanguage(); const { login, reportStorageError } = useAuth();
 const [ch,setCh]=useState(null); const [otp,setOtp]=useState(''); const [busy,setBusy]=useState(false); const [error,setError]=useState(''); const [info,setInfo]=useState(''); const [left,setLeft]=useState(0);
 useEffect(()=>{ getActiveChallenge().then(r=>{ if(r.success) setCh(r.data); else if(r.code==='storage.recoveryRequired') reportStorageError(); else navigation.replace('Login'); }); },[navigation,reportStorageError]);
 useEffect(()=>{ if(!ch) return; const tick=()=>setLeft(Math.max(0,Math.ceil((ch.resendAfterAt-Date.now())/1000))); tick(); const id=setInterval(tick,500); return ()=>clearInterval(id); },[ch]);
 if(!ch) return <View style={{ flex:1, alignItems:'center', justifyContent:'center' }}><ActivityIndicator color={colors.teal}/></View>;
 const submit = async () => { if(busy) return; setError(''); setInfo(''); setBusy(true); const r = await verifyOtp(ch.challengeId, otp); setBusy(false);
  if(r.success) login(r.data); // auth state flips -> RootNavigation swaps to the main stack (auth stack is discarded)
  else if(r.code==='storage.recoveryRequired') reportStorageError(); else { setError(err(r.code,r.message)); setOtp(''); } };
 const resend = async () => { if(busy||left>0) return; setError(''); setBusy(true); const r = await resendOtp(ch.challengeId); setBusy(false);
  if(r.success){ const a = await getActiveChallenge(); if(a.success) setCh(a.data); setOtp(''); setInfo(t('resent')); } else if(r.code==='storage.recoveryRequired') reportStorageError(); else setError(err(r.code,r.message)); };
 const change = async () => { await cancelChallenge(); setOtp(''); setError(''); navigation.replace('Login'); };
 return <SafeAreaView style={{ flex:1, backgroundColor:colors.bg }}><KeyboardAvoidingView style={{ flex:1 }} behavior={Platform.OS==='ios'?'padding':undefined}><ScrollView contentContainerStyle={{ padding:24 }} keyboardShouldPersistTaps="handled">
  <Text style={{ fontSize:28, fontWeight:'800', color:colors.navy, marginTop:24 }}>{t('otpTitle')}</Text>
  <Text style={{ color:colors.muted, marginTop:10 }}>{t('otpSub')} <Text style={{ color:colors.text, fontWeight:'700' }}>{ch.maskedMobile}</Text></Text>
  <View style={{ marginTop:28 }}><OtpInput value={otp} onChange={v=>{ setOtp(v); setError(''); }} disabled={busy}/></View>
  {!!getDemoHint()&&<Text style={{ marginTop:14, backgroundColor:'rgba(215,172,84,.18)', color:colors.navy, padding:10, borderRadius:10, overflow:'hidden' }}>{t('demoOtp')}: {getDemoHint()}</Text>}
  {!!error&&<Text accessibilityRole="alert" style={{ color:colors.error, marginTop:12 }}>{error}</Text>}{!!info&&<Text style={{ color:colors.success, marginTop:12 }}>{info}</Text>}
  <View style={{ marginTop:24 }}><PrimaryButton title={busy?t('verifying'):t('verify')} onPress={submit} disabled={otp.length!==6} loading={busy}/></View>
  <View style={{ flexDirection:'row', justifyContent:'space-between', marginTop:22 }}>
   {left>0?<Text style={{ color:colors.muted }}>{t('resendIn')} {fmt(left)}</Text>:<Pressable onPress={resend} hitSlop={10}><Text style={{ color:colors.blue, fontWeight:'700' }}>{t('resend')}</Text></Pressable>}
   <Pressable onPress={change} hitSlop={10}><Text style={{ color:colors.muted, textDecorationLine:'underline', fontWeight:'600' }}>{t('changeNumber')}</Text></Pressable></View>
 </ScrollView></KeyboardAvoidingView></SafeAreaView>; }
