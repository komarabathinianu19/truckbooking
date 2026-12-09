import React, { useEffect, useState, useCallback } from 'react'; import { View, Text, ScrollView, Pressable, Alert } from 'react-native'; import { SafeAreaView } from 'react-native-safe-area-context'; import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors'; import { useAuth } from '../../context/AuthContext'; import { useLanguage } from '../../context/LanguageContext'; import PrimaryButton from '../../components/common/PrimaryButton';
import { getManualVerificationDraft, clearManualVerificationDraft } from '../../services/verificationService';
const Card = ({ icon, title, desc, onPress, badge }) => <Pressable accessibilityRole="button" onPress={onPress} style={{ flexDirection:'row', backgroundColor:'#fff', borderRadius:16, borderWidth:1, borderColor:colors.border, padding:16, marginBottom:12 }}>
  <View style={{ backgroundColor:colors.navy, borderRadius:12, padding:10, alignSelf:'flex-start' }}><Ionicons name={icon} size={24} color={colors.gold}/></View>
  <View style={{ flex:1, marginLeft:12 }}><Text style={{ fontWeight:'800', color:colors.navy }}>{title}</Text><Text style={{ color:colors.muted, marginTop:4 }}>{desc}</Text>
    {!!badge&&<Text style={{ alignSelf:'flex-start', marginTop:8, fontSize:12, fontWeight:'700', color:colors.navy, backgroundColor:'rgba(215,172,84,.25)', borderRadius:10, paddingHorizontal:8, paddingVertical:2, overflow:'hidden' }}>{badge}</Text>}</View></Pressable>;
export default function VerificationMethodScreen({ navigation }){ const { t } = useLanguage(); const { user, refreshUser } = useAuth(); const [draft,setDraft] = useState(null);
 const load = useCallback(()=>{ if(['VERIFIED','PENDING_REVIEW'].includes(user.profileVerificationStatus)){ navigation.navigate('Profile'); return; } getManualVerificationDraft().then(r=>{ if(r.success) setDraft(r.data.draft); }); },[user,navigation]);
 useEffect(()=>{ load(); return navigation.addListener('focus',load); },[navigation,load]);
 const discard = () => Alert.alert(t('verificationMethods.discard'), t('verificationMethods.discardConfirm'), [{ text:t('common.cancel'), style:'cancel' },{ text:t('verificationMethods.discard'), style:'destructive', onPress:async()=>{ await clearManualVerificationDraft(); await refreshUser(); setDraft(null); } }]);
 return <SafeAreaView style={{ flex:1, backgroundColor:colors.bg }} edges={['bottom']}><ScrollView contentContainerStyle={{ padding:20 }}>
  <Text style={{ fontSize:20, fontWeight:'800', color:colors.navy }}>{t('verificationMethods.title')}</Text><Text style={{ color:colors.muted, marginTop:4, marginBottom:16 }}>{t('verificationMethods.subtitle')}</Text>
  {!!draft&&<View style={{ padding:14, borderRadius:14, borderWidth:1, borderColor:'rgba(215,172,84,.7)', backgroundColor:'rgba(215,172,84,.15)', marginBottom:14 }}>
    <Text style={{ fontWeight:'800', color:colors.navy }}>{t('verificationMethods.resumeTitle')}</Text><Text style={{ color:colors.muted, marginTop:4 }}>{t('verificationMethods.resumeDesc')}</Text>
    <View style={{ marginTop:12 }}><PrimaryButton title={t('verificationMethods.resume')} onPress={()=>navigation.navigate((draft.manualMode==='SELFIE_VIDEO_ONLY'?'ManualContinue':'ManualConsent'))}/></View>
    <PrimaryButton onPress={discard} tone="dangerOutline" title={t('verificationMethods.discard')} style={{marginTop:12}}/></View>}
  <Card icon="finger-print" title={t('verificationMethods.automaticTitle')} desc={t('verificationMethods.automaticDesc')} onPress={()=>navigation.navigate('AadhaarConsent')}/>
  <Card icon="document-text" badge={t('verificationMethods.demoBadge')} title={t('selfieOnly.title')} desc={t('selfieOnly.intro')} onPress={()=>navigation.navigate('ManualConsent')}/>
 </ScrollView></SafeAreaView>; }
