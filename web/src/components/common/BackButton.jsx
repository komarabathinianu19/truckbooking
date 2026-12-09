import { useNavigate, useLocation } from 'react-router-dom'; import { ArrowLeft } from 'lucide-react'; import { useLanguage } from '../../context/LanguageContext.jsx';
export default function BackButton({ fallback='/home', onClick }){ const nav = useNavigate(); const loc = useLocation(); const { t } = useLanguage();
 const go = onClick || (() => loc.key!=='default' ? nav(-1) : nav(fallback,{ replace:true }));
 return <button type="button" onClick={go} className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"><ArrowLeft size={18}/>{t('back')}</button>; }
