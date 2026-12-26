---
version: 1
slug: "src-app-clubs-slug-page-tsx"
primary_target: "src/app/clubs/[slug]/page.tsx"
related_targets: ["src/components/storefront/ClubPage.tsx","src/components/storefront/ClubWalk.tsx","src/components/storefront/BusyHours.tsx"]
---

## Scope

Public club page `/clubs/<slug>`, Gulshan-1 first as a trial (config: `CLUBS` in `content.ts`). Mode: Persuade, opening with an Experience moment (the walk). Audience: someone in Dhaka on a phone deciding whether this club is worth a visit. Action: Join here (`/onboard?branch=`); secondary: free pass. Proof: owner footage of the floor, live headcount, busy hours from gate entries, the real timetable and coaches. Constraints: address and coaches not final; the exact map pin is unknown, so the map marks the road only; no 360° media exists yet.

## Direction contract

THESIS: You walk the gym before you visit it. Refuses the branch-detail template: photo header, address card, amenity icon grid.

OWN-WORLD: The storefront's: pure black, crimson as the only accent, Barlow Condensed uppercase at up to 6rem, hairlines instead of cards. The footage fills the screen; the map is drawn in the same black with one crimson road.

STORY: The visitor stands at the front desk, passes the cables, cardio, plate-loaded machines and leg press, then learns when it is quiet, what is on, who coaches and how to get there, and joins or takes a free pass.

FIRST VIEWPORT: Full-bleed footage of the front desk. "Gulshan-1" bottom-left at 6rem with one line inviting the scroll. Bottom-right: address, hours, live headcount, crimson "Join here" beside outlined "Free pass". Along the foot, five stops whose crimson lines fill as you walk.

FORM: scroll-driven walkthrough, then plain sections. seed: none (pinned) "A page for each club. It would have a walkthrough that moves through the gym as you scroll, live crowd, busy hours from your gate records, classes, coaches, and a map with directions." Signature interaction: scroll scrubs the owner's clip; reduced motion and Data Saver get crossfading stills at the same stops.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
