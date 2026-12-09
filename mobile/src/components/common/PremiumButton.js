import React from 'react';
import {Pressable,Text,ActivityIndicator,StyleSheet} from 'react-native';
import {Ionicons} from '@expo/vector-icons';

const palette={
 primary:{backgroundColor:'#082F59',borderColor:'#082F59',color:'#FFFFFF'},
 secondary:{backgroundColor:'#FFFFFF',borderColor:'#B8CDE2',color:'#082F59'},
 gold:{backgroundColor:'#FFC51E',borderColor:'#E7AF08',color:'#10213B'},
 danger:{backgroundColor:'#B91C1C',borderColor:'#B91C1C',color:'#FFFFFF'},
 dangerOutline:{backgroundColor:'#FFFFFF',borderColor:'#F1B9B9',color:'#B91C1C'},
 success:{backgroundColor:'#167344',borderColor:'#167344',color:'#FFFFFF'},
 warning:{backgroundColor:'#FFF4D4',borderColor:'#E9B94D',color:'#75420A'},
};
export default function PremiumButton({title,onPress,disabled=false,loading=false,tone='primary',icon,iconRight,compact=false,style,accessibilityLabel}){
 const off=!!(disabled||loading),p=palette[tone]||palette.primary;
 return <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel} accessibilityState={{disabled:off,busy:!!loading}} disabled={off} onPress={off?undefined:onPress}
  android_ripple={{color:tone==='primary'||tone==='danger'||tone==='success'?'#FFFFFF22':'#082F5914'}}
  style={({pressed})=>[s.base,compact&&s.compact,{backgroundColor:p.backgroundColor,borderColor:p.borderColor},!off&&['primary','gold','danger','success'].includes(tone)&&s.raised,style,off&&s.disabled,pressed&&!off&&s.pressed]}>
  {loading?<ActivityIndicator color={p.color}/>:null}
  {!loading&&!!icon&&<Ionicons name={icon} size={compact?17:19} color={p.color}/>}
  <Text style={[s.label,compact&&s.small,{color:p.color},off&&s.disabledLabel]}>{title}</Text>
  {!loading&&!!iconRight&&<Ionicons name={iconRight} size={compact?17:19} color={p.color}/>}
 </Pressable>;
}
const s=StyleSheet.create({base:{minHeight:52,borderRadius:15,borderWidth:1,paddingVertical:13,paddingHorizontal:18,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:8},compact:{minHeight:44,paddingVertical:10,paddingHorizontal:12,borderRadius:13},label:{fontSize:16,fontWeight:'700',textAlign:'center',flexShrink:1},small:{fontSize:14},raised:{shadowColor:'#082F59',shadowOffset:{width:0,height:3},shadowOpacity:.17,shadowRadius:5,elevation:3},disabled:{backgroundColor:'#E5EAF0',borderColor:'#DCE3EB',elevation:0,shadowOpacity:0},disabledLabel:{color:'#64748B'},pressed:{opacity:.85,transform:[{scale:.985}],elevation:0,shadowOpacity:0}});
