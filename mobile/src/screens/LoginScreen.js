import React, { useState } from 'react'; import { View, Text, TextInput, KeyboardAvoidingView, Platform, ScrollView, Pressable } from 'react-native'; import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors'; import { useLanguage } from '../context/LanguageContext'; import { sendOtp } from '../services/authService';
import { useAuth } from '../context/AuthContext';
import PrimaryButton from '../components/common/PrimaryButton'; import Logo from '../components/common/Logo'; import LanguageChips from '../components/common/LanguageChips';
export default function LoginScreen({ navigation }){ const { t, err } = useLanguage(); const { reportStorageError } = useAuth(); const [mobile,setMobile]=useState(''); const [busy,setBusy]=useState(false); const [error,setError]=useState(''); const [accepted,setAccepted]=useState(false);
 const submit = async () => { if(busy) return; if(!accepted){setError(t('termsRequired')); return;} setError(''); setBusy(true); const r = await sendOtp(mobile); setBusy(false); if(r.success) navigation.navigate('OTP'); else if(r.code==='storage.recoveryRequired') reportStorageError(); else setError(err(r.code,r.message)); };
 return <SafeAreaView style={{ flex:1, backgroundColor:colors.bg }}><KeyboardAvoidingView style={{ flex:1 }} behavior={Platform.OS==='ios'?'padding':undefined}>
  <ScrollView contentContainerStyle={{ padding:24, flexGrow:1 }} keyboardShouldPersistTaps="handled">
   <Logo/><View style={{ marginTop:16 }}><LanguageChips/></View>
   <Text style={{ fontSize:28, fontWeight:'800', color:colors.navy, marginTop:36 }}>{t('welcome')}</Text>
   <Text style={{ color:colors.blue, fontWeight:'600', marginTop:4 }}>{t('tagline')}</Text><Text style={{ color:colors.muted, marginTop:10 }}>{t('enterMobile')}</Text>
   <Text style={{ fontWeight:'600', color:colors.text, marginTop:28, marginBottom:8 }}>{t('mobileLabel')}</Text>
   <View style={{ flexDirection:'row', borderWidth:1.5, borderColor:error?colors.error:colors.border, borderRadius:14, backgroundColor:'#fff', overflow:'hidden' }}>
    <View style={{ paddingHorizontal:16, justifyContent:'center', backgroundColor:colors.bg }}><Text style={{ fontWeight:'700', color:colors.text }}>+91</Text></View>
    <TextInput value={mobile} onChangeText={v=>setMobile(v.replace(/[^0-9]/g,'').slice(0,10))} keyboardType="number-pad" maxLength={10} placeholder="9876543210" accessibilityLabel={t('mobileLabel')} style={{ flex:1, padding:14, fontSize:17 }}/></View>
   <Pressable accessibilityRole="checkbox" accessibilityLabel={t('terms')} accessibilityState={{ checked:accepted, disabled:busy }} disabled={busy} onPress={()=>{setAccepted(value=>!value);setError('');}} style={{ flexDirection:'row', alignItems:'flex-start', marginTop:18, paddingVertical:8 }}>
    <Ionicons name={accepted?'checkbox':'square-outline'} size={25} color={accepted?colors.navy:colors.muted}/>
    <Text style={{ flex:1, marginLeft:10, color:colors.muted, fontSize:13, lineHeight:19 }}>{t('terms')}</Text>
   </Pressable>
   {!!error&&<Text accessibilityRole="alert" style={{ color:colors.error, marginTop:8 }}>{error}</Text>}
   <View style={{ marginTop:24 }}><PrimaryButton title={busy?t('sending'):t('sendOtp')} onPress={submit} disabled={!accepted} loading={busy}/></View>
  </ScrollView></KeyboardAvoidingView></SafeAreaView>; }
