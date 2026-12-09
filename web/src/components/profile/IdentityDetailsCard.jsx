import { useLanguage } from '../../context/LanguageContext.jsx';
import ProfilePhoto from './ProfilePhoto.jsx';
const GENDER = { MALE:'identity.genderMale', FEMALE:'identity.genderFemale', OTHER:'identity.genderOther', PREFER_NOT_TO_SAY:'manualVerification.fields.genderPrefer' };
// Read-only identity card. Personal values (name, address, references) are shown exactly as supplied; only labels are translated.
export default function IdentityDetailsCard({ identity, verifiedAt, showPhoto=true }){ const { t, formatDate } = useLanguage(); if(!identity) return null;
  const a = identity.address || {};
  const rows = [
    ['identity.fullName', identity.fullName], ['identity.dateOfBirth', identity.dateOfBirth && formatDate(identity.dateOfBirth)],
    ['identity.gender', identity.gender && (GENDER[identity.gender] ? t(GENDER[identity.gender]) : identity.gender)],
    ['identity.address', a.line], ['identity.village', a.village], ['identity.district', a.district], ['identity.state', a.state], ['identity.pinCode', a.pinCode],
    ['identity.maskedAadhaar', identity.maskedAadhaar],
    ['profile.verificationMethod', identity.verificationMethod && t(identity.verificationMethod==='MANUAL_GOVERNMENT_ID'?'selfieOnly.method':'profile.methodAutomaticAadhaar')],
    ['profile.verificationDate', verifiedAt && formatDate(verifiedAt, true)],
  ].filter(r=>r[1]);
  return <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
    {showPhoto&&<div className="mb-3 flex items-center gap-4"><ProfilePhoto photo={identity.photo} size={72} label={t('identity.photo')}/><div className="min-w-0"><p className="break-words text-lg font-bold text-navy">{identity.fullName}</p></div></div>}
    <dl>{rows.map(([k,v])=><div key={k} className="flex justify-between gap-4 border-b border-line py-2.5 text-sm last:border-0"><dt className="shrink-0 text-muted">{t(k)}</dt><dd className="min-w-0 break-words text-right font-semibold">{v}</dd></div>)}</dl></div>; }
