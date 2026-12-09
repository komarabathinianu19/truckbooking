import { useCallback, useEffect, useState } from 'react'; import { useNavigate } from 'react-router-dom'; import { AlertTriangle } from 'lucide-react';
import BackButton from '../../components/common/BackButton.jsx'; import Spinner from '../../components/common/Spinner.jsx'; import VerificationProgress from '../../components/profile/VerificationProgress.jsx'; import IdentityDetailsCard from '../../components/profile/IdentityDetailsCard.jsx';
import { useAuth } from '../../context/AuthContext.jsx'; import { useLanguage } from '../../context/LanguageContext.jsx';
import { getActiveAadhaarChallenge, getIdentityDetails, confirmAutomaticVerification, cancelAadhaarVerification } from '../../services/verificationService.js';
export default function IdentityReviewPage(){ const { t, err } = useLanguage(); const { refreshUser, user } = useAuth(); const nav = useNavigate();
 const [data,setData]=useState(null); const [busy,setBusy]=useState(false); const [error,setError]=useState(''); const [rejected,setRejected]=useState(false);
 // Identity is fetched automatically; the user can only confirm or reject it, never edit it.
 const load = useCallback(async () => { setError('');
  const a = await getActiveAadhaarChallenge(); if(!a.success||a.data.status!=='OTP_VERIFIED'){ nav('/profile/verify/aadhaar',{replace:true}); return; }
  const r = await getIdentityDetails(a.data.challengeId); if(r.success) setData(r.data); else setError(err(r.code,r.message)); },[nav,err]);
 useEffect(()=>{ load(); },[load]);
 const confirm = async () => { if(busy) return; setBusy(true); setError('');
  const r = await confirmAutomaticVerification({ challengeId:data.challengeId });
  if(r.success){ await refreshUser(); nav('/profile/verify/success',{replace:true}); return; }
  setBusy(false); setError(err(r.code,r.message)); };
 const incorrect = async () => { if(busy) return; setBusy(true); await cancelAadhaarVerification(data.challengeId,'DETAILS_INCORRECT'); await refreshUser(); setBusy(false); setRejected(true); };
 if(rejected) return <div className="mx-auto max-w-lg"><div className="rounded-2xl border border-line bg-white p-6 shadow-card"><AlertTriangle className="text-gold" size={32}/>
   <h1 className="mt-3 text-xl font-extrabold text-navy">{t('aadhaar.incorrectTitle')}</h1><p className="mt-2 text-sm text-muted">{t('aadhaar.incorrectBody')}</p>
   <button className="btn mt-5" onClick={()=>nav('/profile/verify/aadhaar',{replace:true})}>{t('aadhaar.restart')}</button>
   <button onClick={()=>nav('/profile',{replace:true})} className="th-action th-secondary mt-3 w-full">{t('aadhaar.backToProfile')}</button></div></div>;
 if(!data&&!error) return <Spinner label={t('aadhaar.retrieving')}/>;
 if(!data) return <div className="mx-auto max-w-lg py-12 text-center"><p role="alert" className="text-red-600">{error}</p><button className="btn mx-auto mt-4 !w-auto" onClick={load}>{t('common.retry')}</button>
   <button onClick={()=>nav('/profile',{replace:true})} className="th-action th-secondary mt-3">{t('aadhaar.backToProfile')}</button></div>;
 return <div className="mx-auto max-w-lg"><BackButton fallback="/profile"/><VerificationProgress step={4}/>
  <h1 className="text-xl font-extrabold text-navy">{t('aadhaar.reviewDetails')}</h1><p className="mb-4 mt-1 text-sm text-muted">{t('aadhaar.reviewIntro')}</p>
  <IdentityDetailsCard identity={data.identity}/>
  {error&&<p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
  <button className="btn mt-5" disabled={busy} onClick={confirm}>{busy?t('aadhaar.confirming'):t('aadhaar.confirmComplete')}</button>
  <button disabled={busy} onClick={incorrect} className="th-action th-secondary mt-3 w-full">{t('aadhaar.detailsIncorrect')}</button></div>; }

