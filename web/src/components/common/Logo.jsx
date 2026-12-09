import { Truck } from 'lucide-react';
export default function Logo({ light, compact }){ return <div className="flex items-center gap-2.5"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold text-navy"><Truck size={22}/></div>
 <div className={'leading-tight '+(compact?'hidden sm:block':'')}><div className={'text-lg font-extrabold '+(light?'text-white':'text-navy')}>TruckHive</div><div className={'text-[10px] font-semibold tracking-widest '+(light?'text-white/70':'text-muted')}>S R ENTERPRISES</div></div></div>; }
