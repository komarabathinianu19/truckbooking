import React from 'react'; import { View, Text, Image } from 'react-native'; import { Ionicons } from '@expo/vector-icons'; import { colors } from '../../theme/colors';
// Renders the photograph supplied by the (simulated) provider: an image URI or a generated mock avatar.
export default function ProfilePhoto({ photo, size=64, label }){
  const box = { width:size, height:size, borderRadius:size/2 };
  if(photo && photo.uri) return <Image source={{ uri:photo.uri }} accessibilityLabel={label} style={box}/>;
  if(photo && photo.initials) return <View accessibilityRole="image" accessibilityLabel={label||photo.initials} style={[box,{ backgroundColor:photo.bgColor||colors.blue, alignItems:'center', justifyContent:'center' }]}><Text style={{ color:'#fff', fontWeight:'800', fontSize:size*0.36 }}>{photo.initials}</Text></View>;
  return <View style={[box,{ backgroundColor:colors.navy, alignItems:'center', justifyContent:'center' }]}><Ionicons name="person" size={size*0.5} color="#fff"/></View>;
}
