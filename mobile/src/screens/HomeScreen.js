import React,{useEffect} from 'react';
import {View,Text,ScrollView,Pressable,Image,StyleSheet,useWindowDimensions} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Ionicons,MaterialCommunityIcons} from '@expo/vector-icons';
import {useAuth} from '../context/AuthContext';
import {useLanguage} from '../context/LanguageContext';

const navy='#0b2347',gold='#ffbd16',bg='#fff';
const hero=require('../../assets/images/hive-hero-mobile.jpg');
const availableImage=require('../../assets/images/hive-availability.jpg');
const bookingImage=require('../../assets/images/hive-booking.jpg');
function Brand({tagline}){return <View style={s.brand}><View style={s.brandIcon}><MaterialCommunityIcons name="truck-outline" size={27} color={navy}/></View><View style={{flexShrink:1}}><Text style={s.brandText}>Truck<Text style={{color:'#e9a100'}}>Hive</Text></Text><Text style={s.brandSub}>{tagline}</Text></View></View>;}
function Card({booking=false,title,desc,onPress,compact}){
 return <Pressable accessibilityRole="button" accessibilityLabel={title} onPress={onPress} style={({pressed})=>[s.card,booking?s.cardLight:s.cardBlue,pressed&&{opacity:.86}]}>
  <View style={s.cardImageWrap}><Image source={booking?bookingImage:availableImage} style={s.cardImage} resizeMode="cover"/></View>
  <View style={[s.cardCopy,compact&&{paddingLeft:10}]}><View style={[s.cardIcon,compact&&{width:34,height:38}]}>{booking?<Ionicons name="cube-outline" size={compact?23:30} color={gold}/>:<Ionicons name="calendar-outline" size={compact?23:30} color={gold}/>}</View><View style={s.cardTitleWrap}><View style={s.numberRow}><Text style={[s.number,booking&&{color:navy}]}>{booking?'02':'01'}</Text><View style={s.miniLine}/></View><Text style={[s.cardTitle,compact&&{fontSize:15,lineHeight:20},booking&&{color:navy}]}>{title}</Text><Text style={[s.cardDesc,booking&&{color:'#475569'}]}>{desc}</Text></View></View>
  <View style={s.cardArrow}><Ionicons name="chevron-forward" size={19} color={navy}/></View>
 </Pressable>;
}
export default function HomeScreen({navigation}){
 const {refreshUser}=useAuth();const {t}=useLanguage();const {width,height}=useWindowDimensions();const h=k=>t('hiveHome.'+k);
 useEffect(()=>{refreshUser();return navigation.addListener('focus',refreshUser);},[navigation,refreshUser]);
 const profile=()=>navigation.navigate('Profile');
 return <SafeAreaView style={s.safe}><ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scroll}>
  <View style={s.header}><Brand tagline={h('tagline')}/><Pressable accessibilityRole="button" accessibilityLabel={t('profile.navLabel')} onPress={profile} style={s.headerProfile}><Ionicons name="person-circle-outline" size={34} color={navy}/></Pressable></View>
  <View style={s.hero}><View style={s.heroCopy}><Text style={[s.heroTitle,width<360&&{fontSize:30,lineHeight:33}]}>{h('welcome')}{'\n'}Truck<Text style={{color:'#e7a000'}}>Hive</Text></Text><View style={s.goldLine}/><Text style={s.heroSubtitle}>{h('intro')}</Text></View><View style={[s.heroImageWrap,{height:Math.max(118,Math.min(190,width*.40,height*.22))}]}><Image source={hero} style={s.heroImage} resizeMode="cover"/></View></View>
  <View style={s.content}>
   <View style={s.section}><Ionicons name="grid-outline" size={27} color="#e8a000"/><View style={{flex:1}}><Text style={s.sectionTitle}>{t('foundation.selectService')}</Text><Text style={s.sectionDesc}>{h('choose')}</Text></View></View>
   <Card compact={width<370} title={t('truckAvailability')} desc={h('availabilityDesc')} onPress={()=>navigation.navigate('TruckAvailability')}/>
   <Card compact={width<370} booking title={t('truckBooking')} desc={h('bookingDesc')} onPress={()=>navigation.navigate('TruckBooking')}/>
  </View>
 </ScrollView></SafeAreaView>;
}
const s=StyleSheet.create({
 safe:{flex:1,backgroundColor:bg},scroll:{flexGrow:1},header:{width:'100%',maxWidth:650,alignSelf:'center',paddingHorizontal:20,paddingTop:8,paddingBottom:7,flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:8},
 brand:{flexDirection:'row',alignItems:'center',gap:10,flex:1},brandIcon:{width:43,height:43,borderRadius:13,backgroundColor:gold,alignItems:'center',justifyContent:'center'},brandText:{fontSize:26,fontWeight:'900',color:navy,letterSpacing:-.8},brandSub:{fontSize:9,fontWeight:'700',letterSpacing:1.8,color:navy,marginTop:1},headerProfile:{padding:4,borderRadius:30},
 hero:{width:'100%',maxWidth:650,alignSelf:'center',backgroundColor:bg},heroCopy:{paddingHorizontal:22,paddingTop:8,paddingBottom:2},heroTitle:{fontSize:36,fontWeight:'900',letterSpacing:-1.1,lineHeight:39,color:navy},goldLine:{height:4,width:70,borderRadius:5,backgroundColor:gold,marginTop:9,marginBottom:8},heroSubtitle:{fontSize:15,lineHeight:20,color:'#475569',maxWidth:350},heroImageWrap:{width:'100%',borderBottomLeftRadius:36,borderBottomRightRadius:36,overflow:'hidden'},heroImage:{width:'100%',height:'100%'},
 content:{width:'100%',maxWidth:650,alignSelf:'center',paddingHorizontal:15,paddingTop:13,paddingBottom:17,gap:13},section:{flexDirection:'row',alignItems:'flex-start',gap:10,marginBottom:2},sectionTitle:{fontSize:24,fontWeight:'900',color:navy,letterSpacing:-.5},sectionDesc:{fontSize:13,color:'#53647a',marginTop:2,lineHeight:18},
 card:{minHeight:112,borderRadius:19,borderWidth:1,borderColor:'#e8edf3',overflow:'hidden',position:'relative',shadowColor:'#0e3965',shadowOffset:{width:0,height:4},shadowOpacity:.14,shadowRadius:7,elevation:3,justifyContent:'center'},cardBlue:{backgroundColor:'#0c3d73',borderColor:'#0c3d73'},cardLight:{backgroundColor:'#fff'},cardImageWrap:{position:'absolute',right:0,top:0,bottom:0,width:'33%',borderTopLeftRadius:72,borderBottomLeftRadius:34,overflow:'hidden',borderLeftWidth:3,borderLeftColor:'#ffcb40'},cardImage:{width:'100%',height:'100%'},
 cardCopy:{width:'67%',paddingLeft:12,paddingVertical:13,paddingRight:5,flexDirection:'row',alignItems:'center',gap:9},cardTitleWrap:{flex:1},cardIcon:{width:47,height:49,borderRadius:13,borderWidth:1,borderColor:'#75b7ed',backgroundColor:'#082f59',alignItems:'center',justifyContent:'center'},numberRow:{flexDirection:'row',alignItems:'center',gap:6,marginBottom:3},number:{color:'#fff',fontWeight:'800',fontSize:12},miniLine:{height:3,width:20,borderRadius:3,backgroundColor:gold},cardTitle:{color:'white',fontSize:17,fontWeight:'900',lineHeight:21},cardDesc:{fontSize:12,lineHeight:16,color:'#eff5ff',marginTop:4},cardArrow:{position:'absolute',right:8,top:'50%',marginTop:-16,width:32,height:32,borderRadius:18,backgroundColor:'white',alignItems:'center',justifyContent:'center'}
});
