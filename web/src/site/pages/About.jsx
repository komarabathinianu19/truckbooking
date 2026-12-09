import { Target } from 'lucide-react';
import PageHeader from '@/components/ui/PageHeader';
import Button from '@/components/ui/Button';
import { BRAND } from '@/config/brand';
import { IMG } from '@/config/images';
import { ABOUT, STATS } from '@/config/siteContent';
import { RoleRows, TrustSeal, SignBoard, useDest } from '@/components/home/Sections';
import { AUTH_ROUTES } from '@/config/authRoutes';

export default function About() {
  const dest = useDest();
  return (
    <div className="container page u">
      <PageHeader title={`About ${BRAND.name}`}>
        Moving goods in India depends on many people working together. We give each of them one trusted place to find the others.
      </PageHeader>

      <div className="about-top">
        <div className="prose">{ABOUT.story.map((p) => <p key={p}>{p}</p>)}</div>
        <img src={IMG.about} alt="Trucks, boxes and a verified-shield symbol" loading="lazy" width="1000" height="1180" />
      </div>

      <p className="mission"><Target size={24} aria-hidden="true" /><span><strong>Our mission.</strong> {ABOUT.mission}</span></p>

      <dl className="stats stats-flat">{STATS.map((s) => <div key={s.label}><dt>{s.value}</dt><dd>{s.label}</dd></div>)}</dl>

      <section className="u-block">
        <div className="section-head"><h2>Who {BRAND.name} is for</h2><p>Six services, six kinds of people.</p></div>
        <RoleRows dest={dest} />
      </section>

      <section className="u-block">
        <TrustSeal dest={dest} title="What we stand for" lead="Three promises we keep for everyone on the platform." cta={false} />
      </section>

      <section className="u-block">
        <SignBoard title="Why people choose us" lead="Simple, safe and clear for everyone involved in moving freight." />
      </section>

      <div className="center-cta"><Button size="lg" to={AUTH_ROUTES.register}>Create your account</Button></div>
    </div>
  );
}
