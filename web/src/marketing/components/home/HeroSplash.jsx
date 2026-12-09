import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SPLASH_DURATION_MS } from './heroCycle';

// Each new cycle remounts the stage, restarting its text reveals exactly once.
// Keep the completed stage mounted during the crossfade back to the video.
export default function HeroSplash({ active, cycle, onComplete, bookingRoute }) {
  return (
    <div className={`tl-splash ${active ? 'is-active' : ''}`} aria-hidden={!active} inert={active ? undefined : ''}>
      {cycle > 0 && (
        <div
          key={cycle}
          className="tl-splash-stage"
          style={{ '--tl-splash-duration': `${SPLASH_DURATION_MS}ms` }}
          onAnimationEnd={event => {
            if (active && event.target === event.currentTarget && event.animationName === 'tl-splash-clock') {
              onComplete(cycle);
            }
          }}
        >
          <div className="tl-splash-aura" aria-hidden="true" />
          <div className="tl-splash-copy">
            <p className="tl-splash-kicker"><span aria-hidden="true" /> TRUCKLINK / THE SMARTER WAY TO SHIP <span aria-hidden="true" /></p>
            <h2>
              <span className="tl-splash-mask"><span className="tl-splash-reveal">NEED A TRUCK</span></span>
              <span className="tl-splash-mask"><em className="tl-splash-reveal">FOR YOUR LOADS?</em></span>
            </h2>
            <div className="tl-splash-rule" aria-hidden="true" />
            <h3>BOOK YOUR TRUCK IN JUST A FEW CLICKS.</h3>
            <p className="tl-splash-intro">Your loads. Your truck. Your convenience. Everything made simple with TruckLink.</p>
            <div className="tl-splash-action">
              <Link className="tl-video-hero__button tl-video-hero__button--main tl-splash-cta" to={bookingRoute} tabIndex={active ? undefined : -1}>
                START BOOKING NOW <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
