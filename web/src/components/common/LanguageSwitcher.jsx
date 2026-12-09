import { useLanguage, LANGUAGES } from '../../context/LanguageContext.jsx';
export default function LanguageSwitcher(){ const { lang, setLanguage } = useLanguage();
 return <select aria-label="Language" value={lang} onChange={e=>setLanguage(e.target.value)} className="rounded-lg border border-line bg-white px-3 py-1.5 text-sm">{LANGUAGES.map(l=><option key={l.code} value={l.code}>{l.label}</option>)}</select>; }
