import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import Logo from './Logo';
import Button from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';
import { AUTH_ROUTES } from '@/config/authRoutes';

const LINKS = [['/', 'Home'], ['/about', 'About us'], ['/services', 'Services'], ['/contact', 'Contact us']];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  const { user, isAdmin } = useAuth();
  const { pathname } = useLocation();
  const home = pathname === '/';
  const close = () => setOpen(false);

  // Scroll progress bar and the "solid" state once the page moves.
  useEffect(() => {
    const root = document.documentElement;
    const on = () => {
      setSolid(window.scrollY > 24);
      const h = document.body.scrollHeight - window.innerHeight;
      root.style.setProperty('--scroll', h > 0 ? String(window.scrollY / h) : '0');
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); };
  }, [pathname]);

  return (
    <header className={`nav ${home ? 'nav-home' : ''} ${solid ? 'nav-solid' : ''}`}>
      <div className="scroll-bar" aria-hidden="true" />
      <div className="container nav-inner">
        <Logo />
        <button className="nav-toggle" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="nav-menu" aria-label={open ? 'Close menu' : 'Open menu'}>
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
        <nav id="nav-menu" className={`nav-menu ${open ? 'open' : ''}`} aria-label="Main">
          {LINKS.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === '/'} onClick={close} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>{label}</NavLink>
          ))}
          <div className="nav-cta">
            {user ? (
              <>
                <Button variant="secondary" to={isAdmin ? '/admin' : '/home'} onClick={close}>{isAdmin ? 'Admin' : 'Open app'}</Button>
                {!isAdmin && <Button variant="ghost" to="/profile" onClick={close}>Profile</Button>}
              </>
            ) : (
              <Button to={AUTH_ROUTES.login} onClick={close}>Login / Register</Button>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
