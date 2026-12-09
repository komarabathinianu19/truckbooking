import React,{useEffect,useState} from 'react';
import {Menu,Home,Compass,Truck,CalendarDays,UserCircle,ArrowLeft,RefreshCw,LayoutGrid,Bell} from 'lucide-react';
import {serviceTabs,activeServiceTab} from './truckTabRoutes.js';
const icons={home:Home,explore:Truck,myTrucks:Truck,bookings:CalendarDays,profile:UserCircle};
export default function TruckSidebar({actionCount=0,booking,mode,user,L,busy,eligible,transaction,onSelect,onExit,onBack,onRefresh,children}){
 const [open,setOpen]=useState(()=>typeof window!=='undefined'&&window.innerWidth>=1024);
 useEffect(()=>{if(transaction)return;const close=e=>{if(e.key==='Escape')setOpen(false);};window.addEventListener('keydown',close);return()=>window.removeEventListener('keydown',close);},[transaction]);
 const active=activeServiceTab(booking,mode);
 const select=m=>{onSelect(m);if(window.innerWidth<1024)setOpen(false);};
 return <div className={"min-h-screen bg-bg "+("owner-shell "+(booking?"customer-shell ":"")+(!transaction&&open?"owner-sidebar-open":""))}>
  <header className="owner-top sticky top-0 z-20 flex min-h-[64px] items-center gap-3 border-b border-line bg-white px-4 py-3 sm:px-6">
   {transaction?<button type="button" aria-label={L('back')} onClick={onBack} disabled={busy} className="rounded-xl border border-line p-3 text-navy disabled:opacity-40"><ArrowLeft size={21}/></button>:<button type="button" aria-label={L('toggleMenu')} aria-expanded={open} aria-controls="truck-service-nav" onClick={()=>setOpen(v=>!v)} className="rounded-xl border border-line p-3 text-navy hover:bg-bg"><Menu size={21}/></button>}
   <div className="min-w-0 flex-1">{(transaction||!open)&&<><div className="text-xs font-bold tracking-wide text-teal">TRUCKHIVE</div><h1 className="break-words text-lg font-extrabold text-navy sm:text-xl">{L(mode==='bookingDetail'?'ownerBookingDetails':mode==='marketDetail'?'customerTruckDetails':mode==='order'?'bookTruck':booking?'customerService':'heading')}</h1></>}</div>{!transaction&&<><button type="button" className="owner-alert rounded-xl p-3" aria-label={L(booking?'tabBookings':'tabBooking')} onClick={()=>select('requests')} disabled={busy}><Bell size={22}/>{actionCount>0&&<b>{actionCount>99?'99+':actionCount}</b>}</button><button type="button" className="owner-account" onClick={()=>select('profile')} disabled={busy} aria-label={L('profile')}><UserCircle size={30}/><span>{user?.fullName||user?.mobileNumber||L('profile')}</span></button></>}
   {!transaction&&eligible&&mode!=='profile'&&<button type="button" aria-label={L('refresh')} title={L('refresh')} onClick={onRefresh} disabled={busy} className="rounded-xl border border-line p-3 text-navy hover:bg-bg disabled:opacity-40"><RefreshCw size={19}/></button>}
  </header>
  <div className="owner-frame mx-auto flex max-w-[1440px] flex-col lg:flex-row">
   {!transaction&&<aside id="truck-service-nav" hidden={!open} className={'owner-sidebar '+'w-full shrink-0 border-b border-line bg-white p-4 lg:sticky lg:top-[70px] lg:h-[calc(100vh-70px)] lg:w-64 lg:self-start lg:overflow-y-auto lg:border-b-0 lg:border-r '+(!open?'hidden':'')}>
    {<div className="owner-brand"><span className="owner-brand-icon"><Truck size={25}/></span><div><strong>Truck<span>Hive</span></strong><small>{L(booking?'customerService':'heading')}</small></div></div>}<nav aria-label={L('serviceNavigation')} className="space-y-2">
     {serviceTabs(booking).map(tab=>{const Icon=icons[tab.id];const current=active===tab.id;return <button type="button" key={tab.id} aria-current={current?'page':undefined} disabled={busy} onClick={()=>select(tab.mode)} className={'flex min-h-[48px] w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold disabled:opacity-40 '+(current?'bg-teal/10 text-navy ring-1 ring-teal/20':'text-slate-600 hover:bg-bg')}><Icon size={20} className={current?'text-teal':''}/><span className="flex-1">{L(tab.label)}</span>{tab.id==='bookings'&&actionCount>0&&<span aria-label={L('actionRequired')} className="rounded-full bg-teal px-2 py-0.5 text-xs font-bold text-white">{actionCount>99?'99+':actionCount}</span>}{current&&<span className="h-2 w-2 rounded-full bg-teal"/>}</button>;})}
     <div className="border-t border-line pt-3"><button type="button" disabled={busy} onClick={onExit} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold text-slate-600 hover:bg-bg disabled:opacity-40"><LayoutGrid size={20}/>{L('allServices')}</button></div>
    </nav>
   </aside>}
   <main className="owner-main min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
  </div>
 </div>;
}
