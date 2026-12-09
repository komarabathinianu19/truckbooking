import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Outlet } from 'react-router-dom';
import '@fontsource-variable/bricolage-grotesque/wdth.css';
import '@fontsource-variable/manrope';
import '@fontsource-variable/playfair-display/wght.css';
import Layout from './components/layout/Layout';
import base from './styles/base.css?inline';
import components from './styles/components.css?inline';
import pages from './styles/pages.css?inline';
import flow from './styles/flow.css?inline';
import content from './styles/content.css?inline';
import home from './styles/home.css?inline';
import premium from './styles/premium.css?inline';
import light from './styles/light.css?inline';
import unique from './styles/unique.css?inline';
import premiumHero from './styles/premium-hero.css?inline';
import videoPromo from './styles/trucklink-video-promo.css?inline';
import cinematic from './styles/cinematic.css?inline';
import refinement from './styles/trucklink-premium-refinement.css?inline';
import estimator from './styles/trucklink-estimator.css?inline';
import ultra from './styles/trucklink-ultra-premium.css?inline';

// The marketing website keeps its own stylesheet (about 250 KB, written for a whole page), so it is drawn
// inside a shadow root. TruckHive's Tailwind styles cannot change the site and the site's styles cannot
// leak into the app. In a shadow root :root, html and body match nothing, so they become :host.
const toHost = (css) => css.replace(/(^|[,{}\s])(?:html|body|:root)(?=[\s,{.:#[>+~]|$)/g, '$1:host');
const SITE_CSS = toHost([base, components, pages, flow, content, home, premium, light, unique, premiumHero, videoPromo, cinematic, refinement, estimator, ultra].join('\n'))
  + '\n:host{display:block;min-height:100vh}';

export default function SiteShell() {
  const hostRef = useRef(null);
  const [root, setRoot] = useState(null);

  useLayoutEffect(() => {
    const host = hostRef.current;
    setRoot(host.shadowRoot || host.attachShadow({ mode: 'open' }));
  }, []);

  // #section links do not scroll across a shadow boundary by themselves, so handle them here.
  useLayoutEffect(() => {
    if (!root) return undefined;
    const onClick = (e) => {
      const a = e.target.closest?.('a[href^="#"]');
      const id = a?.getAttribute('href').slice(1);
      const el = id && root.getElementById(id);
      if (!el) return;
      e.preventDefault();
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (el.tabIndex < 0 && !el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
      el.focus({ preventScroll: true });
    };
    root.addEventListener('click', onClick);
    return () => root.removeEventListener('click', onClick);
  }, [root]);

  return (
    <div ref={hostRef} data-site-host>
      {root && createPortal(<><style>{SITE_CSS}</style><Layout /></>, root)}
    </div>
  );
}
