import React from 'react'; import { View, Text } from 'react-native'; import { colors } from '../../theme/colors';
export default function InfoRow({ label, value, children, last }){
  return <View style={{ flexDirection:'row', justifyContent:'space-between', alignItems:'center', paddingVertical:12, borderBottomWidth:last?0:1, borderColor:colors.border }}>
    <Text style={{ color:colors.muted, flexShrink:0, maxWidth:'42%', marginRight:12 }}>{label}</Text>
    <View style={{ flex:1, alignItems:'flex-end' }}>{children||<Text style={{ fontWeight:'700', color:colors.text, textAlign:'right' }}>{value}</Text>}</View></View>;
}
