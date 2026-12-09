import React from 'react'; import { View, Text } from 'react-native'; import { Ionicons } from '@expo/vector-icons'; import { colors } from '../../theme/colors'; import { useLanguage } from '../../context/LanguageContext';
// PENDING_REVIEW / REJECTED / ACTION_REQUIRED are reserved for Stage 03 (manual verification).
const G = { fg:'#15803D', bg:'#F0FDF4' }, A = { fg:'#B45309', bg:'#FFFBEB' }, B = { fg:colors.blue, bg:'#EFF6FF' }, R = { fg:'#B91C1C', bg:'#FEF2F2' };
const MAP = { VERIFIED:{ key:'profile.demoVerified', c:G, icon:'shield-checkmark' }, NOT_VERIFIED:{ key:'profile.statusNotVerified', c:A, icon:'shield-outline' }, IN_PROGRESS:{ key:'profile.statusInProgress', c:B, icon:'time' },
  FAILED:{ key:'profile.statusFailed', c:R, icon:'close-circle' }, PENDING_REVIEW:{ key:'profile.statusPendingReview', c:B, icon:'time' }, REJECTED:{ key:'profile.statusRejected', c:R, icon:'close-circle' }, ACTION_REQUIRED:{ key:'profile.statusActionRequired', c:A, icon:'alert-circle' } };
export default function VerificationBadge({ status }){ const { t } = useLanguage(); const m = MAP[status]||MAP.NOT_VERIFIED;
  return <View style={{ flexDirection:'row', alignItems:'center', alignSelf:'flex-end', maxWidth:'100%', backgroundColor:m.c.bg, borderRadius:20, paddingVertical:5, paddingHorizontal:11 }}>
    <Ionicons name={m.icon} size={15} color={m.c.fg}/><Text style={{ color:m.c.fg, fontWeight:'700', marginLeft:6, flexShrink:1 }}>{t(m.key)}</Text></View>; }
