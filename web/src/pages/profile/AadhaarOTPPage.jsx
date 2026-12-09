import { useEffect, useState } from 'react'; import { useNavigate } from 'react-router-dom';
import OtpInput from '../../components/auth/OtpInput.jsx'; import BackButton from '../../components/common/BackButton.jsx'; import Spinner from '../../components/common/Spinner.jsx'; import VerificationProgress from '../../components/profile/VerificationProgress.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { getActiveAadhaarChallenge, verifyAadhaarOtp, resendAadhaarOtp, cancelAadhaarVerification, getDemoAadhaarOtpHint } from '../../services/verificationService.js';
export default function AadhaarOTPPage(){ const { t, err } = useLanguage(); const nav = useNavigate();
 const [ch,setCh]=useState(null); const [otp,setOtp]=useState(''); const [busy,setBusy]=useState(false); const [error,setError]=useState(''); const [info,setInfo]=useState(''); const [left,setLeft]=useState(0);
 // The challenge lives in the mock provider, not in the URL, so a refresh resumes the same step.
 useEffect(()=>{ getActiveAadhaarChallenge().then(r=>{ if(!r.success) nav('/profile/verify/aadhaar',{replace:true}); else if(r.data.status==='OTP_VERIFIED') nav('/profile/verify/review',{replace:true}); else setCh(r.data); }); },[nav]);
 useEffect(()=>{ if(!ch) return; const tick=()=>setLeft(Math.max(0,Math.ceil((ch.resendAfterAt-Date.now())/1000))); tick(); const id=setInterval(tick,500); return()=>clearInterval(id); },[ch]);
 if(!ch) return <Spinner label={t('common.loading')}/>;
 const submit = async () => { if(busy||otp.length!==6) return; setError(''); setInfo(''); setBusy(true);
  const r = await verifyAadhaarOtp(ch.challengeId, otp); setBusy(false);
  if(r.success){ nav('/profile/verify/review',{replace:true}); return; }
  setError(err(r.code,r.message)+(r.code==='INVALID_OTP'&&r.attemptsLeft!=null?' '+t('aadhaar.attemptsLeft',{ count:r.attemptsLeft }):'')); setOtp(''); };
 const resend = async () => { if(busy||left>0) return; setError(''); setBusy(true); const r = await resendAadhaarOtp(ch.challengeId); setBusy(false);
  if(r.success){ const a = await getActiveAadhaarChallenge(); if(a.success) setCh(a.data); setOtp(''); setInfo(t('aadhaar.resent')); } else setError(err(r.code,r.message)); };
 const change = async () => { await cancelAadhaarVerification(ch.challengeId,'CHANGE_AADHAAR'); nav('/profile/verify/aadhaar',{replace:true}); };
 return <div className="mx-auto max-w-lg"><BackButton onClick={change}/><VerificationProgress step={3}/>
  <div className="rounded-2xl border border-line bg-white p-6 shadow-card"><h1 className="text-2xl font-extrabold text-navy">{t('aadhaar.otpTitle')}</h1>
   <p className="mt-3 text-muted">{t('aadhaar.otpSentTo',{ mobile:'+91 '+ch.maskedMobile })}</p>
   <div className="mt-6"><OtpInput value={otp} onChange={v=>{ setOtp(v); setError(''); }} disabled={busy}/></div>
   <p className="mt-3 rounded-lg bg-gold/15 px-3 py-2 text-sm text-navy">{t('aadhaar.demoOtpHint',{ otp:getDemoAadhaarOtpHint() })}</p>
   {error&&<p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}{info&&<p className="mt-3 text-sm text-green-600">{info}</p>}
   <button className="btn mt-6" disabled={otp.length!==6||busy} onClick={submit}>{busy?t('aadhaar.verifying'):t('aadhaar.verifyOtp')}</button>
   <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm">
    {left>0?<span className="text-muted">{t('aadhaar.resendCountdown',{ seconds:left })}</span>:<button onClick={resend} disabled={busy} className="font-semibold text-brand">{t('aadhaar.resendOtp')}</button>}
    <button onClick={change} className="font-semibold text-muted underline">{t('aadhaar.changeAadhaar')}</button></div></div></div>; }
