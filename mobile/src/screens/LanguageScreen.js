import React from 'react';
import {View,Text,Pressable,ScrollView,StyleSheet} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {MaterialCommunityIcons} from '@expo/vector-icons';
import {colors} from '../theme/colors';
import {useLanguage, LANGUAGES} from '../context/LanguageContext';
import PrimaryButton from '../components/common/PrimaryButton';
import Logo from '../components/common/Logo';
export default function LanguageScreen({navigation,onContinue}) {
  const {lang,setLanguage,t}=useLanguage();
  const go=()=>{setLanguage(lang);if(onContinue)onContinue();else navigation.replace('Login');};
  return <SafeAreaView style={s.root}>
    <ScrollView contentContainerStyle={s.content}>
      <Logo/>
      <View style={s.heading}>
        <View style={s.globe}><MaterialCommunityIcons name="web" size={31} color={colors.navy}/></View>
        <Text style={s.title}>{t('langTitle')}</Text>
        <Text style={s.subtitle}>{t('langSub')}</Text>
      </View>
      <View style={s.options}>{LANGUAGES.map(l=><Pressable key={l.code} accessibilityRole="radio" accessibilityState={{checked:lang===l.code}} onPress={()=>setLanguage(l.code)} style={[s.option,lang===l.code&&s.selected]}><Text style={s.label}>{l.label}</Text>{lang===l.code&&<View style={s.check}><MaterialCommunityIcons name="check" size={19} color={colors.navy}/></View>}</Pressable>)}</View>
      <View style={s.footer}><PrimaryButton title={t('continue')} onPress={go}/></View>
    </ScrollView>
  </SafeAreaView>;
}
const s=StyleSheet.create({root:{flex:1,backgroundColor:'#fff'},content:{flexGrow:1,padding:24},heading:{marginTop:36},globe:{width:56,height:56,borderRadius:17,backgroundColor:'#fff2c5',alignItems:'center',justifyContent:'center',marginBottom:16},title:{fontSize:29,fontWeight:'800',color:colors.navy},subtitle:{color:colors.muted,fontSize:15,marginTop:6},options:{marginTop:28,gap:12},option:{minHeight:66,padding:16,borderRadius:16,borderWidth:2,borderColor:colors.border,backgroundColor:'#fff',flexDirection:'row',alignItems:'center',justifyContent:'space-between'},selected:{borderColor:'#efb600',backgroundColor:'#fff9e6'},label:{fontSize:18,fontWeight:'700',color:colors.navy},check:{width:29,height:29,borderRadius:15,backgroundColor:'#ffc51e',alignItems:'center',justifyContent:'center'},footer:{marginTop:'auto',paddingTop:30,paddingBottom:8}});
