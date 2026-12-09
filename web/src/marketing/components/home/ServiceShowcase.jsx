import { Check, ArrowRight } from 'lucide-react';
import Button from '@/components/ui/Button';
import { SERVICES, servicePath } from '@/config/services';
import { SERVICE_DETAILS } from '@/config/siteContent';
import { IMG } from '@/config/images';

// One alternating image/text row per service. `detailed` adds the steps and "what you need" lists.
export default function ServiceShowcase({ detailed = false }) {
  return (
    <div className="showcase">
      {SERVICES.map((s, i) => {
        const d = SERVICE_DETAILS[s.id];
        return (
          <article key={s.id} id={s.id} className={`show-row ${i % 2 ? 'flip' : ''}`} style={{ '--tint': s.tint, '--accent': s.accent }}>
            <div className="show-media">
              <img src={IMG.services[s.id]} alt={`${s.title} on TruckLink`} loading="lazy" width="1200" height="675" />
              <span className="show-emoji" aria-hidden="true">{s.emoji}</span>
            </div>
            <div className="show-text">
              <p className="show-tag">{String(i + 1).padStart(2, '0')} · {s.audience}</p>
              <h3>{d.heading}</h3>
              <p className="show-lead">{d.text}</p>
              <ul className="ticks">{d.bullets.map((b) => <li key={b}><Check size={16} aria-hidden="true" />{b}</li>)}</ul>
              {detailed && (
                <div className="show-detail">
                  <div>
                    <h4>How it works</h4>
                    <ol className="mini-steps">{d.steps.map((st) => <li key={st}>{st}</li>)}</ol>
                  </div>
                  <div>
                    <h4>{d.askLabel}</h4>
                    <ul className="ticks small">{d.ask.map((a) => <li key={a}><Check size={14} aria-hidden="true" />{a}</li>)}</ul>
                    <p className="show-for"><strong>Best for:</strong> {d.forWho}</p>
                  </div>
                </div>
              )}
              {servicePath(s.id) ? <Button to={servicePath(s.id)} className="show-cta">{s.title}: get started <ArrowRight size={16} aria-hidden="true" /></Button> : <p className="show-cta" role="status">Coming soon — not available in the current app.</p>}
            </div>
          </article>
        );
      })}
    </div>
  );
}
