# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Prospective members in Dhaka** comparing gyms on a phone, deciding whether to join one of three Vintage Aesthetics branches (Gulshan-1, Dhanmondi, Uttara). Job: understand locations, plans and price, then join.
- **Members** using the installable PWA daily: QR/RFID gate pass, class booking, workouts, profile, membership freeze.
- **Front-desk staff** on a reception tablet or desktop during staffed hours: live gate stream, denied-entry handling, payments, onboarding walk-ins.
- **Trainers** on a phone between sessions: schedule, rosters, equipment alerts, earnings.
- **Super admin (owner)** on desktop: revenue across branches, churn radar, festival campaigns, audit log.

## Product Purpose

An all-in-one multi-branch gym operating system: payment-enforced gate access, billing, scheduling, member engagement and AI-assisted navigation, built on a zero-cost open-source and free-tier stack. Success: walk-in onboarding under 2 minutes, unpaid-dues leakage cut by 90% or more, and lower monthly churn.

## Positioning

One membership system across three Dhaka strength clubs where the gate itself knows whether you have paid: RFID or a rotating 60-second QR pass opens the turnstile, and dues, freezes and roaming are enforced at the door rather than by staff.

## Operating Context

- Members train 24/7 via RFID/QR; reception and coaching run during staffed hours (06:00–23:00).
- Payments in BDT via bKash, Nagad or card (currently a mock gateway).
- Bangla is a required secondary language (Noto Sans Bengali is loaded).
- Hardware (turnstiles, lockers) is simulated in `/simulator` until real hardware exists.

## Capabilities and Constraints

- Roles: SUPER_ADMIN, BRANCH_MANAGER, FRONT_DESK, TRAINER, MEMBER; staff are branch-scoped.
- Next.js App Router PWA (`apps/web`), NestJS API (`apps/api`), Prisma on PostgreSQL with RLS.
- Landing page primary action: **Join Now** (onboarding at `/onboard`). Free-pass lead form is secondary.
- **Open, not final:** branch addresses, coach names and specialties, plan names and prices (2,400 / 3,500 / 5,500 / 12,000 BDT, as in `prisma/seed.ts`, which is what checkout charges), staffed hours, the exact map pin of each club. Keep current values; do not present new figures as fact.

## Brand Commitments

- Name: **Vintage Aesthetics Gym**. Emblem: `public/images/logo.jpg` (oxblood circle, crimson "AESTHETICS" wordmark, chrome laurel).
- Brand colors come from the emblem: oxblood and crimson on black, with chrome-silver.
- The user named fusiongyms.com as the reference for landing-page structure and colour discipline (pure black ground, one loud accent, full-bleed photography, location cards, simple plans, closing CTA band). Reference only: never copy its name, copy, lime palette or fonts.

## Evidence on Hand

- Real gym photography in `apps/web/public/images/`: `hero-floor.jpg`, `power-rack-detail.jpg`, `red-led-rack.jpg`, `strength-station.jpg`, plus `logo.jpg`.
- No testimonials, member counts, press or reviews exist. Do not fabricate them.

## Product Principles

1. The door is the product: access state (allowed, denied, offline) must be unmistakable everywhere it appears.
2. Red is the brand, not the alarm: denied states always pair colour with icon, label and sound.
3. One membership system across branches: present the three clubs as one network.
4. Zero-cost first: no feature may require a paid service to function.

## Accessibility & Inclusion

- Minimum 48×48 px touch targets on mobile and reception tablets.
- Respect `prefers-reduced-motion`.
- Never rely on colour alone for access or payment status.
