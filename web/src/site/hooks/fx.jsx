import { useEffect, useRef, useState } from 'react';
import { byId } from '../dom';

const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/* Returns [ref, seen]. `seen` turns true once the element scrolls into view. */
export function useInView(threshold = 0.18) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduced() || !('IntersectionObserver' in window)) { setOn(true); return; }
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setOn(true), io.disconnect()), { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, on];
}

/* Numbers count up the first time they are seen. Values like "100%" or "24x7" show as they are. */
export function CountUp({ value, duration = 1400 }) {
  const [ref, on] = useInView(0.5);
  const n = /^\d+$/.test(value) ? parseInt(value, 10) : null;
  const [shown, setShown] = useState(n === null || reduced() ? value : '0');
  useEffect(() => {
    if (!on || n === null || reduced()) return;
    let raf;
    const t0 = performance.now();
    const tick = (t) => {
      const p = Math.min((t - t0) / duration, 1);
      setShown(String(Math.round(n * (1 - Math.pow(1 - p, 4)))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [on, n, duration]);
  return <span ref={ref}>{shown}</span>;
}

/* Sets --mx / --my on each child so a CSS glow can follow the cursor. */
export function Spotlight({ className = '', children }) {
  const ref = useRef(null);
  const move = (e) => {
    if (!fine()) return;
    for (const c of ref.current.children) {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', `${e.clientX - r.left}px`);
      c.style.setProperty('--my', `${e.clientY - r.top}px`);
    }
  };
  return <div ref={ref} className={`spot ${className}`} onPointerMove={move}>{children}</div>;
}

/* Sets --p (0..1) on the element while it scrolls through the viewport. */
export function useScrollProgress(ref, { start = 0.8, end = 0.35 } = {}) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const from = vh * start, to = vh * end;
      const p = Math.min(1, Math.max(0, (from - r.top) / (from - to + r.height)));
      el.style.setProperty('--p', reduced() ? '1' : p.toFixed(3));
    };
    const on = () => !raf && (raf = requestAnimationFrame(update));
    update();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, [ref, start, end]);
}

/* Photo that drifts slower than the page. */
export function ParallaxImg({ src, alt = '', className = '', strength = 40 }) {
  const box = useRef(null);
  useEffect(() => {
    const el = box.current;
    if (!el || reduced()) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const c = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
      el.style.setProperty('--py', `${(-c * strength).toFixed(1)}px`);
    };
    const on = () => !raf && (raf = requestAnimationFrame(update));
    update();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, [strength]);
  return (
    <div ref={box} className={`pimg ${className}`} style={{ '--ext': `${strength * 2}px` }}>
      <img src={src} alt={alt} loading="lazy" decoding="async" />
    </div>
  );
}

/* Pulls a single child a few pixels toward the pointer. */
export function Magnetic({ children, strength = 0.28 }) {
  const ref = useRef(null);
  const move = (e) => {
    if (!fine() || reduced()) return;
    const r = ref.current.getBoundingClientRect();
    ref.current.style.transform = `translate(${(e.clientX - (r.left + r.width / 2)) * strength}px, ${(e.clientY - (r.top + r.height / 2)) * strength}px)`;
  };
  const leave = () => { if (ref.current) ref.current.style.transform = ''; };
  return <span ref={ref} className="hp-mag" onPointerMove={move} onPointerLeave={leave}>{children}</span>;
}

/* Sets --cx / --cy on an element so a CSS glow follows the pointer. */
export function usePointerGlow(ref) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !fine() || reduced()) return;
    let raf = 0;
    const move = (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = el.getBoundingClientRect();
        el.style.setProperty('--cx', `${e.clientX - r.left}px`);
        el.style.setProperty('--cy', `${e.clientY - r.top}px`);
      });
    };
    el.addEventListener('pointermove', move);
    return () => { el.removeEventListener('pointermove', move); cancelAnimationFrame(raf); };
  }, [ref]);
}

/* Text whose words light up one by one as you scroll through it. */
export function WordScroll({ text }) {
  const ref = useRef(null);
  const words = text.split(' ');
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduced()) { el.style.setProperty('--p', '1'); return; }
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      el.style.setProperty('--p', Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (vh * 0.55 + r.height * 0.6))).toFixed(3));
    };
    const on = () => !raf && (raf = requestAnimationFrame(update));
    update();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, []);
  return (
    <p ref={ref} className="hp-words" style={{ '--n': words.length }}>
      {words.map((w, i) => <span key={i} style={{ '--i': i }}>{w} </span>)}
    </p>
  );
}

/* Drag-to-scroll for a horizontal track (mouse). Touch keeps native scrolling. */
export function useDragScroll(ref) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let down = false, sx = 0, sl = 0, moved = false;
    const pd = (e) => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = el.scrollLeft; el.classList.add('is-drag'); };
    const pm = (e) => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 4) moved = true; el.scrollLeft = sl - dx; };
    const pu = () => { down = false; el.classList.remove('is-drag'); };
    const click = (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } };
    el.addEventListener('pointerdown', pd);
    window.addEventListener('pointermove', pm);
    window.addEventListener('pointerup', pu);
    el.addEventListener('click', click, true);
    return () => {
      el.removeEventListener('pointerdown', pd);
      window.removeEventListener('pointermove', pm);
      window.removeEventListener('pointerup', pu);
      el.removeEventListener('click', click, true);
    };
  }, [ref]);
}

export function scrollToId(id) {
  const el = byId(id);
  if (el) el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
}
