import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Truck } from 'lucide-react';
import { SERVICES, servicePath } from '@/config/services';
import { IMG } from '@/config/images';
import { HOW_IT_WORKS, TRUCK_TYPES, BENEFITS, ABOUT } from '@/config/siteContent';
import { useAuth } from '@/context/AuthContext';
import { useInView, useScrollProgress } from '@/hooks/fx';

/* Where a "get started" click should go: login for visitors, the dashboard for people already signed in. */
export function useDest() {
  const { isAdmin } = useAuth();
  return isAdmin ? '/admin' : '/home';
}

/* ---------- Services: plain rows, a clear photo beside the text ---------- */
export function ServiceIndex({ dest }) {
  return (
    <ul className="u-rows">
      {SERVICES.map((s) => (
        <li key={s.id}>
          <img src={IMG.services[s.id]} alt={`${s.title} on TruckLink`} loading="lazy" decoding="async" width="1200" height="675" />
          <div className="u-rows-txt">
            <h3>{s.title}</h3>
            <p className="u-rows-who">{s.audience}</p>
            <p>{s.summary}</p>
            {servicePath(s.id) ? <Link to={servicePath(s.id)} className="u-link">{s.cta} <ArrowRight size={16} aria-hidden="true" /></Link> : <span className="u-link" aria-label={`${s.title}: coming soon`}>Coming soon</span>}
          </div>
        </li>
      ))}
    </ul>
  );
}

/* ---------- How it works: one road, four stops, a truck that drives as you scroll ---------- */
export function RoadSteps() {
  const ref = useRef(null);
  useScrollProgress(ref, { start: 0.85, end: 0.3 });
  return (
    <div className="u-road" ref={ref}>
      <div className="u-road-line" aria-hidden="true">
        <i />
        <span className="u-road-truck"><Truck size={20} /></span>
      </div>
      <ol>
        {HOW_IT_WORKS.map(({ icon: Icon, title, text }, i) => (
          <li key={title} style={{ '--at': (i * 0.26).toFixed(2) }}>
            <span className="u-road-stop"><Icon size={24} aria-hidden="true" /></span>
            <h3>{title}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ---------- Trucks: a rate sheet, one row per truck ---------- */
export function FleetLedger({ dest }) {
  return (
    <div className="u-ledger">
      <div className="u-ledger-head" aria-hidden="true"><span /><span>Truck</span><span>Carries</span><span>Best for</span><span /></div>
      <ul>
        {TRUCK_TYPES.map((t) => (
          <li key={t.name}>
            <Link to="/truck-booking" state={{ truck: t.name }} aria-label={`${t.name}, ${t.capacity}. ${t.use}. Get started`}>
              <span className="u-ledger-img"><img src={t.image} alt="" loading="lazy" decoding="async" /></span>
              <strong className="u-ledger-name">{t.name}</strong>
              <span className="u-ledger-cap">{t.capacity}</span>
              <span className="u-ledger-use">{t.use}</span>
              <span className="u-ledger-go"><ArrowUpRight size={20} aria-hidden="true" /></span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- Why: a simple two-column list ---------- */
export function SignBoard({ title = 'Why TruckLink', lead = 'Built to make moving freight simple, safe and clear for everyone involved.' }) {
  return (
    <div className="u-why">
      <header className="hp-head hp-head-light">
        <h2>{title}</h2>
        <p>{lead}</p>
      </header>
      <ul>
        {BENEFITS.map(({ icon: Icon, title: t, text }) => (
          <li key={t}>
            <Icon size={24} aria-hidden="true" />
            <div><h3>{t}</h3><p>{text}</p></div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- Who it is for: full-width rows that fill gold on hover ---------- */
export function RoleRows({ dest }) {
  return (
    <ul className="u-roles">
      {ABOUT.roles.map(({ who, text }) => {
        const target = who === 'Customers' ? '/truck-booking' : who === 'Truck owners' ? '/truck-availability' : '/services';
        return <li key={who}><Link to={target}><b>{who}</b><small>{text}{target === '/services' ? ' (Planned)' : ''}</small><ArrowUpRight size={26} aria-hidden="true" /></Link></li>;
      })}
    </ul>
  );
}

/* ---------- Trust: a rubber stamp and plain rows ---------- */
export function TrustSeal({ dest, title = 'Verified before they start.', lead = ABOUT.mission, cta = true }) {
  const [ref, seen] = useInView(0.35);
  return (
    <div className="u-trust">
      <div className={`u-seal ${seen ? 'is-in' : ''}`} ref={ref} aria-hidden="true">
        <svg viewBox="0 0 240 240" role="presentation">
          <defs><path id="u-ring" d="M120,120 m-90,0 a90,90 0 1,1 180,0 a90,90 0 1,1 -180,0" /></defs>
          <circle cx="120" cy="120" r="114" fill="none" stroke="currentColor" strokeWidth="5" />
          <circle cx="120" cy="120" r="104" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="120" cy="120" r="66" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 5" />
          <text fontSize="15" fontWeight="800" fill="currentColor" letterSpacing="2">
            <textPath href="#u-ring" textLength="552" lengthAdjust="spacing">VERIFIED BEFORE THEY START • MOBILE OTP • KYC CHECKED •</textPath>
          </text>
          <circle cx="120" cy="120" r="46" className="u-seal-core" />
          <path d="M98 121 l16 16 l30 -34" fill="none" stroke="currentColor" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <div className="u-trust-body">
        <h2>{title}</h2>
        <p className="u-trust-lead">{lead}</p>
        <dl>
          {ABOUT.values.map(({ title: t, text }) => <div key={t}><dt>{t}</dt><dd>{text}</dd></div>)}
        </dl>
        {cta && <Link to={dest} className="hp-btn hp-btn-solid hp-btn-lg">Get started <ArrowRight size={18} /></Link>}
      </div>
    </div>
  );
}
