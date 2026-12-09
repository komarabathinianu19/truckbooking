import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, ArrowDown, Pause, Play, Plus } from 'lucide-react';
import { BRAND } from '@/config/brand';
import { STATS, FAQS } from '@/config/siteContent';
import { ServiceIndex, RoadSteps, FleetLedger, SignBoard, RoleRows, TrustSeal, useDest } from '@/components/home/Sections';
import HeroSplash from '@/components/home/HeroSplash';
import { createHeroCycle, INITIAL_HERO_STATE } from '@/components/home/heroCycle';
import BookingPromo from '@/components/home/BookingPromo';
import { CountUp, Magnetic, WordScroll, scrollToId } from '@/hooks/fx';
import { useAuth } from '@/context/AuthContext';
import { AUTH_ROUTES } from '@/config/authRoutes';

const HERO_VIDEO = '/assets/videos/trucklink-advertisement-cropped.mp4';
const MANIFESTO = 'One verified platform for everyone who moves, loads, drives or hires freight.';

function Hero({ ready = true }) {
  const { isVerified, isAdmin } = useAuth();
  const bookingRoute = isAdmin ? '/admin' : isVerified ? '/truck-booking' : AUTH_ROUTES.login;
  const videoRef = useRef(null);
  const controller = useRef(null);
  const [playback, setPlayback] = useState(INITIAL_HERO_STATE);
  const { phase, cycle, isPlaying, videoFailed } = playback;
  const splash = phase === 'splashPlaying' || phase === 'replaying';
  const label = isPlaying ? 'Pause video' : 'Play video';
  useEffect(() => {
    if (!ready || !videoRef.current) return;
    const player = createHeroCycle(videoRef.current, setPlayback);
    controller.current = player;
    player.start();
    return () => { player.dispose(); controller.current = null; };
  }, [ready]);
  const handleTogglePlayback = () => controller.current?.toggle();
  const finishSplash = run => controller.current?.finishSplash(run);

  return (
    <section className={`tl-video-hero ${splash ? 'tl-video-hero--splash' : ''}`} aria-label="TruckLink introduction" data-phase={phase}>
      <video
        ref={videoRef}
        className="tl-video-hero__media"
        src={HERO_VIDEO}
        autoPlay={ready}
        loop={false}
        controls={false}
        muted
        playsInline
        preload="auto"
        disablePictureInPicture
      >
        Your browser does not support HTML5 video. You can still use the TruckLink booking service below.
      </video>
      <div className="tl-video-hero__shade" aria-hidden="true" />
      <div className="tl-video-hero__inner" aria-hidden={splash} inert={splash ? '' : undefined}>
        <div className="tl-video-hero__copy">
          <p className="tl-video-hero__kicker"><span /> TRUCKLINK / YOUR LOGISTICS PARTNER</p>
          <h1 id="tl-video-hero-title">Move Your<br/>Business <em>Forward.</em></h1>
          <p className="tl-video-hero__lead">Reliable Truck Booking. Seamless Transportation. On-Time Delivery.</p>
          <div className="tl-video-hero__buttons">
            <Link to={bookingRoute} className="tl-video-hero__button tl-video-hero__button--main">Book a Truck <ArrowRight size={18}/></Link>
            <Link to="/services" className="tl-video-hero__button tl-video-hero__button--secondary">Explore Services <ArrowRight size={18}/></Link>
          </div>
        </div>
        {videoFailed && <p className="tl-video-hero__error" role="status">The video could not be played. You can still book a truck using the links above.</p>}
      </div>

      <HeroSplash active={splash} cycle={cycle} onComplete={finishSplash} bookingRoute={bookingRoute} />
      <div className="tl-video-hero__foot" aria-hidden={splash} inert={splash ? '' : undefined}>
        <a href="#book-in-clicks" className="tl-video-hero__discover">Estimate your freight cost <ArrowDown size={16}/></a>
        {!videoFailed && (
          <button type="button" className="tl-video-hero__playback" onClick={handleTogglePlayback} aria-label={label} title={label}>
            {isPlaying ? <Pause size={20} fill="currentColor"/> : <Play size={20} fill="currentColor"/>}
            <span>{label}</span>
          </button>
        )}
      </div>
    </section>
  );
}

/* ---------- Manifesto + numbers ---------- */
function Manifesto() {
  return (
    <section className="hp-man" id="about">
      <div className="hp-wrap">
        <WordScroll text={MANIFESTO} />
        <div className="hp-man-foot">
          <p>{BRAND.name} puts customers, truck owners, companies, drivers, hamali workers and agents on one login, with KYC-checked partners and a clear approval status for every application.</p>
          <dl className="hp-nums">
            {STATS.map((s) => <div key={s.label}><dt><CountUp value={s.value} /></dt><dd>{s.label}</dd></div>)}
          </dl>
        </div>
      </div>
    </section>
  );
}

/* ---------- Services ---------- */
function Services() {
  const dest = useDest();
  return (
    <section className="u-sec u-mint" id="services">
      <div className="hp-wrap">
        <header className="hp-head hp-head-light">
          <h2>Six services. One login.</h2>
          <p>Pick what you need. Every service works from the same account.</p>
        </header>
        <ServiceIndex dest={dest} />
      </div>
    </section>
  );
}

/* ---------- How the app works ---------- */
function HowItWorks() {
  return (
    <section className="u-sec u-white" id="how">
      <div className="hp-wrap">
        <header className="hp-head hp-head-light">
          <h2>How the app works</h2>
          <p>Set up once, then use it whenever you need.</p>
        </header>
        <RoadSteps />
      </div>
    </section>
  );
}

/* ---------- Trucks ---------- */
function Fleet() {
  const dest = useDest();
  return (
    <section className="u-sec u-dark" id="trucks">
      <div className="hp-wrap">
        <header className="hp-head">
          <h2>A truck for every load.</h2>
          <p>Choose a truck type to get started. You go to login, or straight to your dashboard if you are already signed in.</p>
        </header>
        <FleetLedger dest={dest} />
      </div>
    </section>
  );
}

/* ---------- Why TruckLink ---------- */
function Why() {
  return (
    <section className="u-sec u-white" id="why">
      <div className="hp-wrap"><SignBoard /></div>
    </section>
  );
}

/* ---------- Who it is for ---------- */
function Who() {
  const dest = useDest();
  return (
    <section className="u-sec u-mint" id="who">
      <div className="hp-wrap u-who">
        <header className="hp-head hp-head-light">
          <h2>Built for everyone in the chain.</h2>
          <p>One platform, six kinds of people. Choose yours and get started.</p>
        </header>
        <RoleRows dest={dest} />
      </div>
    </section>
  );
}

/* ---------- Trust ---------- */
function Trust() {
  const dest = useDest();
  return (
    <section className="u-sec u-white" id="trust">
      <div className="hp-wrap"><TrustSeal dest={dest} /></div>
    </section>
  );
}

/* ---------- Closing CTA ---------- */
function Closer() {
  return (
    <section className="hp-cta u-cta">
      <div className="hp-wrap hp-cta-in">
        <h2>Ready to move?</h2>
        <p>Create your account with your mobile number. It takes a minute.</p>
        <Magnetic><Link to={AUTH_ROUTES.login} className="hp-btn hp-btn-solid hp-btn-lg">Login / Register <ArrowRight size={18} /></Link></Magnetic>
      </div>
    </section>
  );
}

/* ---------- FAQ ---------- */
function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <section className="hp-faq" id="faq">
      <div className="hp-wrap hp-faq-grid">
        <header className="hp-head hp-head-light">
          <h2>Questions, answered.</h2>
          <p>Still unsure? <Link className="hp-inline" to="/contact">Write to us</Link>.</p>
        </header>
        <div className="hp-acc">
          {FAQS.slice(0, 6).map((f, i) => {
            const on = open === i;
            return (
              <div key={f.q} className={`hp-acc-item ${on ? 'on' : ''}`}>
                <h3>
                  <button type="button" aria-expanded={on} aria-controls={`faq-${i}`} onClick={() => setOpen(on ? -1 : i)}>
                    {f.q}<Plus size={22} aria-hidden="true" />
                  </button>
                </h3>
                <div className="hp-acc-body" id={`faq-${i}`} role="region"><div><p>{f.a}</p></div></div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default function Home({ heroReady = true }) {
  const { state } = useLocation();
  useEffect(() => { if (state?.scrollTo) setTimeout(() => scrollToId(state.scrollTo), 60); }, [state]);
  return (
    <div className="hp">
      <Hero ready={heroReady} />
      <BookingPromo />
      <Manifesto />
      <Services />
      <HowItWorks />
      <Fleet />
      <Why />
      <Who />
      <Trust />
      <Closer />
      <Faq />
    </div>
  );
}
