import { useEffect, useState } from 'react';
import { BRAND } from '@/config/brand';

// Same sequence as the reference video: one dot appears, grows into the mark piece by piece,
// a loading line fades in underneath, then the whole screen crossfades into the site.
// The mark here is a truck. Total time is about 3.6 seconds, shown once per browser session.
export default function TruckSplash({ onDone }) {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t1 = setTimeout(() => setLeaving(true), reduce ? 500 : 3200);
    const t2 = setTimeout(onDone, reduce ? 800 : 3800);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [onDone]);

  return (
    <div className={`splash ${leaving ? 'splash-leave' : ''}`} role="status" aria-label={`${BRAND.name} is loading`}>
      <svg className="splash-truck" viewBox="0 0 240 140" fill="none" aria-hidden="true">
        {/* 1. the dot */}
        <circle className="sp-dot" cx="117" cy="118" r="4" />
        {/* 2. the road grows out of the dot */}
        <path className="sp-road" d="M18 118 H222" pathLength="1" />
        <g className="sp-truck">
          {/* 3. trailer body, then 4. cab */}
          <path className="sp-draw sp-box" d="M48 46 H142 V102 H48 Z" pathLength="1" />
          <path className="sp-fill sp-box-fill" d="M48 46 H142 V102 H48 Z" />
          <path className="sp-draw sp-cab" d="M146 60 H170 L190 82 V102 H146 Z" pathLength="1" />
          <path className="sp-fill sp-cab-fill" d="M146 60 H170 L190 82 V102 H146 Z" />
          <path className="sp-window" d="M154 67 H167 L178 82 H154 Z" />
          <path className="sp-stripe" d="M58 80 H132" />
          {/* 5. wheels pop in */}
          <g className="sp-wheel sp-w1"><circle cx="76" cy="106" r="11" /><circle className="hub" cx="76" cy="106" r="4" /></g>
          <g className="sp-wheel sp-w2"><circle cx="112" cy="106" r="11" /><circle className="hub" cx="112" cy="106" r="4" /></g>
          <g className="sp-wheel sp-w3"><circle cx="170" cy="106" r="11" /><circle className="hub" cx="170" cy="106" r="4" /></g>
          {/* 6. headlight */}
          <path className="sp-beam" d="M192 90 L232 78 V104 Z" />
          <rect className="sp-lamp" x="187" y="88" width="5" height="7" rx="1.5" />
        </g>
        <g className="sp-speed">
          <path d="M8 70 H34" /><path d="M16 84 H40" /><path d="M10 98 H30" />
        </g>
      </svg>
      <p className="splash-text">Getting your freight moving</p>
    </div>
  );
}
