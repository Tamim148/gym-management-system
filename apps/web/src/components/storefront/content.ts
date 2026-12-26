import { BRANCH_CODES } from '@vintage/shared';

// Split around the centred crest (desktop); the phone menu lists all of them in this order.
export const NAV_LEFT = [
  { href: '/#top', label: 'Home' },
  { href: '/#locations', label: 'Locations' },
  { href: '/#training', label: 'Training' },
  { href: '/#memberships', label: 'Memberships' },
] as const;
export const NAV_RIGHT = [{ href: '/#free-pass', label: 'Free Pass' }] as const;
export const NAV_MORE = [
  { href: '/#faq', label: 'FAQ' },
  { href: '/login', label: 'Member & staff login' },
] as const;
// shortcut: there is no phone, email or contact form yet, so "Contact us" goes to the club addresses in the footer; point it at a phone or WhatsApp link once the gym provides one.
export const CONTACT_HREF = '#contact';

export const VALUE_POINTS = [
  '24/7 member access',
  '3 Dhaka clubs',
  'Freeze up to 30 days',
  'Coached floors',
] as const;

// Hero reel order. `media` names files in public/videos/hero and public/images/hero:
// <media>-wide.* is a 4:3 centre crop for landscape screens, <media>-tall.* the full portrait clip.
export const HERO_REELS = [
  { key: 'all', label: 'All clubs', media: 'intro', code: null },
  { key: 'gulshan', label: 'Gulshan-1', media: 'gulshan', code: BRANCH_CODES.GULSHAN },
  { key: 'dhanmondi', label: 'Dhanmondi', media: 'dhanmondi', code: BRANCH_CODES.DHANMONDI },
  { key: 'uttara', label: 'Uttara', media: 'uttara', code: BRANCH_CODES.UTTARA },
] as const;

// Portrait photos for the tall club panels. Which club each was shot at is unconfirmed, so alt text stays generic.
export const BRANCH_IMAGES: Record<string, { src: string; alt: string }> = {
  [BRANCH_CODES.GULSHAN]: { src: '/images/power-rack-detail.jpg', alt: 'Matte-black and crimson power rack' },
  [BRANCH_CODES.DHANMONDI]: { src: '/images/hero-floor.jpg', alt: 'Training floor with racks and benches' },
  [BRANCH_CODES.UTTARA]: { src: '/images/strength-station.jpg', alt: 'Pull-up tower and strength zone' },
};

export const DEFAULT_STAFFED_HOURS = '06:00 AM – 11:00 PM (24/7 Member RFID)';

export const INCLUDED_BENEFITS = [
  '24/7 entry by RFID card or rotating 60-second QR pass',
  'Smart locker pairing in the member app',
  'Live floor occupancy before you leave home',
  'Encrypted digital PAR-Q onboarding',
  'Membership freeze from 3 to 30 days',
  '15% off linked family accounts',
] as const;

export const PAYMENT_METHODS = 'bKash, Nagad, card or cash at reception, with 7-day split payments';

export const FAQS = [
  {
    q: 'How does 24/7 access work vs. staffed hours?',
    a: 'All three Dhaka clubs stay open to active members around the clock via RFID card or your rotating 60-second QR pass. Reception, walk-in onboarding and floor coaching run during daily staffed hours.',
  },
  {
    q: 'Can I train across Gulshan-1, Dhanmondi, and Uttara?',
    a: 'Monthly Standard opens your home club. All-Access VIP opens every turnstile and smart locker at all three.',
  },
  {
    q: 'What is the Off-Peak 1 PM–3 PM window?',
    a: 'Our quietest floor hours, 1:00 PM to 3:00 PM, with reduced monthly dues and discounted off-peak group sessions.',
  },
  {
    q: 'Can I pause my membership when travelling?',
    a: 'Yes. Freeze an active membership from the member app for 3 to 30 days and your expiry date moves back automatically.',
  },
] as const;

export interface ClubStop {
  key: string;
  label: string;
  title: string;
  text: string;
  /** Seconds in the walk clip where this stop is on screen. */
  from: number;
  to: number;
}

export interface Club {
  slug: string;
  code: string;
  label: string;
  mapNote: string;
  stops: ClubStop[];
}

// Clubs with their own page at /clubs/<slug>. Media: videos/clubs/<slug>-walk-*.mp4, images/clubs/<slug>-<stop key>-*.jpg
// and <slug>-map-*.jpg, each as -wide (landscape screens) and -tall (portrait).
// Stop text only says what the footage shows; the front desk belongs to the page intro.
export const CLUBS: Club[] = [
  {
    slug: 'gulshan',
    code: BRANCH_CODES.GULSHAN,
    label: 'Gulshan-1',
    mapNote: 'Road 12 is marked in red, just west of the Gulshan-1 circle.',
    stops: [
      { key: 'desk', label: 'Desk', title: 'Front desk', text: '', from: 0, to: 0.35 },
      { key: 'cables', label: 'Cables', title: 'Cable tower', text: 'First thing past the desk, with a scale right beside it.', from: 0.85, to: 1.35 },
      { key: 'cardio', label: 'Cardio', title: 'Cardio row', text: 'Treadmills, bikes and ellipticals along the glass wall.', from: 3.2, to: 5.5 },
      { key: 'back', label: 'Plates', title: 'Plate-loaded', text: 'Machines you load yourself, so you choose the jumps.', from: 6.05, to: 6.7 },
      { key: 'legs', label: 'Legs', title: 'Leg press', text: 'Leg press and leg extension, side by side against the glass.', from: 7.75, to: 10.3 },
    ],
  },
];

export function occupancyPct(current: number, max: number): number {
  if (!max) return 0;
  return Math.min(100, Math.round((current / max) * 100));
}
