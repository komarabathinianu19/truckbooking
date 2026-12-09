import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import FreightEstimator from './FreightEstimator';
import { AUTH_ROUTES } from '@/config/authRoutes';

// The animated booking journey now lives exclusively inside the hero.
// Keep the existing estimator and its routing independent of the video cycle.
export default function BookingPromo() {
  const { isVerified, isAdmin } = useAuth();
  const bookingRoute = isAdmin ? '/admin' : isVerified ? '/truck-booking' : AUTH_ROUTES.login;
  return (
    <section id="book-in-clicks" className="tl-promo tl-promo--visible tl-promo--estimator" aria-labelledby="tl-promo-title">
      <div className="tl-promo__layout">
        <div className="tl-promo__copy tl-promo__copy--freight">
          <p className="tl-promo__eyebrow"><span /> THE SMARTER WAY TO SHIP</p>
          <h2 id="tl-promo-title">Plan your shipment.<em>Know your cost.</em></h2>
          <p className="tl-promo__headline">FREIGHT ESTIMATES<br /><span>MADE SIMPLE.</span></p>
          <p className="tl-promo__intro">Compare indicative freight costs using your pickup city, drop city and preferred vehicle. Find the right truck for your next shipment.</p>
          <Link to={bookingRoute} className="tl-promo__cta">START BOOKING NOW <ArrowRight size={20} strokeWidth={2.2}/></Link>
          <p className="tl-promo__fineprint"><CheckCircle2 size={14} /> One simple account. One smarter way to move.</p>
        </div>
        <FreightEstimator />
      </div>
    </section>
  );
}
