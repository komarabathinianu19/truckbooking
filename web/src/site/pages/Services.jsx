import PageHeader from '@/components/ui/PageHeader';
import Button from '@/components/ui/Button';
import Faq from '@/components/home/Faq';
import ServiceShowcase from '@/components/home/ServiceShowcase';
import { FleetLedger, useDest } from '@/components/home/Sections';
import { FAQS } from '@/config/siteContent';
import { AUTH_ROUTES } from '@/config/authRoutes';

export default function Services() {
  const dest = useDest();
  return (
    <div className="container page u">
      <PageHeader title="Services">Six services on one account. Sign in, choose one, and we ask only what that service needs.</PageHeader>

      <ServiceShowcase detailed />

      <section className="u-block">
        <div className="u-panel u-dark">
          <header className="hp-head">
            <h2>Truck types you can book or list</h2>
            <p>Used in Truck Booking and Truck Availability.</p>
          </header>
          <FleetLedger dest={dest} />
        </div>
      </section>

      <section className="section-block faq-wrap">
        <div className="section-head"><h2>Service questions</h2></div>
        <Faq items={FAQS.slice(2, 8)} />
      </section>

      <div className="center-cta"><Button size="lg" to={AUTH_ROUTES.login}>Login / Register to choose a service</Button></div>
    </div>
  );
}
