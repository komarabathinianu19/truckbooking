import { useEffect, useState } from 'react'; import { useNavigate } from 'react-router-dom'; import { Fingerprint } from 'lucide-react';
import BackButton from '../../components/common/BackButton.jsx'; import VerificationProgress from '../../components/profile/VerificationProgress.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx'; import { sendAadhaarOtp, getDemoAadhaarNumber } from '../../services/verificationService.js'; import { getVerificationStatus } from '../../services/profileService.js';
import { formatAadhaar, sanitizeAadhaar, validateAadhaar } from '../../validation/aadhaarValidation.js';
export default function AadhaarEntryPage(){ const { t, err } = useLanguage(); const nav = useNavigate();
 const [value,setValue]=useState(''); const [busy,setBusy]=useState(false); const [error,setError]=useState(''); const [ready,setReady]=useState(false);
 useEffect(()=>{ getVerificationStatus().then(r=>{ if(!r.success) return nav('/profile',{replace:true}); if(r.data.status==='VERIFIED') return nav('/profile',{replace:true});
   if(!r.data.consentAccepted) return nav('/profile/verify/automatic',{replace:true}); setReady(true); }); },[nav]);
 // onChange also covers paste: formatting characters are stripped and the value is capped at 12 digits.
 const onChange = e => { setValue(formatAadhaar(sanitizeAadhaar(e.target.value))); setError(''); };
 const send = async () => { if(busy) return; const v = validateAadhaar(value); if(!v.valid){ setError(err(v.code)); return; }
  setBusy(true); setError(''); const r = await sendAadhaarOtp({ aadhaarNumber:v.normalized }); setBusy(false);
  if(r.success) nav('/profile/verify/otp'); else setError(err(r.code,r.message)); };
 if(!ready) return <div className="py-16 text-center text-muted">{t('common.loading')}</div>;
 return <div className="mx-auto max-w-lg"><BackButton fallback="/profile"/><VerificationProgress step={2}/>
  <div className="rounded-2xl border border-line bg-white p-6 shadow-card"><div className="flex items-center gap-3"><span className="rounded-xl bg-navy p-3 text-gold"><Fingerprint size={26}/></span><h1 className="text-xl font-extrabold text-navy">{t('aadhaar.title')}</h1></div>
   <h2 className="mt-5 font-bold text-navy">{t('aadhaar.enterNumber')}</h2>
   <label htmlFor="aadhaar" className="mt-3 block text-sm text-muted">{t('aadhaar.numberLabel')}</label>
   <input id="aadhaar" inputMode="numeric" autoComplete="off" placeholder="XXXX XXXX XXXX" value={value} onChange={onChange} disabled={busy} onKeyDown={e=>e.key==='Enter'&&send()}
    className="mt-1 w-full rounded-xl border border-line bg-white px-4 py-3 text-xl font-bold tracking-widest text-ink outline-none focus:border-teal focus:ring-2 focus:ring-teal/30"/>
   <button type="button" disabled={busy} onClick={()=>{ setValue(getDemoAadhaarNumber()); setError(''); }} className="mt-3 text-sm font-semibold text-brand underline">{t('aadhaar.useDemo')}</button>
   <p className="mt-4 rounded-lg bg-gold/15 px-3 py-2 text-sm text-navy">{t('aadhaar.demoNotice')}</p>
   {error&&<p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
   <button className="btn mt-5" disabled={sanitizeAadhaar(value).length!==12||busy} onClick={send}>{busy?t('aadhaar.sending'):t('aadhaar.sendOtp')}</button></div></div>; }
