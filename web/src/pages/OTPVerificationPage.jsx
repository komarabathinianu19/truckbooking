import { authPath, readDestination } from '../navigation/entryPaths.js';
import {isMockAdmin} from '../mock/services/session.mock.js';
import { useEffect, useState } from 'react'; import { useNavigate, useLocation } from 'react-router-dom';
import OtpInput from '../components/auth/OtpInput.jsx'; import BackButton from '../components/common/BackButton.jsx'; import Spinner from '../components/common/Spinner.jsx';
import { useAuth } from '../context/AuthContext.jsx'; import { useLanguage } from '../context/LanguageContext.jsx';
import { getActiveChallenge, verifyOtp, resendOtp, cancelChallenge, getDemoHint } from '../services/authService.js';
const fmt = s => String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
export default function OTPVerificationPage(){ const { t, err } = useLanguage(); const { login, reportStorageError } = useAuth(); const nav = useNavigate(); const {search}=useLocation(); const destination=readDestination(search);
 const [ch,setCh]=useState(null); const [otp,setOtp]=useState(''); const [busy,setBusy]=useState(false); const [error,setError]=useState(''); const [info,setInfo]=useState(''); const [left,setLeft]=useState(0);
 useEffect(()=>{ getActiveChallenge().then(r=>{ if(r.success) setCh(r.data); else if(r.code==='storage.recoveryRequired')reportStorageError(); else nav(authPath('/login',destination),{replace:true}); }); },[nav,reportStorageError,destination]);
 useEffect(()=>{ if(!ch) return; const tick=()=>setLeft(Math.max(0,Math.ceil((ch.resendAfterAt-Date.now())/1000))); tick(); const id=setInterval(tick,500); return()=>clearInterval(id); },[ch]);
 if(!ch) return <Spinner label={t('loading')}/>;
 const submit = async () => { if(busy) return; setError(''); setInfo(''); setBusy(true);
  const r = await verifyOtp(ch.challengeId, otp); setBusy(false);
  if(r.success){ login(r.data); nav(isMockAdmin(r.data.user)?'/admin':destination,{replace:true}); } else if(r.code==='storage.recoveryRequired')reportStorageError(); else { setError(err(r.code,r.message)); setOtp(''); } };
 const resend = async () => { if(busy||left>0) return; setError(''); setBusy(true); const r = await resendOtp(ch.challengeId); setBusy(false);
  if(r.success){ const a = await getActiveChallenge(); if(a.success) setCh(a.data); setOtp(''); setInfo(t('resent')); } else if(r.code==='storage.recoveryRequired')reportStorageError(); else setError(err(r.code,r.message)); };
 const change = async () => { await cancelChallenge(); setOtp(''); setError(''); nav(authPath('/login',destination),{replace:true}); };
 return <div><BackButton onClick={change}/><h1 className="text-3xl font-extrabold text-navy">{t('otpTitle')}</h1><p className="mt-3 text-muted">{t('otpSub')} <b className="text-ink">{ch.maskedMobile}</b></p>
  <div className="mt-8"><OtpInput value={otp} onChange={v=>{setOtp(v);setError('');}} disabled={busy}/></div>
  {getDemoHint()&&<p className="mt-3 rounded-lg bg-gold/15 px-3 py-2 text-sm text-navy">{t('demoOtp')}: {getDemoHint()}</p>}
  {error&&<p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}{info&&<p className="mt-3 text-sm text-green-600">{info}</p>}
  <button className="btn mt-6" disabled={otp.length!==6||busy} onClick={submit}>{busy?t('verifying'):t('verify')}</button>
  <div className="mt-5 flex items-center justify-between text-sm">
   {left>0?<span className="text-muted">{t('resendIn')} {fmt(left)}</span>:<button onClick={resend} disabled={busy} className="font-semibold text-brand">{t('resend')}</button>}
   <button onClick={change} className="font-semibold text-muted underline">{t('changeNumber')}</button></div></div>; }
