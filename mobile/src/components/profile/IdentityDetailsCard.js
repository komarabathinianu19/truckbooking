import React from 'react'; import { View, Text } from 'react-native'; import { colors } from '../../theme/colors'; import { useLanguage } from '../../context/LanguageContext';
import ProfilePhoto from './ProfilePhoto'; import InfoRow from './InfoRow';
const GENDER = { MALE:'identity.genderMale', FEMALE:'identity.genderFemale', OTHER:'identity.genderOther', PREFER_NOT_TO_SAY:'manualVerification.fields.genderPrefer' };
// Read-only identity card. Personal values (name, address, references) are shown exactly as supplied; only labels are translated.
export default function IdentityDetailsCard({ identity, verifiedAt, showPhoto=true }){ const { t, formatDate } = useLanguage(); if(!identity) return null; const a = identity.address||{};
  const rows = [['identity.fullName',identity.fullName],['identity.dateOfBirth',identity.dateOfBirth&&formatDate(identity.dateOfBirth)],['identity.gender',identity.gender&&(GENDER[identity.gender]?t(GENDER[identity.gender]):identity.gender)],
    ['identity.address',a.line],['identity.village',a.village],['identity.district',a.district],['identity.state',a.state],['identity.pinCode',a.pinCode],['identity.maskedAadhaar',identity.maskedAadhaar],
    ['profile.verificationMethod',identity.verificationMethod&&t(identity.verificationMethod==='MANUAL_GOVERNMENT_ID'?'selfieOnly.method':'profile.methodAutomaticAadhaar')],['profile.verificationDate',verifiedAt&&formatDate(verifiedAt,true)]].filter(r=>r[1]);
  return <View style={{ backgroundColor:'#fff', borderRadius:16, borderWidth:1, borderColor:colors.border, padding:16 }}>
    {showPhoto&&<View style={{ flexDirection:'row', alignItems:'center', marginBottom:8 }}><ProfilePhoto photo={identity.photo} size={72} label={t('identity.photo')}/><Text style={{ flex:1, marginLeft:14, fontSize:18, fontWeight:'800', color:colors.navy }}>{identity.fullName}</Text></View>}
    {rows.map(([k,v],i)=><InfoRow key={k} label={t(k)} value={v} last={i===rows.length-1}/>)}</View>; }
