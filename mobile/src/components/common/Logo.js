import React from 'react'; import { View, Text } from 'react-native'; import { Ionicons } from '@expo/vector-icons'; import { colors } from '../../theme/colors';
export default function Logo({ light, size=40 }){ return <View style={{ flexDirection:'row', alignItems:'center' }}>
  <View style={{ width:size, height:size, borderRadius:12, backgroundColor:colors.gold, alignItems:'center', justifyContent:'center' }}><Ionicons name="bus" size={size*0.55} color={colors.navy}/></View>
  <View style={{ marginLeft:10 }}><Text style={{ fontSize:18, fontWeight:'800', color:light?'#fff':colors.navy }}>TruckHive</Text><Text style={{ fontSize:9, letterSpacing:2, fontWeight:'700', color:light?'rgba(255,255,255,.7)':colors.muted }}>S R ENTERPRISES</Text></View></View>; }
