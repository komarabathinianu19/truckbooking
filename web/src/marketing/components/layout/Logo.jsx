import { Link } from 'react-router-dom';
import { BRAND } from '@/config/brand';

export default function Logo({ light = false }) {
  return (
    <Link to="/" className={`logo ${light ? 'logo-light' : ''}`} aria-label={`${BRAND.name} home`}>
      <svg viewBox="0 0 64 64" width="34" height="34" aria-hidden="true">
        <rect width="64" height="64" rx="14" fill={light ? '#fff' : '#06381A'} />
        <g fill="none" stroke={light ? '#06381A' : '#fff'} strokeWidth="3" strokeLinejoin="round">
          <path d="M12 22h26v20H12zM38 28h9l7 8v6H38z" />
          <circle cx="23" cy="45" r="4.5" fill={light ? '#fff' : '#06381A'} /><circle cx="46" cy="45" r="4.5" fill={light ? '#fff' : '#06381A'} />
        </g>
      </svg>
      <span>{BRAND.name}</span>
    </Link>
  );
}
