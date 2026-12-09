import React from 'react';
import {View, Text, Pressable, StyleSheet} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Ionicons,MaterialCommunityIcons} from '@expo/vector-icons';
import {colors} from '../../theme/colors';
import {serviceTabs, activeServiceTab} from './truckTabRoutes';

const icons={home:'home',explore:'compass',myTrucks:'car',bookings:'calendar',profile:'person-circle'};
export default function TruckTabs({actionCount=0,booking,mode,L,onSelect,busy}){
  const selected=activeServiceTab(booking,mode);
  return <SafeAreaView edges={['bottom','left','right']} style={styles.safe}>
    <View style={styles.bar} accessibilityRole="tablist">
      {serviceTabs(booking).map(tab=>{
        const active=selected===tab.id;
        return <Pressable key={tab.id} accessibilityRole="tab" accessibilityState={{selected:active,disabled:busy}} accessibilityLabel={L(tab.label)+(tab.id==='bookings'&&actionCount>0?` · ${L('actionRequired')} ${actionCount}`:'')} disabled={busy} onPress={()=>onSelect(tab.mode)} style={styles.tab}>
          <View style={[styles.iconWrap,active&&styles.ownerSelected]}>{['myTrucks','explore'].includes(tab.id)?<MaterialCommunityIcons name={active?'truck':'truck-outline'} size={24} color={active?'#b77c00':'#0d2443'}/>:<Ionicons name={icons[tab.id]+(active?'':'-outline')} size={22} color={active?'#b77c00':'#0d2443'}/>}{tab.id==='bookings'&&actionCount>0&&<View style={styles.badge}><Text style={styles.badgeText}>{actionCount>99?'99+':actionCount}</Text></View>}</View>
          <Text numberOfLines={2} style={[styles.label,{color:'#0d2443'},active&&styles.activeLabel]}>{L(tab.label)}</Text>
        </Pressable>;
      })}
    </View>
  </SafeAreaView>;
}
const styles=StyleSheet.create({safe:{backgroundColor:colors.white,borderTopWidth:1,borderTopColor:colors.border},bar:{flexDirection:'row',paddingHorizontal:8,paddingTop:7,paddingBottom:6},tab:{flex:1,minHeight:65,alignItems:'center',justifyContent:'center',gap:3,paddingHorizontal:2},iconWrap:{width:42,height:42,borderRadius:21,alignItems:'center',justifyContent:'center'},badge:{position:'absolute',top:-2,right:-5,minWidth:18,height:18,paddingHorizontal:3,borderRadius:9,backgroundColor:colors.teal,alignItems:'center',justifyContent:'center'},badgeText:{color:'white',fontSize:10,fontWeight:'800'},selected:{backgroundColor:'#E3F6F4'},ownerSelected:{backgroundColor:'#fff0bf'},label:{fontSize:11,fontWeight:'600',textAlign:'center',color:colors.muted},activeLabel:{fontWeight:'800',color:colors.navy}});
