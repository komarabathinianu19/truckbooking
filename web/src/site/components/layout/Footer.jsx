import { Link } from 'react-router-dom';
import { ArrowUpRight, Mail, MapPin, Phone, ArrowRight } from 'lucide-react';
import Logo from './Logo';
import { BRAND } from '@/config/brand';
import { SERVICES } from '@/config/services';
import { AUTH_ROUTES } from '@/config/authRoutes';

export default function Footer() {
  return (
    <footer className="footer tl-footer">
      {/* The former animated road stripe is deliberately removed across all pages. */}
      <div className="container tl-footer__lead">
        <div className="tl-footer__lead-copy">
          <p className="tl-footer__eyebrow"><span aria-hidden="true" /> MOVING BUSINESS FORWARD</p>
          <h2>Every journey starts <em>somewhere.</em></h2>
          <p>Make your next move with confidence.</p>
        </div>
        <Link to={AUTH_ROUTES.register} className="tl-footer__lead-action">Get started <ArrowUpRight size={19} aria-hidden="true" /></Link>
      </div>

      <div className="container footer-grid tl-footer__grid">
        <div className="tl-footer__brand">
          <Logo light />
          <p className="footer-note">{BRAND.tagline}.</p>
          <span className="tl-footer__brand-caption">THE SMARTER WAY TO SHIP.</span>
        </div>
        <nav aria-label="Footer services">
          <h2>Our services</h2>
          {SERVICES.map((s) => <Link key={s.id} to="/services">{s.title}</Link>)}
        </nav>
        <nav aria-label="Footer company">
          <h2>Company</h2>
          <Link to="/about">About us</Link>
          <Link to="/services">Explore services</Link>
          <Link to="/contact">Contact us</Link>
          <Link to={AUTH_ROUTES.login}>Login / Register</Link>
        </nav>
        <div className="tl-footer__contact">
          <h2>Let's connect</h2>
          <a href={`mailto:${BRAND.email}`}><Mail size={16} aria-hidden="true" />{BRAND.email}</a>
          <span><Phone size={16} aria-hidden="true" />{BRAND.phone}</span>
          <span><MapPin size={16} aria-hidden="true" />{BRAND.address}</span>
          <Link className="tl-footer__contact-link" to="/contact">Contact our team <ArrowRight size={15} aria-hidden="true" /></Link>
        </div>
      </div>
      <div className="container footer-base tl-footer__base">
        <span>© {new Date().getFullYear()} {BRAND.name}. All rights reserved.</span>
        <span>Built for the road ahead.</span>
      </div>
    </footer>
  );
}
