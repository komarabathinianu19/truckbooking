import {Truck} from 'lucide-react';
import {useLanguage} from '../../context/LanguageContext.jsx';
import './hive-splash.css';
export default function HiveSplash(){const {t}=useLanguage();return <main className="hive-splash" role="status" aria-live="polite"><div className="hive-splash-brand"><span><Truck size={45}/></span><h1>Truck<b>Hive</b></h1><p>{t('hiveHome.tagline')}</p></div><div className="hive-splash-picture" aria-hidden="true"/><div className="hive-splash-track" aria-hidden="true"><Truck size={47}/></div><p className="hive-splash-caption">{t('hiveHome.loading')}</p></main>;}
