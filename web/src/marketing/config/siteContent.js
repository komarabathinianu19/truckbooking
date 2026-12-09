// All marketing text for the public pages. Edit here; the pages just render it.
// Only the six TruckLink services are covered.
import { Smartphone, ListChecks, UserCheck, BadgeCheck, MapPinned, IndianRupee, Lock, Headset, Zap, Users, ShieldCheck, Scale } from 'lucide-react';
import { IMG } from './images';

export const STATS = [
  { value: '2', label: 'Services available now' },
  { value: '4', label: 'Additional services planned' },
  { value: '1', label: 'Shared account' },
  { value: '24x7', label: 'Online access' },
];

export const HOW_IT_WORKS = [
  { icon: Smartphone, title: 'Sign up and authenticate', text: 'Use your TruckHive account to sign in. Complete identity verification where required.' },
  { icon: ListChecks, title: 'Choose your role', text: 'Choose Truck Booking or Truck Availability. Other services are planned.' },
  { icon: UserCheck, title: 'Fill the required details', text: 'Complete the short service form and any required documents for approval.' },
  { icon: BadgeCheck, title: 'Use the app as you need', text: 'Book trucks or list availability using the current app.' },
];

// Detailed content for each of the six services, keyed by service id (see config/services.js).
export const SERVICE_DETAILS = {
  'truck-booking': {
    tagline: 'Book a truck in minutes',
    heading: 'Move your goods without the phone calls',
    text: 'Tell us where your goods are going, what they are and when they should leave. We take the details to the right trucks so you are not chasing middlemen.',
    bullets: ['Pickup, destination and goods details in one form', 'Choose the truck type that suits your load', 'Clear weight and date so owners can plan'],
    steps: ['Enter trip details', 'Pick a truck type', 'Confirm your booking', 'Follow it to delivery'],
    forWho: 'Businesses, shops, factories and individuals who need goods moved by road.',
    askLabel: 'What you need ready',
    ask: ['Pickup and destination', 'Goods details and weight', 'Truck type', 'Pickup date'],
  },
  'truck-availability': {
    tagline: 'Put your empty truck to work',
    heading: 'List an empty truck and let loads find you',
    text: 'Truck owners and companies post a truck with its location, capacity, date and expected price. Customers and agents see what is free on their route and get in touch.',
    bullets: ['Add photos, capacity and truck number', 'Set your price per km', 'Choose the date your truck is free'],
    steps: ['Add your truck details', 'Upload clear photos', 'Set date and price', 'Receive load enquiries'],
    forWho: 'Truck owners, fleet operators and transport companies with trucks that run empty between trips.',
    askLabel: 'What you need ready',
    ask: ['Owner or company name', 'Truck number and type', 'Capacity and photos', 'Location, date and price'],
  },
  'full-load': {
    tagline: 'One post, every truck owner alerted',
    heading: 'Post a full load and get a truck owner fast',
    text: 'A company registers with its mobile number and KYC, posts the load and the amount it offers, and every truck owner is alerted at once. The first owner who accepts is matched with you, and the deal is between the two of you.',
    bullets: ['Post pickup, destination, weight and your offer once', 'All truck owners get the alert together', 'The owner who accepts deals directly with you'],
    steps: ['Register with mobile and KYC', 'Post your load and amount', 'Truck owners get an alert', 'First owner to accept is matched'],
    forWho: 'Companies, factories and traders that move full truck loads and want a truck quickly.',
    askLabel: 'What you need ready',
    ask: ['Company and contact person', 'Pickup, destination and goods', 'Weight, truck type and date', 'The amount you offer'],
  },
  'driver-recruitment': {
    tagline: 'Driver jobs for every vehicle',
    heading: 'Find a driving job, or post one and hire a driver',
    text: 'Owners and companies post a driver job for any vehicle: a single trip, weekly work or a monthly job, with the pay they offer. Drivers with a profile browse the open jobs, apply, and the owner hires from the applicants.',
    bullets: ['Post a job for a truck, tempo, bus, car or any other vehicle', 'Choose one trip, weekly or monthly work', 'Drivers apply and the owner hires one'],
    steps: ['Drivers create a profile', 'Owners post a job and the pay', 'Drivers find jobs and apply', 'The owner hires and contacts are shared'],
    forWho: 'Truck and heavy-vehicle drivers looking for work, and owners or companies who need a reliable driver.',
    askLabel: 'What you need ready',
    ask: ['Drivers: licence number, type and expiry', 'Drivers: experience and preferred location', 'Owners: vehicle, route or work place and dates', 'Owners: the pay you offer'],
  },
  'hamali-recruitment': {
    tagline: 'Hamali work by the day or the hour',
    heading: 'Find hamali work, or post work and get workers',
    text: 'Owners and customers post loading, unloading or shifting work and say if they pay by the day or by the hour. Hamali workers who have confirmed their name, phone number and location see the open work and accept the work they want. The workers who accept are confirmed and the contacts are shared.',
    bullets: ['Post work paid per day or per hour', 'Say how many workers you need', 'Workers accept the work that suits them'],
    steps: ['Workers confirm their details', 'Owners post the work and the rate', 'Workers find work and accept it', 'Contacts are shared once accepted'],
    forWho: 'Hamali workers and crews who load and unload trucks, and owners or customers who need dependable labour.',
    askLabel: 'What you need ready',
    ask: ['Workers: your name and phone number', 'Workers: your current location', 'Owners: work place, date and start time', 'Owners: the pay per day or per hour and workers needed'],
  },
  'agent-services': {
    tagline: 'Earn by connecting customers and trucks',
    heading: 'Become a TruckLink agent in your area',
    text: 'Agents help customers who do not use the app. Register as an individual or a business, tell us where you operate, and choose how you want to be paid.',
    bullets: ['Register as an individual or a business', 'Cover the areas and cities you know', 'Get paid by bank transfer or UPI'],
    steps: ['Register and verify KYC', 'Set your operating area', 'Help customers book', 'Receive your payout'],
    forWho: 'Brokers, transport agents and small businesses who already work with shippers and truck owners.',
    askLabel: 'What you need ready',
    ask: ['Name or business name', 'Individual or business', 'Operating location', 'Preferred payout method'],
  },
};

export const TRUCK_TYPES = [
  { name: 'Mini Truck', image: IMG.trucks.mini, capacity: 'Up to ~1 ton', use: 'Local deliveries, small shops' },
  { name: 'Pickup', image: IMG.trucks.pickup, capacity: '~1.5 – 2 tons', use: 'Within the city and nearby towns' },
  { name: 'Open Truck', image: IMG.trucks.open, capacity: '~6 – 10 tons', use: 'Construction material, bulk goods' },
  { name: 'Closed Container', image: IMG.trucks.container, capacity: '~7 – 9 tons', use: 'Goods that need protection' },
  { name: 'Trailer', image: IMG.trucks.trailer, capacity: '~20 – 40 tons', use: 'Heavy, long-distance cargo' },
  { name: 'Tanker', image: IMG.trucks.tanker, capacity: 'Varies', use: 'Liquids and chemicals' },
];

export const BENEFITS = [
  { icon: BadgeCheck, title: 'Verified users', text: 'Mobile OTP and profile verification are handled by the existing account flow.' },
  { icon: Scale, title: 'Clear approvals', text: 'KYC proves who you are. A separate admin review approves your role, and you see both statuses.' },
  { icon: IndianRupee, title: 'Prices you set or see up front', text: 'Owners set their price, workers the pay they accept, drivers their salary. No hidden layers.' },
  { icon: Lock, title: 'Secure login', text: 'Sign in through the shared account service used by the website and mobile app.' },
  { icon: Zap, title: 'Quick matching', text: 'Trucks, drivers and labour are easier to find when everyone is on one platform.' },
  { icon: Users, title: 'Built for every role', text: 'Customers, truck owners, drivers, hamali workers and agents each get their own form.' },
  { icon: MapPinned, title: 'Local by design', text: 'Every service asks for your location so you meet people on your own routes.' },
  { icon: Smartphone, title: 'Mobile first', text: 'Designed for phones and works on any screen size.' },
  { icon: Headset, title: 'Help when you need it', text: 'Write to our team any time about booking, listing or joining.' },
];

export const FAQS = [
  { q: 'What is TruckLink?', a: 'TruckLink is the public website for TruckHive. Truck Booking and Truck Availability are currently available; Full Load, Driver Recruitment, Hamali Recruitment and Agent Services are planned.' },
  { q: 'How do I log in?', a: 'Choose Get started and sign in through the shared account service. You will enter the existing TruckHive app after login.' },
  { q: 'Can I use more than one service?', a: 'Yes. Use the same TruckHive account for Truck Booking and Truck Availability. Other roles are planned. Your account handles identity verification and service approval requirements.' },
  { q: 'How does Full Load work?', a: 'Full Load is planned and is not available in this frontend yet.' },
  { q: 'What is the difference between Truck Booking and Truck Availability?', a: 'Truck Booking is for customers who need goods moved. Truck Availability is for owners who have an empty truck and want loads. One side asks for a truck, the other offers one.' },
  { q: 'Why do I need KYC?', a: 'KYC confirms you are a real person. That protects customers, owners, drivers and workers from fake accounts. The current app uses its existing identity verification workflow.' },
  { q: 'How long does approval take?', a: 'After you submit your application, our team reviews it. You can follow the status (Submitted, Pending, Approved or Rejected) from your account.' },
  { q: 'How do agents get paid?', a: 'Agent Services are planned and are not available in this frontend yet.' },
  { q: 'Is the platform free to join?', a: 'Registering and applying is free. Any service charges will be shown clearly before you confirm anything.' },
];

// Cities for the scrolling strip on the home page.
export const ROUTES = ['Delhi', 'Mumbai', 'Hyderabad', 'Bengaluru', 'Chennai', 'Kolkata', 'Pune', 'Ahmedabad', 'Jaipur', 'Lucknow', 'Nagpur', 'Vijayawada'];

export const ABOUT = {
  mission: 'Make it simple and safe for everyone who moves goods in India to find each other.',
  story: [
    'Booking a truck usually means phone calls, middlemen and guesswork. Finding a driver or a loading crew is no easier, and a truck owner with an empty truck often has no easy way to reach a customer.',
    'TruckLink puts these jobs on one platform. A customer, an owner, a driver, a worker or an agent can start with a single login and be matched with the people they need.',
    'We keep the platform trustworthy by checking identity first. The shared account service determines when your account is ready. Any required service approval is handled separately.',
  ],
  roles: [
    { who: 'Customers', text: 'Book the right truck for your goods without chasing brokers.' },
    { who: 'Companies', text: 'Post a full load with your offer and get matched with the first truck owner who accepts.' },
    { who: 'Truck owners', text: 'List empty trucks, get alerts for full loads, set your price and find drivers.' },
    { who: 'Drivers', text: 'Build a verified profile and get matched with owners.' },
    { who: 'Hamali workers', text: 'Find loading and unloading work at your daily rate.' },
    { who: 'Agents', text: 'Connect customers with trucks in your area and earn payouts.' },
  ],
  values: [
    { icon: ShieldCheck, title: 'Verified people only', text: 'Mobile and identity verification are managed by the shared account service.' },
    { icon: Scale, title: 'Clear approvals', text: 'Verification tells us who you are. A separate admin review decides whether your application is approved. You can see both statuses at any time.' },
    { icon: Users, title: 'Built for the whole chain', text: 'Customers, truck owners, drivers, hamali workers and agents each get their own onboarding and their own permissions.' },
  ],
};

export const SUPPORT_TOPICS = ['Truck Booking', 'Truck Availability', 'Full Load', 'Driver Recruitment', 'Hamali Recruitment', 'Agent Services', 'Login or KYC help', 'Something else'];
