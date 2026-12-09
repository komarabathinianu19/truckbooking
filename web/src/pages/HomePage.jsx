import {Link} from 'react-router-dom';
import {useEffect,useState} from 'react';
import {Truck,CalendarDays,Package,UserCircle,Users,Menu,ChevronRight,LayoutGrid,HelpCircle,Bell,X} from 'lucide-react';
import {useAuth} from '../context/AuthContext.jsx';
import {useLanguage} from '../context/LanguageContext.jsx';
import {provider} from '../services/serviceProvider.js';
import './hive-home.css';

export default function HomePage(){
 const {user,refreshUser}=useAuth(); const {t,formatDate}=useLanguage();
 const [open,setOpen]=useState(false),[panel,setPanel]=useState(''),[notes,setNotes]=useState([]),[notesError,setNotesError]=useState(false),[filter,setFilter]=useState('all');
 const h=k=>t('hiveHome.'+k);
 useEffect(()=>{refreshUser();},[refreshUser]);
 useEffect(()=>{let active=true;provider.notifications.getNotifications(user.id).then(r=>{if(active){setNotesError(!r.success||!!r.data?.retryFailures);if(r.success)setNotes(r.data.notifications);}}).catch(()=>{if(active)setNotesError(true);});return()=>{active=false;};},[user.id,panel]);
 useEffect(()=>{const key=e=>{if(e.key==='Escape'){setPanel('');setOpen(false);}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);},[]);
 const services=[{Icon:CalendarDays,key:'truckAvailability',path:'/truck-availability',desc:'availabilityDesc',type:'owner',number:'01'},{Icon:Package,key:'truckBooking',path:'/truck-booking',desc:'bookingDesc',type:'customer',number:'02'}];
 const filters=[['all',null,'allServices'],['owner',Truck,'forOwners'],['customer',Users,'forCustomers']];
 return <div className="hive-shell">
  <header className="hive-top">
   <Link className="hive-brand" to="/home"><span className="hive-brand-icon"><Truck size={27}/></span><span><strong>Truck<span>Hive</span></strong><small>{h('tagline')}</small></span></Link>
   <nav id="hive-menu" className={'hive-nav '+(open?'is-open':'')} aria-label={h('menu')}>
    <Link to="/home" className="active" aria-current="page" onClick={()=>setOpen(false)}>{h('home')}</Link>
    {services.map(({key,path})=><Link key={key} to={path}>{t(key)}</Link>)}
    <Link to="/" onClick={()=>setOpen(false)}>Website</Link><button onClick={()=>{setPanel('help');setOpen(false);}}>{h('help')}</button>
   </nav>
   <div className="hive-top-actions"><button className="hive-icon-button hive-menu-toggle" aria-label={h('menu')} aria-controls="hive-menu" aria-expanded={open} onClick={()=>setOpen(v=>!v)}>{open?<X/>:<Menu/>}</button><button className="hive-icon-button hive-bell" aria-label={h('notifications')} onClick={()=>{setOpen(false);setPanel(panel==='notifications'?'':'notifications');}}><Bell size={27}/>{notes.some(n=>!n.read)&&<i/>}</button><Link to="/profile" className="hive-icon-button hive-account" aria-label={t('profile.navLabel')}><UserCircle size={34}/></Link></div>
  </header>
  <main className="hive-dashboard">
   <section className="hive-hero"><div className="hive-hero-copy"><h1>{h('welcome')}<br/>Truck<span>Hive</span></h1><div className="hive-gold-line"/><p>{h('intro')}</p></div><div className="hive-hero-image" aria-hidden="true"/></section>
   <div className="hive-content">
    <div className="hive-section-row"><div className="hive-section-title"><LayoutGrid size={32}/><div><h2>{t('foundation.selectService')}</h2><p>{h('choose')}</p></div></div><div className="hive-filters" role="group" aria-label={t('foundation.selectService')}>{filters.map(([value,Icon,label])=><button key={value} type="button" aria-pressed={filter===value} className={filter===value?'active':''} onClick={()=>setFilter(value)}>{Icon&&<Icon size={20}/>} {h(label)}</button>)}</div></div>
    <div className="hive-services">{services.filter(s=>filter==='all'||s.type===filter).map(({Icon,key,path,desc,number})=><Link className="hive-service" key={key} to={path}><span className="hive-card-icon"><Icon size={43} strokeWidth={1.7}/></span><div className="hive-card-copy"><div className="hive-card-number">{number}<i/></div><h3>{t(key)}</h3><p>{h(desc)}</p></div><span className="hive-card-arrow"><ChevronRight size={25}/></span></Link>)}</div>
   </div>
  </main>
  {panel&&<div className="hive-panel-backdrop" onClick={()=>setPanel('')}><section className="hive-panel" role="dialog" aria-modal="true" aria-label={h(panel==='help'?'help':'notifications')} onClick={e=>e.stopPropagation()}><div className="hive-panel-heading"><h2>{h(panel==='help'?'help':'notifications')}</h2><button autoFocus className="hive-icon-button" onClick={()=>setPanel('')} aria-label={h('close')}><X/></button></div>{panel==='help'?<p>{h('helpText')}</p>:<>{notesError&&<p role="alert">{h('notificationError')}</p>}{!notes.length&&!notesError&&<p>{h('none')}</p>}{notes.map(n=><Link key={n.id} to="/profile" className="hive-note" onClick={()=>{provider.notifications.markAsRead(user.id,n.id).catch(()=>{});}}><strong>{!n.read&&'• '}{t(n.titleKey,n.parameters)}</strong><p>{t(n.messageKey,n.parameters)}</p><small>{formatDate(n.createdAt,true)}</small></Link>)}</>}</section></div>}
 </div>;
}
