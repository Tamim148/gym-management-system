import { BRANCH_CODES } from '@vintage/shared';

// Split around the centred crest (desktop); the phone menu lists all of them in this order.
export const NAV_LEFT = [
  { href: '#top', label: 'Home' },
  { href: '#locations', label: 'Locations' },
  { href: '#training', label: 'Training' },
  { href: '#memberships', label: 'Memberships' },
] as const;
export const NAV_RIGHT = [{ href: '#free-pass', label: 'Free Pass' }] as const;
export const NAV_MORE = [
  { href: '#faq', label: 'FAQ' },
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
    a: 'Home Club plans unlock your primary branch. The 3-Branch Roaming VIP plan opens every turnstile and smart locker across all Dhaka locations.',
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

export function occupancyPct(current: number, max: number): number {
  if (!max) return 0;
  return Math.min(100, Math.round((current / max) * 100));
}
