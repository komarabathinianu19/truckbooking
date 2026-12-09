import { Check } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.jsx';
const STEPS = ['aadhaar.stepConsent','aadhaar.stepNumber','aadhaar.stepOtp','aadhaar.stepReview'];
export default function VerificationProgress({ step }){ const { t } = useLanguage(); // step: 1..4
  return <div className="mb-6" aria-label={t('aadhaar.stepProgress',{ current:step, total:STEPS.length })}>
    <ol className="flex items-start">{STEPS.map((k,i)=>{ const n=i+1, done=n<step, cur=n===step; return <li key={k} className="flex flex-1 flex-col items-center text-center">
      <div className="flex w-full items-center"><span className={'h-0.5 flex-1 '+(i===0?'opacity-0':done||cur?'bg-teal':'bg-line')}/>
        <span className={'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold '+(done?'bg-teal text-white':cur?'bg-navy text-white':'bg-line text-muted')}>{done?<Check size={16}/>:n}</span>
        <span className={'h-0.5 flex-1 '+(i===STEPS.length-1?'opacity-0':done?'bg-teal':'bg-line')}/></div>
      <span className={'mt-1.5 px-0.5 text-xs leading-tight break-words '+(cur?'font-semibold text-navy':'text-muted')}>{t(k)}</span></li>; })}</ol></div>; }
