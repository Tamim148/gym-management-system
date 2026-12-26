# Vintage Aesthetics Gym — Daily Push Logs

A simple, plain-language record of every Git push across any branch (newest updates at the top).

---

## 2026-12-26 — Club Detail Page (`/clubs/[slug]`), Busy Hours & Bug Fixes (BUG-20, BUG-33)

- **Branch Pushed:** `pikachu`
- **What Changed:**
  - **Club Detail Page & Busy Hours:** Added `/clubs/[slug]` (starting with `/clubs/gulshan`) with a walkthrough video, club zone photos, live busy-hours chart (`GET /api/branches/:id/busy-hours`), Playwright E2E coverage (`tests/e2e/club.spec.ts`), and storefront/login/onboard/member refinements.
  - **Public Campaign Privacy (BUG-20):** Public `GET /api/billing/campaigns` now returns only currently active offers without redemption counts; owner and branch managers use `GET /api/billing/campaigns/all` for the full list.
  - **Past-Class Booking Block (BUG-33):** Booking a class that has already started now returns `409` on both the booking API and AI assistant, and the member schedule queries upcoming classes only (`?upcoming=true`).
  - **QA Reports & Demo Seed:** Updated `tests/api/*`, `docs/testing/*`, and `prisma/seed-demo.ts` (`187/206` live API cases passing, `0` failures, `19` remaining bugs).
- **Status:** `npm run lint`, `npm run build` (all 17 web routes including `/clubs/gulshan`), 32 unit tests, and 8 E2E Jest tests passed.

---

## 2026-12-13 — Billing Checkout Guard (BUG-02 Follow-Up) & Desk Cash Default

- **Branch Pushed:** `pikachu`
- **What Changed:**
  - **Billing Security Guard:** When `ENABLE_DEV_SIMULATOR` is off or unset, `POST /api/billing/checkout` now returns `403` unless reception staff (`SUPER_ADMIN`, `BRANCH_MANAGER`, `FRONT_DESK`) record a `CASH` or `POS_TERMINAL` sale (`billing.service.ts`), covered by 9 new unit tests (`billing.service.spec.ts`).
  - **Front-Desk Checkout UX:** Added `initialTab` to `MockCheckoutModal.tsx` and defaulted the `/desk` portal to open on the `CASH` tab.
  - **QA Reports:** Documented the follow-up in `docs/testing/BUG_REPORT.md` and refreshed `tests/api/results/`.
- **Status:** `npm run lint`, `npm run build` (all 16 web routes), 32 unit tests, and 8 E2E Jest tests passed.

---

## 2026-12-11 — Storefront Header Redesign & Admin/Login UI Polish

- **Branch Pushed:** `pikachu`
- **What Changed:**
  - **Storefront Navigation:** Rebuilt the header (`SiteHeader.tsx`, `content.ts`) around a centered crest with split desktop links, a `More` dropdown (FAQ + Member & staff login), active section highlights, `#top`/`#contact` anchors (`Hero.tsx`, `Closing.tsx`), and an updated mobile menu.
  - **Admin & Login Polish:** Added `priority` to the login hero image (`login/page.tsx`), fixed Churn Radar member-name typography (`ChurnRadar.tsx`), labeled resolved-ticket transitions as `Reopen` (`MaintenanceBoard.tsx`), and prevented grid overflow in the Security panel (`SecurityPanel.tsx`).
- **Status:** `npm run lint` and `npm run build` (all 16 web routes) passed.

---

## 2026-12-10 — CI Dependency Security Audit Fixes

- **Branch Pushed:** `pikachu`
- **What Changed:**
  - **Dependency Security Fixes:** Cleared all critical and high npm audit advisories so the GitHub Actions CI security gate (`npm audit --audit-level=high`) passes. Upgraded `sharp` to `^0.35.6`, upgraded `zod` to `^4.6.7`, added npm `overrides` for `ws` (`>=8.22.3`) and `postcss` (`>=8.5.23`), and ran `npm audit fix` for `cross-spawn`, `deepmerge-ts`, and `effect`.
  - **Zod v4 Compatibility:** Updated `z.record(z.string(), z.unknown())` in `packages/shared/src/dtos.ts` and switched `ZodValidationPipe` to `ZodType` and `error.issues`.
- **Status:** `npm audit --audit-level=high` (0 critical, 0 high), `npx prisma validate`, `npm run lint`, `npm run build`, and all 31 Jest tests (23 unit + 8 E2E) passed.

---

## 2026-12-10 — High-Severity API Fixes (BUG-03 to BUG-06, BUG-22, BUG-23) & Hero Video Reel

- **Branch Pushed:** `pikachu`
- **What Changed:**
  - **Booking & Membership Rules (BUG-03, BUG-04):** Shared gate membership checks (`membership-eligibility.ts`) now apply to class booking, restricted booking to `MEMBER` accounts, and required active PT pack credits for personal-training sessions.
  - **User & Billing Safety (BUG-05, BUG-06):** Branch managers can only anonymise member accounts (and `SUPER_ADMIN` can only be anonymised by self). Checkout now refuses `SUSPENDED` and `INACTIVE` accounts, and cleared payments only reactivate `FROZEN` accounts.
  - **Exit Tracking & Auto-Unfreeze (BUG-22, BUG-23):** Added `POST /api/access/exit` and an hourly occupancy reconciliation cron, plus `POST /api/billing/subscriptions/:id/unfreeze`, `thaw-subscription.ts`, and an hourly auto-unfreeze cron.
  - **Storefront Hero Reel & PWA Cache:** Added responsive branch hero videos/posters (`public/videos/hero/`, `public/images/hero/`), ignored raw `apps/web/media-src/`, switched unhashed media in `sw.js` (`va-gym-static-v3`) to network-first, and disabled service-worker caching during local dev.
  - **Tests & QA Docs:** Updated `tests/api/*`, `docs/testing/*`, and fixed `concurrency-booking.e2e-spec.ts` for the new membership check (`183/203` live API tests passing, `0` failures, `20` remaining bugs).
- **Status:** Full lint, production builds (`shared`, `api`, and all 16 web routes), 23 unit tests, and 8 E2E Jest tests passed.

---

## 2026-12-09 — Critical Security Fixes (BUG-01 & BUG-02) & Storefront Hero Fix

- **Branch Pushed:** `pikachu`
- **What Changed:**
  - **Turnstile & Smart Locker Security (BUG-01):** Restricted gate check-in (`POST /api/access/verify`) to staff roles (`SUPER_ADMIN`, `BRANCH_MANAGER`, `FRONT_DESK`) and blocked members from unlocking another member's smart locker with someone else's RFID card UID.
  - **Payment Webhook Security (BUG-02):** Removed `ipnSignature` from the checkout response so clients cannot mark their own pending payments as paid. Added a dev-only server-signed simulator endpoint (`POST /api/billing/payments/:gatewayRef/simulate-ipn`, gated behind `ENABLE_DEV_SIMULATOR=true`) and updated the mock checkout modal to use it.
  - **Storefront Hero Photo:** Made the hero gym photo visible on mobile and smaller viewports instead of hiding it below `xl`.
  - **API Tests & QA Reports:** Updated `tests/api/run-api-tests.ts`, `tests/api/API_TEST_STORIES.md`, `tests/api/results/`, `docs/testing/API_TEST_CASES.md`, and `docs/testing/BUG_REPORT.md` to record `BUG-01` and `BUG-02` as fixed (`176` passing / `3` newly fixed, `25` remaining bugs, `0` failures).
- **Status:** Full lint, production builds (`shared`, `api`, and all 16 web routes), 23 unit tests, and 8 E2E Jest tests passed.

---

## 2026-12-08 — Expanded API Test Stories to Full Plan Coverage

- **Branch Pushed:** `pikachu`
- **What Changed:**
  - **Expanded QA Blueprint (`tests/api/API_TEST_STORIES.md`):** Audited all 201 baseline API tests against the PRD, TRD, App Flow, RLS matrix, security specs, and bug report. Grew the ASD-STE100 test plan to **302 cases** across **16 main stories** and **42 sub-stories**, mapping 6 existing Jest E2E security/concurrency tests, adding 95 planned cases (including Socket.IO real-time events, scheduled cron jobs, offline chaos, latency SLAs, and remaining code-review bugs), and flagging 45 existing cases for tighter spec assertions.
- **Status:** QA test-plan documentation only; no application code changed.

---

## 2026-12-07 — End-to-End API Test Suite, Reports & STE100 Stories

- **Branch Pushed:** `pikachu`
- **What Changed:**
  - **API Test Suite & Seed Data:** Added Bengali test fixtures (`prisma/seed-test.ts`), a 201-case end-to-end API test runner (`tests/api/run-api-tests.ts`), and `db:test-seed` / `test:api` scripts in `package.json`.
  - **Test Results & QA Docs:** Recorded the 201-case API test run (`173` passing, `0` unexpected failures, `28` confirmed bugs) in `tests/api/results/` and added the test case catalog, test report, and bug report under `docs/testing/`.
  - **ASD-STE100 Test Stories:** Added `tests/api/API_TEST_STORIES.md` organizing all 201 API tests into 13 main stories and 33 sub-stories in Simplified Technical English.
- **Status:** Test tooling, seed fixtures, and QA documentation only; no production application code changed.

---

## 2026-12-06 — Storefront Redesign, Motion Polish & Codebase Refactor

- **Branch Pushed:** `pikachu`
- **What Changed:**
  - **Storefront:** Rebuilt the landing page on a pure-black canvas with the logo's crimson as the only accent. The new page has full-bleed club photos, location cards with Join / Free pass buttons, three simple plans, a free-pass form, an FAQ and a crimson closing band. Its structure takes reference from a large gym chain's site; their name, copy and colours are not used.
  - **Motion & UI Polish:** Added hero, scroll, button, modal, toast, and FAQ animations (with reduced-motion fallbacks), hid the AI assistant on staff screens, raised tiny text to at least 12px, highlighted active admin section tabs, kept only the latest front-desk denial loud, and fitted the QR pass header on one line.
  - **Portals:** Front-desk, admin, trainer, member, login and onboarding screens were split into small components and restyled. Light/dark mode now runs on CSS variables, replacing about 94 per-component switches.
  - **Backend:** Shared helpers now handle branch permission checks, database row-security setup and the login-token secret.
  - **Security fixes:**
    - Production no longer falls back to a built-in dev login secret.
    - The AI assistant now applies the same suspended-account check as the rest of the API.
  - **Docs:** Added `apps/web/PRODUCT.md` and `apps/web/DESIGN.md`, and updated the UI/UX spec, the implementation plan and the README.
- **Status:** 23 unit tests and 8 e2e tests pass; the web production build (16 routes) succeeds.

---

## 2026-11-29 — Added Ponytail Workspace Skill

- **Branch Pushed:** `pikachu`
- **What Changed:** Added the `ponytail` assistant skill (`.agents/skills/ponytail/SKILL.md`) to keep code changes minimal and responses concise.
- **Status:** Documentation/skill-only update; no application code changed.

---

## 2026-11-28 — Brand Redesign, Role Split & Editor Fixes

- **Branches Pushed:** `pikachu` merged into `dev`
- **What Changed:**
  - **Team Structure:** Split Backend and Security into separate specialist roles in `GEMINI.md` so Frontend, Backend, and Security each have strict file ownership.
  - **Full Visual Redesign:** Upgraded the storefront and all app portals (Login, Onboarding, Member, Trainer, Front-Desk, Admin, Simulator, Dev Inbox) with real Vintage Aesthetics Gym photos, the circular crest logo, live 3-branch crowd status, transparent BDT pricing, a Free Pass request form, and cleaner responsive styling.
  - **Backend & Security:** Added staffed hours and public coach cards to branch listings, a rate-limited Free Pass lead endpoint, strict Content-Security-Policy headers, and automated security tests.
  - **Editor & App-Folder Fixes:** Added `.vscode/settings.json` so VS Code recognizes Tailwind CSS v4 `@theme` rules and the workspace TypeScript SDK, standardized Tailwind v4 gradient/height classes across 12 frontend files, and added app favicon metadata to eliminate `/favicon.ico` 404 console errors.
- **Status:** Lint checks, full production builds (`shared`, `api`, and all 16 web routes), and all 31 automated unit, E2E, and AI tests passed.

---

## 2026-11-27 — Full Gym Ecosystem Build (Step 3)

- **Branches Pushed:** `feature/step-3-backend-api` (`660a978`), `feature/step-3-frontend-pwa` (`155c232`), `feature/step-3-simulator-ai-qa` (`e83c6f4`), and merged into `dev` (`59816e6`; merged to `main` via PRs #2–#5, `4029604`)
- **What Changed:**
  - **Backend & Security:** Built the NestJS server for secure login, branch-locked staff permissions, encrypted health waivers, instant card/QR gate checks (blocking unpaid or frozen members), front-desk manual overrides with audit logs, mock bKash/Nagad/Card payments, promo codes, trainer class scheduling with automatic waitlists, smart lockers, equipment repair tickets, and automated expiry reminders.
  - **Web & Mobile App (PWA):** Designed the branded Vintage Aesthetics Gym portals for **Front-Desk** (live entry alerts & quick payments), **Super Admin** (branch KPIs, festival campaigns, churn alerts, maintenance board), **Members** (rotating QR pass, crowd meter, class booking), and **Trainers** (schedule & class rosters).
  - **Simulator, AI & QA:** Added the `/simulator` testing console (virtual RFID taps, offline outage mode, smart lockers, webcam QR scanner), `/dev-inbox` for free email/alert previews, a floating AI Gym Assistant, and automated tests.
- **Status:** All production builds and 24 automated unit, security, booking, and AI tests passed.

---

## 2026-11-26 — Project Foundation & Database Setup (Phase 0)

- **Branch Pushed:** `feature/phase-0-foundation` (`0f213c1`; merged to `main` via PR #1, `5df3ffc`)
- **What Changed:**
  - **Project Structure:** Set up the workspace holding the backend API, web/mobile app, and shared rules on a $0 free-tier tech stack.
  - **Database Blueprint:** Created the PostgreSQL (Neon) database schema with all 18 core tables, row-level security rules, and starter sample data for the 3 Dhaka branches (Gulshan-1, Dhanmondi, Uttara), staff, trainers, and demo members.
  - **Automation & Docs:** Added GitHub Actions automated checks, Render hosting configuration, `/health` status endpoint, project specifications, and an updated `README.md`.
- **Status:** Schema validation, lint checks, unit tests, and initial builds passed.
