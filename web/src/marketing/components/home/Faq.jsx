import { useState } from 'react';
import { Plus } from 'lucide-react';

export default function Faq({ items }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="faq">
      {items.map((it, i) => (
        <div key={it.q} className={`faq-item ${open === i ? 'open' : ''}`}>
          <h3>
            <button type="button" aria-expanded={open === i} aria-controls={`faq-${i}`} onClick={() => setOpen(open === i ? -1 : i)}>
              <span>{it.q}</span><Plus size={20} aria-hidden="true" />
            </button>
          </h3>
          <div id={`faq-${i}`} className="faq-body" role="region"><p>{it.a}</p></div>
        </div>
      ))}
    </div>
  );
}
