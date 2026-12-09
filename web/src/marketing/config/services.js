import { Truck, CalendarClock, Contact, Boxes, Handshake, PackageCheck } from 'lucide-react';
import { ROLES } from './roles';

// `emoji` and `tint` drive the premium role cards. `icon` is kept for small UI spots (home page, lists).
export const SERVICES = [
  {
    id: 'truck-booking', cta: 'Book a truck', title: 'Truck Booking', role: ROLES.CUSTOMER, audience: 'For customers',
    icon: Truck, emoji: '🚛', tint: '#E3EEFF', accent: '#2f6df0',
    summary: 'Need goods moved? Tell us where from, where to, and what you are sending.',
    points: ['Pickup and delivery in one form', 'Choose the truck type you need'],
  },
  {
    id: 'truck-availability', cta: 'Add a truck', title: 'Truck Availability', role: ROLES.OWNER, audience: 'For truck owners',
    icon: CalendarClock, emoji: '🛻', tint: '#DDF8EE', accent: '#0f8f6a',
    summary: 'List an empty truck with its location and date so loads find you.',
    points: ['Add photos and capacity', 'Set your price per km'],
  },
  {
    id: 'full-load', cta: 'Post a load', title: 'Full Load', role: ROLES.COMPANY, audience: 'For companies',
    icon: PackageCheck, emoji: '📦', tint: '#FFF1CF', accent: '#a86a00',
    summary: 'Post a full truck load with your offer. Every truck owner is alerted and the first to accept is matched with you.',
    points: ['One post alerts all truck owners', 'You deal directly with the owner who accepts'],
  },
  {
    id: 'driver-recruitment', cta: 'Find or post jobs', title: 'Driver Recruitment', role: ROLES.DRIVER, audience: 'For drivers and owners',
    icon: Contact, emoji: '🪪', tint: '#EFE6FF', accent: '#7440d6',
    summary: 'Find driving jobs for one trip, a week or a month, or post a job when you need a driver for any vehicle.',
    points: ['Find jobs and apply', 'Post a job and hire a driver'],
  },
  {
    id: 'hamali-recruitment', cta: 'Find or post work', title: 'Hamali Recruitment', role: ROLES.WORKER, audience: 'For hamali workers and owners',
    icon: Boxes, emoji: '🦺', tint: '#FFE8D6', accent: '#c4560f',
    summary: 'Find loading and unloading work paid per day or per hour, or post work when you need hamali workers.',
    points: ['Find work and accept it', 'Post work by the day or hour'],
  },
  {
    id: 'agent-services', cta: 'Register', title: 'Agent Services', role: ROLES.AGENT, audience: 'For agents',
    icon: Handshake, emoji: '🤝', tint: '#FFE3F0', accent: '#c2306f',
    summary: 'Connect customers and truck owners in your area as a registered agent.',
    points: ['Individual or business', 'Paid by bank or UPI'],
  },
];

export const servicePath = id => ({'truck-booking':'/truck-booking','truck-availability':'/truck-availability'})[id] || null;
export const getService = (id) => SERVICES.find((s) => s.id === id);
