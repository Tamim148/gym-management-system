---
name: Vintage Aesthetics
description: Three Dhaka clubs behind one gate that knows whether you've paid.
colors:
  crimson: "#dc1e26"
  crimson-hover: "#b9161d"
  oxblood: "#7f1118"
  oxblood-deep: "#560a0f"
  obsidian: "#000000"
  iron: "#0f0f11"
  steel: "#27272a"
  chrome: "#a1a1aa"
  silver: "#d4d4d8"
  chalk: "#fafafa"
  obsidian-light: "#f4f4f6"
  iron-light: "#ffffff"
  steel-light: "#e4e4e7"
  chrome-light: "#52525b"
  silver-light: "#3f3f46"
  chalk-light: "#18181b"
  access-ok: "#10b981"
  access-warn: "#f59e0b"
  access-denied: "#ff2a3b"
typography:
  display:
    fontFamily: "Barlow Condensed, Oswald, sans-serif"
    fontSize: "6.5rem"
    fontWeight: 800
    lineHeight: 0.9
  headline:
    fontFamily: "Barlow Condensed, Oswald, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.1
  body:
    fontFamily: "Plus Jakarta Sans, Noto Sans Bengali, Inter, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Plus Jakarta Sans, Noto Sans Bengali, Inter, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
rounded:
  md: "12px"
  lg: "16px"
  full: "9999px"
spacing:
  card: "20px"
  section: "96px"
components:
  button-primary:
    backgroundColor: "{colors.crimson}"
    textColor: "#ffffff"
    rounded: "{rounded.md}"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.crimson-hover}"
  button-secondary:
    backgroundColor: "{colors.iron}"
    textColor: "{colors.chalk}"
    rounded: "{rounded.md}"
    height: "48px"
  card:
    backgroundColor: "{colors.iron}"
    rounded: "{rounded.lg}"
    padding: "20px"
  field:
    backgroundColor: "{colors.obsidian}"
    textColor: "{colors.chalk}"
    rounded: "{rounded.md}"
    height: "48px"
---

# Design System: Vintage Aesthetics

## Overview

**Creative North Star: "One red light in a black gym"**

The storefront is a pure-black room lit by one colour. Crimson, taken from the logo, is the only loud colour, and it owns whole regions: every primary action, the second line of the hero, and the closing band. Real club photos run full-bleed, and condensed uppercase display type carries the structure. Boxes do not. The structure borrows a big-chain gym site's discipline (locations with join and free-pass actions, three plans, one membership for every club) without its name, copy, palette or fonts.

The portals (desk, admin, trainer, member) are task surfaces. Their brand lives in precise details: crimson on the active state, condensed headings, tabular numbers. Each portal has a light theme for bright reception desks and a dark theme. The navigation chrome stays dark.

**Key Characteristics:**
- One accent. Crimson is never decoration; it means "act" or "you are here".
- Pure black ground (#000), with raised surfaces one step up (#0f0f11).
- Status colours (green, amber, red) only carry access and payment state.
- Uppercase condensed display; sentence-case body and labels.

## Colors

Neutral tokens are roles, not fixed colours. `[data-theme='light']` flips them; `[data-theme='dark']` sets them back, so a dark sidebar or toast can sit inside a light page.

- **Crimson (#dc1e26):** primary actions, active nav, the hero's second line, the closing CTA band. Text on crimson is always `text-white`, never `text-chalk` (chalk turns near-black in light theme).
- **Oxblood (#7f1118) / Oxblood deep (#560a0f):** selected-card tints (`bg-oxblood/30–50`), the festival banner, the gradient on the QR pass.
- **Obsidian → Chalk:** ground, surface, hairline, muted text, secondary text, primary text.
- **Access OK / Warn / Denied:** gate results, payment state, alerts. Denied (#ff2a3b) is brighter than crimson so a refusal never reads as a brand button.

## Typography

- **Display:** Barlow Condensed, 700–800 weight, uppercase, tight leading (0.9–1.1). For headings, prices and big counters.
- **Body:** Plus Jakarta Sans with Noto Sans Bengali as the fallback for Bangla. Body numbers use `tabular-nums` (set on `body`).
- **Labels:** 12px, semibold, `text-chrome`, sentence case (`.va-label`).

## Layout

- Storefront: a full-viewport video hero, then full-bleed photo sections, content max-width about 72rem, with 96px vertical rhythm between sections.
- Portals: sticky header, then a `max-w-2xl` (member) to `max-w-5xl` (trainer) column. Desk and admin use the PortalShell with a dark sidebar.
- Member PWA: a fixed bottom nav with an elevated centre "Pass" button. Content pads 7rem at the bottom to clear it.
- Touch targets are at least 44px (`min-h-11`), and 48px for primary controls.

## Elevation & Depth

The system is flat with tonal layering: ground, then `iron` surface, then `steel` hairline. Shadows appear on floating elements (toast, modal, the member Pass button, the QR card) and as the hover state of the primary button: a soft crimson shadow under a 1px lift. That is the only coloured shadow. Photos get a black-to-transparent gradient so overlaid text stays legible, plus `.va-grain` film grain.

## Motion

Two curves, both in `@theme`: `ease-out` (`cubic-bezier(0.23, 1, 0.32, 1)`) for feedback and `ease-out-expo` (`cubic-bezier(0.16, 1, 0.3, 1)`) for entrances and reveals.

- **Press:** every `Button` scales to 0.97 over 150ms (`motion-safe:` only).
- **Hover:** Tailwind v4 applies `hover:` only on devices that can hover. Primary lifts 1px and gains its crimson shadow, and `CtaArrow` slides in on the main calls to action (it shows statically on touch screens). Secondary buttons get a faint tint.
- **Storefront load:** one sequence. `.va-rise` with `--i` staggers the hero by 70ms, the club switcher rises last, and the crowd bars fill after it.
- **Hero reel:** clips crossfade over 1s on `ease-out-expo` while the incoming layer settles from scale 1.04 to 1. Each video fades in over its own still once it is actually playing. The active club button's top segment fills with playback (requestAnimationFrame, crimson).
- **Scroll:** containers marked `data-reveal` fade up once (`useReveal` in `components/storefront/hooks.ts` owns the observer). Never put `data-reveal` on items that remount when data loads.
- **Club walk:** the authored moment of a club page. Scroll moves the clip; the camera eases about 110ms behind so wheel steps read as walking. Nothing else on that page moves beyond the standard reveal.
- **Club panels:** the hovered or focused club widens (flex-grow 1 → 1.6) and its photo goes from dark to colour.
- **Modal and toast:** enter with `starting:` (`@starting-style`): modal fades and scales from 0.96, toast rises 16px. Exits are instant because modals unmount on close.
- **Reduced motion:** movement is removed; fades and colour changes stay.
- **Never animate:** keyboard actions, tab switches in the portals, or anything staff repeat all day.

## Shapes

Inputs and buttons use 12px radii (`rounded-xl`); cards and modals use 16px (`rounded-2xl`); pills and days-left badges are fully rounded. Borders are 1px `steel`. State changes recolour the whole border (`border-crimson` when selected, `border-access-denied` when refused). Rounded boxes never get one-sided accent bars.

## Components

- **Button** (`components/ui/Button.tsx`): `buttonClass(variant, size, extra)` or `<Button>`. Variants: primary, secondary, ghost, success, warn. Sizes: sm, md, lg. `CtaArrow` goes inside a primary call to action whose class includes `group`.
- **Hero reel** (`components/storefront/Hero.tsx`, order in `HERO_REELS` in `content.ts`): full-viewport background video with four club buttons along the foot (All clubs, Gulshan-1, Dhanmondi, Uttara). Each button carries the club's live "% full" and crowd bar. It auto-tours (the next clip starts when one ends), clicking jumps, and a 48px pause button sits at the left (the chat launcher owns bottom-right). It pauses off-screen. Reduced motion or Data Saver: no video is fetched and the buttons switch stills. Only the clip on screen and the next one are in the DOM.
  - Media: `public/videos/hero/<club>-wide.mp4` (4:3 centre crop, 1080×810) for landscape screens, `<club>-tall.mp4` (720×1280) for portrait. Both H.264 High, 30fps, no audio, faststart, about 0.8–1.5 MB. Stills: `public/images/hero/<club>-{wide,tall}.jpg`.
  - Provenance: cut from the owner's own phone footage (2026-12-09; vertical HEVC 1080×1920, 60fps). Intro is the all-clubs reel; Branch_1/2/3 map to Gulshan-1/Dhanmondi/Uttara as confirmed by the owner. Gulshan's still is taken at 1.2s (the first frame is a wrapped machine). Originals are kept out of `public/` in `media-src/hero/` (git-ignored).
- **Club walk** (`components/storefront/ClubWalk.tsx`, clubs and stops in `CLUBS` in `content.ts`): a pinned full-viewport clip in a 500svh section. Each stop gets an equal stretch of scroll: 55% lingers there, 45% walks on. Five stop buttons along the foot fill crimson and jump. "Skip the walk" sits at the left. Reduced motion, Data Saver or refused playback: crossfading stills at the same stops. Stop text only names what the footage shows.
  - Media: `public/videos/clubs/<club>-walk-{wide,tall}.mp4` (1080×810 and 608×1080, a keyframe every 6 frames so scrubbing is smooth, no audio, 2.6–3.1 MB) and stills `public/images/clubs/<club>-<stop>-{wide,tall}.jpg`.
  - Provenance: Gulshan is the owner's `Intro.mp4` (0–6s) joined to `Branch_1.mp4` (0.95–5.6s). That both show the same club is read from the matching floor, glass and lights, and is not yet confirmed by the owner.
- **Club map** (`public/images/clubs/<club>-map-{wide,tall}.jpg`): a still in the site's black with the club's road in crimson, rendered 2026-12-26 from OpenFreeMap (OpenStreetMap data, OpenMapTiles schema). Always show the credit line. No pin until the owner confirms the exact spot.
- **Busy hours** (`components/storefront/BusyHours.tsx`): one zinc-500 bar per hour, the current hour in crimson with a "Now" label, a one-line summary, and a hidden table for screen readers. It shows percentages of the week's peak, never head counts.
- **Card** (`.va-card`): iron surface, steel border, 16px radius.
- **Field** (`.va-field`, `.va-label`): 48px tall, obsidian fill, crimson border on focus.
- **Modal** (`components/ui/Modal.tsx`): mount it only while open, so each opening starts with a fresh form. The close target is 48px.
- **Badges** (`components/ui/StatusBadge.tsx`): table-driven tone, icon and label for entry, payment and equipment state.
- **FestivalBanner**: always dark, oxblood-deep, with the promo code and a claim action.
- **ToastBanner, MetallicQrPassCard, AiConciergeWidget, portal sidebar:** pinned to `data-theme="dark"`.

## Do's and Don'ts

**Do**
- Use theme tokens (`bg-iron`, `text-chalk`, `border-steel`) rather than hex values, so light and dark both work.
- Pair every status colour with an icon or a word.
- Keep one primary action per view. On the storefront that is "Join now"; the free pass comes second.
- Use real club photos. Keep branch, coach and price facts as PRODUCT.md lists them.

**Don't**
- Don't add a second accent colour or gradient text. No glows beyond the primary button's hover shadow.
- Don't put eyebrow or kicker labels above headings, number the sections, or put one-sided border bars on rounded cards.
- Don't invent testimonials, member counts or awards.
- Don't put `text-chalk` on crimson or oxblood fills.
