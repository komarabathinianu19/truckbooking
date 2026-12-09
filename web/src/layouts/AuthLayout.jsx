import { Outlet, Link } from 'react-router-dom';
import { ShieldCheck, MapPin, Truck } from 'lucide-react';
import Logo from '../components/common/Logo.jsx';
import LanguageSwitcher from '../components/common/LanguageSwitcher.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
export default function AuthLayout({children}){ const { t } = useLanguage();
 return <div className="grid min-h-screen lg:grid-cols-2">
  <aside className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-navy via-navy to-brand p-12 text-white lg:flex">
   <Logo light/>
   <div><Truck size={120} className="text-gold" strokeWidth={1.2}/><h2 className="mt-6 text-4xl font-extrabold leading-tight">{t('tagline')}</h2>
    <div className="mt-6 flex gap-6 text-sm text-white/80"><span className="flex items-center gap-2"><ShieldCheck size={18} className="text-teal"/>Safe</span><span className="flex items-center gap-2"><MapPin size={18} className="text-teal"/>Reliable</span></div></div>
   <p className="text-xs text-white/60">© S R ENTERPRISES</p>
  </aside>
  <main className="flex flex-col p-6 sm:p-10"><div className="flex items-center justify-between"><div className="lg:hidden"><Logo/></div><Link to="/" className="ml-auto text-sm font-semibold text-navy hover:underline">Website</Link><div className="ml-4">{!children&&<LanguageSwitcher/>}</div></div>
   <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">{children??<Outlet/>}</div></main></div>; }
