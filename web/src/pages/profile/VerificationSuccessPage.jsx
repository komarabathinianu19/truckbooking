import { useEffect } from 'react'; import { useNavigate } from 'react-router-dom'; import { CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx'; import { useLanguage } from '../../context/LanguageContext.jsx';
import ProfilePhoto from '../../components/profile/ProfilePhoto.jsx'; import VerificationBadge from '../../components/profile/VerificationBadge.jsx';
const Row = ({ k, children }) => <div className="flex justify-between gap-4 border-b border-line py-2.5 text-sm last:border-0"><span className="shrink-0 text-muted">{k}</span><span className="min-w-0 break-words text-right font-semibold">{children}</span></div>;
export default function VerificationSuccessPage(){ const { user } = useAuth(); const { t, formatDate } = useLanguage(); const nav = useNavigate(); const ok = user.profileVerificationStatus==='VERIFIED'&&user.verificationMethod==='AUTOMATIC_AADHAAR';
 useEffect(()=>{ if(!ok) nav('/profile',{replace:true}); },[ok,nav]); if(!ok) return null;
 return <div className="mx-auto max-w-lg"><div className="rounded-2xl border border-line bg-white p-6 text-center shadow-card"><CheckCircle2 className="mx-auto text-green-600" size={56}/>
  <h1 className="mt-3 text-2xl font-extrabold text-navy">{t('aadhaar.success')}</h1><p className="mt-2 text-sm text-muted">{t('aadhaar.successBody')}</p>
  <div className="mt-5 flex flex-col items-center gap-2"><ProfilePhoto photo={user.profileImage} size={80} label={t('identity.photo')}/><p className="break-words text-lg font-bold text-navy">{user.fullName}</p><VerificationBadge status="VERIFIED"/></div>
  <div className="mt-4 text-left"><Row k={t('identity.maskedAadhaar')}>{user.maskedAadhaar}</Row><Row k={t('profile.verificationMethod')}>{t('profile.methodAutomaticAadhaar')}</Row><Row k={t('profile.verificationDate')}>{formatDate(user.verifiedAt,true)}</Row></div>
  <button className="btn mt-5" onClick={()=>nav('/profile',{replace:true})}>{t('aadhaar.goProfile')}</button>
  <button onClick={()=>nav('/home',{replace:true})} className="th-action th-secondary mt-3 w-full">{t('aadhaar.goHome')}</button></div></div>; }
