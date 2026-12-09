// Photos live in src/assets/images. Replace a file (same name) to change a photo.
import booking from '@/assets/images/svc-trucks-booking.webp';
import availability from '@/assets/images/svc-trucks-availability.webp';
import drivers from '@/assets/images/svc-drivers-jobs.webp';
import hamali from '@/assets/images/svc-hamali-service.webp';
import agent from '@/assets/images/svc-agent-login.webp';
import about from '@/assets/images/about-team.webp';
import banner from '@/assets/images/hero-slide-1.webp';
import mini from '@/assets/images/truck-mini.webp';
import pickup from '@/assets/images/truck-pickup.webp';
import open from '@/assets/images/truck-open.webp';
import container from '@/assets/images/truck-container.webp';
import trailer from '@/assets/images/truck-trailer.webp';
import tanker from '@/assets/images/truck-tanker.webp';

export const IMG = {
  services: { 'truck-booking': booking, 'truck-availability': availability, 'full-load': banner, 'driver-recruitment': drivers, 'hamali-recruitment': hamali, 'agent-services': agent },
  about, banner,
  heroSlides: [banner, trailer, container],
  trucks: { mini, pickup, open, container, trailer, tanker },
};
