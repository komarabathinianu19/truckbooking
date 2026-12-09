const PUBLIC_PATHS = new Set(['/', '/about', '/services', '/contact']);
const ALLOWED = new Set(['/home','/truck-booking','/truck-availability','/profile','/profile/verify','/profile/verify/automatic','/profile/verify/manual','/profile/verify/manual/continue','/profile/verify/aadhaar','/profile/verify/otp','/profile/verify/review','/profile/verify/success']);
export const isPublicPath = path => PUBLIC_PATHS.has(path.replace(/\/+$/, '').toLowerCase() || '/');
export const safeDestination = path => ALLOWED.has(path) ? path : '/home';
export const readDestination = search => safeDestination(new URLSearchParams(search).get('returnTo'));
export const authPath = (path, destination) => `${path}?returnTo=${encodeURIComponent(safeDestination(destination))}`;
