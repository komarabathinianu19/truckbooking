import { authPath, readDestination } from '../navigation/entryPaths.js';
import {useAuth} from '../context/AuthContext.jsx';
import { useState } from 'react'; import { useNavigate, useLocation } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext.jsx'; import { sendOtp } from '../services/authService.js';
export default function LoginPage(){ const { t, err } = useLanguage(); const nav = useNavigate(); const {search}=useLocation(); const {reportStorageError}=useAuth(); const [mobile,setMobile]=useState(''); const [busy,setBusy]=useState(false); const [error,setError]=useState(''); const [accepted,setAccepted]=useState(false);
 const submit = async e => { e.preventDefault(); if(busy) return; if(!accepted){setError(t('termsRequired')); return;} setError(''); setBusy(true);
  const r = await sendOtp(mobile); setBusy(false);
  if(r.success) nav(authPath('/verify-otp',readDestination(search))); else if(r.code==='storage.recoveryRequired')reportStorageError(); else setError(err(r.code,r.message)); };
 return <form onSubmit={submit} noValidate><h1 className="text-3xl font-extrabold text-navy">{t('welcome')}</h1><p className="mt-1 font-medium text-brand">{t('tagline')}</p><p className="mt-3 text-muted">{t('enterMobile')}</p>
  <label htmlFor="mobile" className="mt-8 block text-sm font-semibold">{t('mobileLabel')}</label>
  <div className="mt-2 flex overflow-hidden rounded-xl border border-line bg-white focus-within:border-teal focus-within:ring-2 focus-within:ring-teal/30"><span className="border-r border-line bg-bg px-4 py-3 font-semibold">+91</span>
   <input id="mobile" inputMode="numeric" maxLength={10} autoComplete="tel-national" value={mobile} onChange={e=>setMobile(e.target.value.replace(/[^0-9]/g,'').slice(0,10))} placeholder="9876543210" className="w-full px-4 py-3 outline-none"/></div>
  <label className="mt-5 flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-muted">
   <input type="checkbox" checked={accepted} disabled={busy} required onChange={e=>{setAccepted(e.target.checked);setError('');}} className="mt-0.5 h-5 w-5 shrink-0 accent-[#082F59]"/>
   <span>{t('terms')}</span>
  </label>
  {error&&<p role="alert" className="mt-2 text-sm text-red-600">{error}</p>}
  <button type="submit" disabled={busy||!accepted} className="btn mt-6">{busy?t('sending'):t('sendOtp')}</button>
 </form>; }
