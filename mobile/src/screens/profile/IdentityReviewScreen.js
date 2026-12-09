import React, { useCallback, useEffect, useState } from 'react'; import { View, Text, ScrollView, Pressable, ActivityIndicator } from 'react-native'; import { SafeAreaView } from 'react-native-safe-area-context'; import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors'; import { useAuth } from '../../context/AuthContext'; import { useLanguage } from '../../context/LanguageContext';
import PrimaryButton from '../../components/common/PrimaryButton'; import VerificationProgress from '../../components/profile/VerificationProgress'; import IdentityDetailsCard from '../../components/profile/IdentityDetailsCard';
import { getActiveAadhaarChallenge, getIdentityDetails, confirmAutomaticVerification, cancelAadhaarVerification } from '../../services/verificationService';
const toProfile = nav => nav.reset({ index:1, routes:[{ name:'Home' },{ name:'Profile' }] });
export default function IdentityReviewScreen({ navigation }){ const { t, err } = useLanguage(); const { refreshUser, user } = useAuth();
 const [data,setData]=useState(null); const [busy,setBusy]=useState(false); const [error,setError]=useState(''); const [rejected,setRejected]=useState(false);
 // Identity is fetched automatically; the user can only confirm or reject it, never edit it.
 const load = useCallback(async () => { setError(''); const a = await getActiveAadhaarChallenge(); if(!a.success||a.data.status!=='OTP_VERIFIED'){ navigation.replace('AadhaarEntry'); return; }
  const r = await getIdentityDetails(a.data.challengeId); if(r.success) setData(r.data); else setError(err(r.code,r.message)); },[navigation,err]);
 useEffect(()=>{ load(); },[load]);
 const confirm = async () => { if(busy) return; setBusy(true); setError(''); const r = await confirmAutomaticVerification({ challengeId:data.challengeId });
  if(r.success){ await refreshUser(); navigation.replace('VerificationSuccess'); return; } setBusy(false); setError(err(r.code,r.message)); };
 const incorrect = async () => { if(busy) return; setBusy(true); await cancelAadhaarVerification(data.challengeId,'DETAILS_INCORRECT'); await refreshUser(); setBusy(false); setRejected(true); };
 const Wrap = ({ children }) => <SafeAreaView style={{ flex:1, backgroundColor:colors.bg }} edges={['bottom']}><ScrollView contentContainerStyle={{ padding:20 }}>{children}</ScrollView></SafeAreaView>;
 if(rejected) return <Wrap><View style={{ backgroundColor:'#fff', borderRadius:16, borderWidth:1, borderColor:colors.border, padding:20 }}><Ionicons name="alert-circle" size={34} color={colors.gold}/>
   <Text style={{ fontSize:20, fontWeight:'800', color:colors.navy, marginTop:10 }}>{t('aadhaar.incorrectTitle')}</Text><Text style={{ color:colors.muted, marginTop:8 }}>{t('aadhaar.incorrectBody')}</Text>
   <View style={{ marginTop:18 }}><PrimaryButton title={t('aadhaar.restart')} onPress={()=>navigation.replace('AadhaarEntry')}/></View>
   <PrimaryButton onPress={()=>toProfile(navigation)} tone="secondary" title={t('aadhaar.backToProfile')} style={{marginTop:12}}/></View></Wrap>;
 if(!data&&!error) return <View style={{ flex:1, alignItems:'center', justifyContent:'center' }}><ActivityIndicator color={colors.teal}/><Text style={{ color:colors.muted, marginTop:10 }}>{t('aadhaar.retrieving')}</Text></View>;
 if(!data) return <Wrap><Text accessibilityRole="alert" style={{ color:colors.error, textAlign:'center', marginVertical:16 }}>{error}</Text><PrimaryButton title={t('common.retry')} onPress={load}/>
   <PrimaryButton onPress={()=>toProfile(navigation)} tone="secondary" title={t('aadhaar.backToProfile')} style={{marginTop:12}}/></Wrap>;
 return <Wrap><VerificationProgress step={4}/><Text style={{ fontSize:20, fontWeight:'800', color:colors.navy }}>{t('aadhaar.reviewDetails')}</Text><Text style={{ color:colors.muted, marginTop:4, marginBottom:14 }}>{t('aadhaar.reviewIntro')}</Text>
  <IdentityDetailsCard identity={data.identity}/>
  {!!error&&<Text accessibilityRole="alert" style={{ color:colors.error, marginTop:12 }}>{error}</Text>}
  <View style={{ marginTop:18 }}><PrimaryButton title={busy?t('aadhaar.confirming'):t('aadhaar.confirmComplete')} onPress={confirm} loading={busy}/></View>
  <PrimaryButton disabled={busy} onPress={incorrect} tone="secondary" title={t('aadhaar.detailsIncorrect')} style={{marginTop:12}}/></Wrap>; }

