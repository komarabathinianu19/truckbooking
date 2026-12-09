import { Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import { byId } from '../../dom';

export default function Layout() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    // Jump to #section links (for example /services#hamali-recruitment); otherwise start at the top.
    const el = hash ? byId(hash.slice(1)) : null;
    if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
    else window.scrollTo(0, 0);
  }, [pathname, hash]);
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Navbar />
      <main id="main"><Outlet /></main>
      <Footer />
    </>
  );
}
