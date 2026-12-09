import {useNavigate} from 'react-router-dom';
import {Check, Globe2} from 'lucide-react';
import {useLanguage, LANGUAGES} from '../context/LanguageContext.jsx';
export default function LanguagePage({onContinue}) {
  const {lang,setLanguage,t}=useLanguage();
  const nav=useNavigate();
  const go=()=>{setLanguage(lang);if(onContinue)onContinue();else nav('/login',{replace:true});};
  return <div>
    <div className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fff2c5] text-navy"><Globe2 size={29}/></div>
    <h1 className="text-3xl font-extrabold text-navy">{t('langTitle')}</h1>
    <p className="mt-2 text-muted">{t('langSub')}</p>
    <div className="mt-7 space-y-3">{LANGUAGES.map(l=><button type="button" key={l.code} aria-pressed={lang===l.code} onClick={()=>setLanguage(l.code)} className={'flex w-full items-center justify-between rounded-2xl border-2 p-4 text-left text-lg font-semibold text-navy transition '+(lang===l.code?'border-[#efb600] bg-[#fff9e6]':'border-line bg-white hover:border-gold')}><span>{l.label}</span>{lang===l.code&&<span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#ffc51e] text-navy"><Check size={17}/></span>}</button>)}</div>
    <button type="button" className="btn mt-7" onClick={go}>{t('continue')}</button>
  </div>;
}
