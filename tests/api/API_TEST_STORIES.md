# API Test Stories (ASD-STE100)

## Purpose

This document defines the complete API test plan for Vintage Aesthetics Gym.
It combines the 201 automated cases in `tests/api/run-api-tests.ts` with missing cases from the project specifications, security checklists, RLS matrix, and `docs/testing/BUG_REPORT.md`.
Each main story groups one API domain.
Each sub-story groups related scenarios.
This document follows ASD-STE100 rules: short sentences, active voice, imperative test steps, simple present tense, and consistent technical names.

## Status Legend

- **`PASS`**: Automated in `tests/api/run-api-tests.ts`. Passed on the `2026-12-07` run.
- **`PASS (UPDATE)`**: Automated and passing, but the test step or assertion needs an update to match the project plan.
- **`BUG`**: Automated in `tests/api/run-api-tests.ts`. Confirmed an open bug on the `2026-12-07` run.
- **`BUG (UPDATE)`**: Automated and confirming a bug, and the assertion needs tightening for the target fix.
- **`JEST`**: Covered in `apps/api/test/*.spec.ts`, not yet in `tests/api/run-api-tests.ts`.
- **`PLANNED`**: Missing from the automated runner. Required by the PRD, TRD, App Flow, Security Specs, RLS Matrix, or Bug Report.

## Test Plan Summary

- **Automated Runner:** `tests/api/run-api-tests.ts` (`2026-12-07T11:09:10.094Z`, `http://localhost:4000`, 356 HTTP requests)
- **Automated Baseline:** 201 cases (173 `PASS`, 0 `FAIL`, 28 `BUG` confirmed, 0 `FIXED`)
- **Jest E2E Coverage Mapped Here:** 6 cases (`JEST`)
- **New Planned Cases Added Here:** 95 cases (`PLANNED`)
- **Existing Cases Flagged for Update:** 45 cases (`34 PASS (UPDATE)` + `11 BUG (UPDATE)`)
- **Total Documented Cases:** 302 cases across 16 Main Stories and 42 Sub-Stories
- **Out of Scope:** `BUG-30` is a Windows `node --watch` dev-tooling restart issue, not an API behavior case.

| Main Story | Area | Case IDs | Total | Automated Pass | Automated Bug | Jest | Planned | Needs Update |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| MS-01 | Health and HTTP Baseline | H-01 to H-03 | 3 | 1 | 0 | 0 | 2 | 0 |
| MS-02 | Auth and Sessions | A-01 to A-36 | 36 | 21 | 4 | 0 | 11 | 8 |
| MS-03 | Users, Onboarding, KYC, Privacy | U-01 to U-42 | 42 | 30 | 2 | 2 | 8 | 3 |
| MS-04 | Access and Gate Control | X-01 to X-48 | 48 | 36 | 3 | 1 | 8 | 10 |
| MS-05 | Billing, Plans, Campaigns | P-01 to P-46 | 46 | 27 | 8 | 0 | 11 | 11 |
| MS-06 | Scheduling and Attendance | S-01 to S-37 | 37 | 20 | 7 | 1 | 9 | 7 |
| MS-07 | Facility Lockers and Equipment | F-01 to F-24 | 24 | 14 | 1 | 0 | 9 | 2 |
| MS-08 | Branches and Edge Nodes | B-01 to B-04 | 4 | 3 | 0 | 0 | 1 | 0 |
| MS-09 | Admin, Audits, and Exports | D-01 to D-15 | 15 | 8 | 1 | 0 | 6 | 1 |
| MS-10 | Public Leads | L-01 to L-04 | 4 | 2 | 0 | 0 | 2 | 0 |
| MS-11 | Notifications and Dev Inbox | N-01 to N-07 | 7 | 3 | 1 | 0 | 3 | 1 |
| MS-12 | AI Concierge | I-01 to I-14 | 14 | 6 | 1 | 2 | 5 | 0 |
| MS-13 | RBAC and RLS Sweep | R-01 to R-06 | 6 | 2 | 0 | 0 | 4 | 2 |
| MS-14 | Real-Time Socket.IO Gateway | W-01 to W-06 | 6 | 0 | 0 | 0 | 6 | 0 |
| MS-15 | Scheduled Cron Jobs | C-01 to C-06 | 6 | 0 | 0 | 0 | 6 | 0 |
| MS-16 | Chaos, Encoding, and SLAs | E-01 to E-04 | 4 | 0 | 0 | 0 | 4 | 0 |
| **Total** | **All 16 Domains** | **302 Cases** | **302** | **173** | **28** | **6** | **95** | **45** |

---

## MS-01: System Health and HTTP Baseline

**Goal:** Check API server availability, database connectivity, HTTP security headers, and safe error responses.

### MS-01.1: Database Connectivity and Security Headers

Check health status, security headers, CORS allowlist rules, and clean error payloads.

| Case | Test Step and Expected Result | Status | Bug / Ref |
| --- | --- | --- | --- |
| H-01 | Send `GET /health`. The API returns HTTP 200 with `status = ok` and `database = connected`. | PASS | |
| H-02 | Check response headers on `/api/*` and send an untrusted `Origin`. The API sets Helmet headers, sets `Cache-Control: no-store`, and blocks untrusted CORS origins. | PLANNED | Security Stage 3 |
| H-03 | Trigger a validation error and an internal error path. The API returns `{ statusCode, errorCode, message }` with no stack trace or Prisma details. | PLANNED | Data Sec §4 |

---

## MS-02: Authentication and Session Control

**Goal:** Check user login, registration, OTP checks, MFA, token rotation, logout, and brute-force defense.

### MS-02.1: User Login, Credentials, and Brute-Force Defense

Check valid logins, account status blocks, identifier normalization, and rate lockouts.

| Case | Test Step and Expected Result | Status | Bug / Ref |
| --- | --- | --- | --- |
| A-01 | Send `POST /auth/login` with a valid email. Check HTTP 200, `HttpOnly`/`SameSite`/`Path` cookie flags, access TTL (15 min; 10 min for `SUPER_ADMIN`), and zero-PII JWT claims. | PASS (UPDATE) | Auth Spec §2.1 |
| A-02 | Send `POST /auth/login` with a local `01XXXXXXXXX` phone number. The API normalises the phone to `+8801XXXXXXXXX` and returns HTTP 200. | PASS | |
| A-03 | Send `POST /auth/login` with a wrong password. The API rejects the request with HTTP 401 and `Invalid credentials`. | PASS (UPDATE) | Auth Spec §1.1 |
| A-04 | Send `POST /auth/login` for an unknown user. The API returns HTTP 401 with the exact same error body as A-03. | PASS (UPDATE) | Auth Spec §1.1 |
| A-05 | Send `POST /auth/login` for a suspended account. The API rejects the request with HTTP 401 and `Invalid credentials`. | PASS | |
| A-06 | Send `POST /auth/login` for an inactive account. The API rejects the request with HTTP 401 and `Invalid credentials`. | PASS | |
| A-07 | Send `POST /auth/login` with an identifier under 3 characters. The API returns HTTP 400. | PASS | |
| A-25 | Send `POST /auth/login` with `isSharedTablet = true` for desk staff. Check HTTP 200 and confirm the refresh cookie lasts 24 hours instead of 7 days. | PASS (UPDATE) | M-09, Auth §2.1 |
| A-26 | Send `POST /auth/login` with mixed-case email and outer spaces. The API trims, lowercases, and returns HTTP 200. | PLANNED | Auth Spec §1.1 |
| A-29 | Send 5 wrong passwords for one IP and identifier within 15 minutes. The API returns HTTP 429, logs `LOGIN_BRUTE_FORCE_SUSPECTED`, and alerts `SUPER_ADMIN`. | PLANNED | Auth Spec §5 |

### MS-02.2: Current User Profile, Cookies, and Token Guards

Check `GET /auth/me`, cookie authentication, CSRF origin checks, and token validation.

| Case | Test Step and Expected Result | Status | Bug / Ref |
| --- | --- | --- | --- |
| A-08 | Send `GET /auth/me` with a valid member token. The API returns HTTP 200 and keeps the Bangla-script name intact. | PASS | |
| A-09 | Send `GET /auth/me` without a token or cookie. The API returns HTTP 401. | PASS | |
| A-10 | Send `GET /auth/me` with a forged JWT token. The API returns HTTP 401. | PASS | |
| A-30 | Send `GET /auth/me` with only the `va_access_token` `httpOnly` cookie. The API authenticates the caller and returns HTTP 200. | PLANNED | Auth Spec §2.1 |
| A-31 | Send a cookie-authenticated `POST`/`PATCH`/`DELETE` with a cross-site `Origin` header. The API blocks CSRF with HTTP 403. | PLANNED | Auth Spec §2.3 |

### MS-02.3: Registration, Password Rules, and OTP Verification

Check self-registration, password checks, PAR-Q encryption, OTP limits, and phone validation.

| Case | Test Step and Expected Result | Status | Bug / Ref |
| --- | --- | --- | --- |
| A-11 | Send `POST /auth/register` with a Bangla name and `parqData`. Check HTTP 201, OTP delivery to `/dev-inbox`, and encrypted `parqDataJson` storage. | PASS (UPDATE) | Data Sec §2.2 |
| A-12 | Send `POST /auth/verify-otp` with the issued 6-digit OTP code. The API returns HTTP 200 with `verified = true`. | PASS | |
| A-13 | Send `POST /auth/verify-otp` again with the used OTP code. The API rejects the replay with HTTP 400. | PASS | |
| A-14 | Send `POST /auth/verify-otp` with 3 wrong codes, then the right code. The API locks the OTP and returns HTTP 400. | PASS | |
| A-15 | Send `POST /auth/register` with an existing phone number. The API returns HTTP 409. | PASS | |
| A-16 | Send `POST /auth/register` with a password under 10 characters. The API returns HTTP 400. | PASS | |
| A-17 | Send `POST /auth/register` with an unknown branch ID. The API returns HTTP 400. | PASS | |
| A-18 | Send `POST /auth/register` with a non-Bangladesh phone string. The API rejects the request with HTTP 400. | BUG | BUG-12 |
| A-19 | Register with Bangla digits (`০১৭…`) and log in with ASCII digits (`017…`). Register returns HTTP 201, and login returns HTTP 200. | BUG (UPDATE) | BUG-12 |
| A-20 | Register without OTP check, then call `GET /auth/me`. Register withholds session tokens, or the API blocks access with HTTP 401 or 403. | BUG (UPDATE) | BUG-11 |
| A-27 | Register with a 129-character password, a leaked password (`password123`), and a spaced passphrase. The API returns HTTP 400, 400, and 201. | PLANNED | Auth Spec §1.1 |
| A-28 | Wait past the 5-minute OTP TTL and send `POST /auth/verify-otp`. The API rejects the expired OTP with HTTP 400. | PLANNED | Auth Spec §1.2 |

### MS-02.4: Token Refresh, Logout, MFA, and Persistence

Check token rotation, immediate revocation, MFA step-up, restart safety, and production locks.

| Case | Test Step and Expected Result | Status | Bug / Ref |
| --- | --- | --- | --- |
| A-21 | Refresh a token, then reuse the old refresh cookie. The API returns HTTP 401, revokes the token family, and logs `REFRESH_TOKEN_REUSE_DETECTED`. | PASS (UPDATE) | Auth Spec §2.2 |
| A-22 | Send `POST /auth/refresh` without a refresh cookie. The API returns HTTP 401. | PASS | |
| A-23 | Send `POST /auth/logout` with a refresh cookie. The API clears auth cookies and rejects later refresh calls with HTTP 401. | PASS | |
| A-24 | Send `POST /auth/logout`, then call `GET /auth/me` with the old access token. The API returns HTTP 401. | BUG | BUG-24 |
| A-32 | Suspend a logged-in user, then call `POST /auth/refresh` and `GET /auth/me`. The API revokes the token family and returns HTTP 401. | PLANNED | Auth Spec §2.2 |
| A-33 | Change a user's password or role. The API revokes all active refresh tokens for that user. | PLANNED | Auth Spec §2.2 |
| A-34 | Restart the API process after login and OTP issue. Active refresh tokens and pending OTPs stay valid from durable storage. | PLANNED | BUG-27 |
| A-35 | Enroll TOTP MFA for `SUPER_ADMIN` or `BRANCH_MANAGER`. Login and step-up actions (refunds, flags, full CSV export) need a valid TOTP code. | PLANNED | Auth Spec §1.2 |
| A-36 | Boot the API with `NODE_ENV=production`. Register omits `devOtpPreview`, and dev-only simulator/Swagger routes stay disabled. | PLANNED | Auth Spec §4.3 |

---

## MS-03: Users, Onboarding, KYC, and Privacy

**Goal:** Check user directory scoping, profile edits, onboarding, KYC upload security, encryption, and anonymisation.

### MS-03.1: User Directory Search and Branch Scoping

Check Bangla search, role boundaries, and zero cross-branch data leakage.

| Case | Test Step and Expected Result | Status | Bug / Ref |
| --- | --- | --- | --- |
| U-01 | Send `GET /users?search=রফিকুল` as admin. The API returns HTTP 200 and finds the Bangla-script member. | PASS | |
| U-02 | Send `GET /users?search=akter` as admin. The API returns HTTP 200 with case-insensitive matches. | PASS | |
| U-03 | Send `GET /users` as a branch manager. The API returns HTTP 200 with users from that manager's branch only. | PASS | |
| U-04 | Send `GET /users?branchId=<other>` as a branch manager. The API returns HTTP 403. | PASS | |
| U-05 | Send `GET /users` as a family primary payer. The API returns HTTP 200 with exactly 4 dependents. | PASS | |
| U-06 | Send `GET /users` as a trainer. Reconcile HTTP 403 block with RLS §2 (`TRAINER` reads self and assigned class clients only). | PASS (UPDATE) | RLS §2 |
| U-42 | Send `GET /users` as `FRONT_DESK`. The API returns own-branch users only, with zero cross-branch rows. | PLANNED | RLS §2 |

### MS-03.2: Profile Read, Self-Edit, and Tier-1 Field Protection

Check profile boundaries, quick-profile data, mass-assignment defense, and encryption at rest.

| Case | Test Step and Expected Result | Status | Bug / Ref |
| --- | --- | --- | --- |
| U-07 | Send `GET /users/:id` for own profile as a member. The API returns HTTP 200. | PASS | |
| U-08 | Send `GET /users/:id` for another member. The API returns HTTP 403. | PASS | |
| U-09 | Send `GET /users/:id` for a dependent as their primary payer. The API returns HTTP 200. | PASS | |
| U-10 | Send `GET /users/:id` for a member of another branch as front desk. The API returns HTTP 403. | PASS | |
| U-11 | Send `GET /users/:id` with an unknown user ID as admin. The API returns HTTP 404. | PASS | |
| U-12 | Send `GET /users/:id/quick-profile` as front desk. The API returns HTTP 200 with `PARTIAL` status, due amount, and card UID. | PASS | |
| U-13 | Send `GET /users/:id/quick-profile` for another branch as front desk. The API returns HTTP 403. | PASS | |
| U-14 | Send `PATCH /users/me` with a Bangla name and emergency contact. The API returns HTTP 200 and updates the name. | PASS | |
| U-15 | Send `PATCH /users/me` with a 1-character name. The API returns HTTP 400. | PASS | |
| U-33 | Send `PATCH /users/me` with `role: SUPER_ADMIN`, `status`, `homeBranchId`, and `loyaltyPoints`. The API blocks privilege escalation. | JEST | RLS §5 Test 2 |
| U-34 | Inspect `GET /users` and `GET /users/:id` responses. The API omits `passwordHash`, `parqDataJson`, and raw private KYC paths. | PLANNED | Data Sec §1 |
| U-35 | Save `parqData` on registration or onboarding. Database stores `v1:iv:tag:cipher` AES-256-GCM ciphertext and rejects tampered ciphertext. | PLANNED | Data Sec §2.2 |

### MS-03.3: Front-Desk Member Onboarding

Check RFID binding, duplicate blocks, branch locks, phone checks, and family payer validation.

| Case | Test Step and Expected Result | Status | Bug / Ref |
| --- | --- | --- | --- |
| U-16 | Send `POST /users/onboard` with a Bangla name and RFID card as front desk. The API returns HTTP 201 and assigns the card. | PASS | |
| U-17 | Send `POST /users/onboard` with an active RFID UID. The API returns HTTP 409. | PASS | |
| U-18 | Send `POST /users/onboard` with an existing phone number. The API returns HTTP 409. | PASS | |
| U-19 | Send `POST /users/onboard` for another branch as front desk. The API returns HTTP 403. | PASS | |
| U-20 | Send `POST /users/onboard` to add a 5th dependent to a family payer. The API returns HTTP 409. | PASS | |
| U-21 | Send `POST /users/onboard` as a member. The API returns HTTP 403. | PASS | |
| U-22 | Send `POST /users/onboard` as a trainer. The API returns HTTP 403. | PASS | |
| U-23 | Send `POST /users/onboard` with a staff account as `primaryPayerId`. The API rejects the request with HTTP 400 or 409. | BUG | BUG-19 |
| U-36 | Send `POST /users/onboard` with a bad phone or Bangla digits (`০১৭…`). The API rejects bad phones (400) and normalises Bangla digits. | PLANNED | BUG-12 |
| U-37 | Send `POST /users/onboard` with a dependent or cross-branch member as `primaryPayerId`. The API rejects nested/cross-branch families (400 or 409). | PLANNED | BUG-19 |

### MS-03.4: KYC Upload Security and Audited Viewing

Check magic-byte guards, size limits, EXIF stripping, signed access, and audit logging.

| Case | Test Step and Expected Result | Status | Bug / Ref |
| --- | --- | --- | --- |
| U-24 | Upload an EXIF-bearing JPEG as a member, then view it as front desk. The API converts it to WebP, strips EXIF, logs `KYC_DOCUMENT_VIEWED`, and uses signed access per Data Sec §3. | PASS (UPDATE) | Data Sec §3 |
| U-25 | Upload non-image bytes to `POST /users/:id/kyc`. The API returns HTTP 400. | PASS | |
| U-26 | Upload a KYC image for another member. The API returns HTTP 403. | PASS | |
| U-27 | Send `GET /users/:id/kyc` as a member. The API returns HTTP 403. | PASS | |
| U-28 | Send `GET /users/:id/kyc` for a user without a KYC document. The API returns HTTP 404. | PASS | |
| U-38 | Upload a disguised SVG XSS file named `nid.jpg` to `POST /users/:id/kyc`. The API rejects the payload with HTTP 400. | JEST | Data Sec §3 |
| U-39 | Upload a KYC file above 3 MB and a valid file named `../../evil.png`. The API rejects >3 MB (400) and stores valid files under a random UUID key. | PLANNED | Data Sec §3 |
| U-40 | Send `GET /users/:id/kyc` as cross-branch desk, cross-branch manager, or trainer. The API returns HTTP 403. | PLANNED | Data Sec §3 |

### MS-03.5: Account Anonymisation and Data Retention

Check full PII erasure, credential revocation, financial record retention, and role protection.

| Case | Test Step and Expected Result | Status | Bug / Ref |
| --- | --- | --- | --- |
| U-29 | Send `DELETE /users/:id/anonymize` as self. Check HTTP 200, blocked login/RFID, wiped PII/PAR-Q/KYC file, revoked tokens, and kept paid `Transaction` rows. | PASS (UPDATE) | Data Sec §6 |
| U-30 | Send `DELETE /users/:id/anonymize` for another member. The API returns HTTP 403. | PASS | |
| U-31 | Send `DELETE /users/:id/anonymize` for a staff account as branch manager. The API returns HTTP 403. | PASS | BUG-05 (fixed) |
| U-32 | Send `DELETE /users/:id/anonymize` with an unknown user ID. The API returns HTTP 404. | PASS | |
| U-41 | Send `DELETE /users/:id/anonymize` targeting `SUPER_ADMIN` as `BRANCH_MANAGER`. The API returns HTTP 403. | PLANNED | BUG-05 |

---

## MS-04: Turnstile Access and Gate Control

**Goal:** Check RFID and QR entry rules, occupancy tracking, manual overrides, card replacement, offline sync, and logs.

### MS-04.1: RFID Gate Verification, Denial Statuses, and Occupancy

Check occupancy changes, anti-passback, roaming, payment grace, off-peak hours, and exact denial codes.

| Case | Test Step and Expected Result | Status | Bug / Ref |
| --- | --- | --- | --- |
| X-01 | Send `POST /access/verify` for a paid member. The API allows entry and increases branch occupancy by 1. | PASS | |
| X-02 | Tap the same card again within 30 minutes. The API denies entry with `DENIED_ANTI_PASSBACK` and an anti-passback reason. | PASS (UPDATE) | BUG-29 |
| X-40 | Check a member out with `POST /access/exit`. A member caller gets HTTP 403; desk gets 200 and occupancy drops by 1; a second exit returns HTTP 409. | PASS | BUG-22 (fixed) |
| X-03 | Tap a VIP roaming member card at another branch. The API returns `ALLOWED`. | PASS | |
| X-04 | Tap a single-branch member card at another branch. The API returns `DENIED_WRONG_BRANCH`. | PASS | |
| X-05 | Tap an overdue member card. The API returns `DENIED_UNPAID` with the due amount. | PASS | |
| X-06 | Tap a partial payer card within the 7-day grace window. The API returns `ALLOWED`. | PASS | |
| X-07 | Tap a partial payer card past the 7-day grace window. The API returns `DENIED_UNPAID` with a grace reason. | PASS | |
| X-08 | Tap a frozen member card. The API returns `DENIED_FROZEN`. | PASS | |
| X-09 | Tap an expired member card. The API returns `DENIED_EXPIRED`. | PASS | |
| X-10 | Tap a cancelled member card. The API returns `DENIED_EXPIRED`. | PASS | |
| X-11 | Tap a suspended account card. The API returns `DENIED_FROZEN` (or dedicated `DENIED_SUSPENDED` after BUG-29 fix). | PASS (UPDATE) | BUG-29 |
| X-12 | Tap a card for a member without a subscription. The API returns `DENIED_EXPIRED`. | PASS | |
| X-13 | Tap an off-peak card at 10:00 and 14:00 Dhaka time. The API returns `DENIED_OUTSIDE_HOURS` at 10:00 and `ALLOWED` at 14:00. | PASS (UPDATE) | BUG-29 |
| X-14 | Tap a `LOST` card, then its replacement card. The API returns `DENIED_INVALID_CARD` for the lost card and `ALLOWED` for the replacement. | PASS (UPDATE) | BUG-29 |
| X-15 | Tap an unknown RFID card UID. The API returns `DENIED_INVALID_CARD` and records the probe in access logs. | PASS (UPDATE) | BUG-29 |
| X-16 | Send `POST /access/verify` without `cardUid` or `qrToken`. The API denies entry with an explicit invalid-input denial status. | PASS (UPDATE) | BUG-29 |
| X-17 | Send `POST /access/verify` with a non-UUID `branchId`. The API returns HTTP 400. | PASS | |
| X-18 | Send `POST /access/verify` with an unknown branch UUID. The API denies entry with a clear branch denial reason. | PASS (UPDATE) | BUG-29 |
| X-40 | Send a member exit/check-out tap and check a branch at `maxOccupancy`. Check-out writes `checkedOutAt` and lowers occupancy by 1; capacity policy applies at 100%. | PLANNED | BUG-22 |
| X-42 | Deny an overdue member at the gate, settle due at front desk, then re-tap the gate. The second tap returns `ALLOWED` (Path A). | JEST | App Flow §2 |
| X-47 | Measure `POST /access/verify` response latency across standard taps. The decision finishes in 200 ms or less. | PLANNED | TRD §3 |

### MS-04.2: QR Pass, Edge Auth, and Idempotency

Check rotating QR format, bucket expiry, caller authorization, Edge keys, and event idempotency.

| Case | Test Step and Expected Result | Status | Bug / Ref |
| --- | --- | --- | --- |
| X-19 | Get a 60-second QR pass (`VA1.<userId>.<bucket>.<16hex>`) and verify it at the gate. The API returns `allowed = true`. | PASS (UPDATE) | Auth Spec §4.2 |
| X-20 | Change characters in a QR pass token and send `POST /access/verify`. The API returns `allowed = false`. | PASS | |
| X-21 | Send `POST /access/verify` without an auth token. The API returns HTTP 401. | PASS | |
| X-22 | Send `POST /access/verify` as a member using another member's card UID. The API returns HTTP 403. | PASS | BUG-01 (fixed) |
| X-23 | Send `POST /access/verify` twice with the same `clientEventId`. The API returns the same log ID with `Idempotent replay`. | PASS | |
| X-41 | Verify a QR token older than 2 buckets or replay a valid QR pass within 30 minutes. The API denies entry. | PLANNED | Auth Spec §4.2 |
| X-46 | Call `POST /access/verify` and `POST /access/offline-sync` with a branch-scoped Edge API key (`EDGE_KEY_*`). Own branch succeeds; another branch returns HTTP 403. | PLANNED | Auth Spec §4.3 |

### MS-04.3: Manual Gate Overrides

Check override logging, owner alerts, monthly caps, validation, and role boundaries.

| Case | Test Step and Expected Result | Status | Bug / Ref |
| --- | --- | --- | --- |
| X-24 | Send `POST /access/override` as front desk with Bangla notes. The API logs `MANUAL_OVERRIDE`, writes an audit row, and alerts the owner. | PASS | |
| X-25 | Send a 3rd override in one month for the same member. The API returns HTTP 409. | PASS | |
| X-26 | Send `POST /access/override` with notes under 10 characters. The API returns HTTP 400. | PASS | |
| X-27 | Send `POST /access/override` with a reason outside the approved list. The API returns HTTP 400. | PASS | |
| X-28 | Send `POST /access/override` for another branch as front desk. The API returns HTTP 403. | PASS | |
| X-29 | Send `POST /access/override` as a member or a trainer. The API returns HTTP 403. | PASS | |

### MS-04.4: RFID Card Replacement

Check replacement fee billing, audit trails, card retirement, duplicate UID checks, and branch locks.

| Case | Test Step and Expected Result | Status | Bug / Ref |
| --- | --- | --- | --- |
| X-30 | Send `POST /access/cards/replace` as front desk. The API charges 300 BDT, retires the old card, activates the new card, and writes an `AuditLog` row. | PASS (UPDATE) | TRD §4 |
| X-31 | Send `POST /access/cards/replace` with an active RFID UID. The API returns HTTP 409. | PASS | |
| X-32 | Send `POST /access/cards/replace` for a member of another branch. The API returns HTTP 403. | PASS | |
| X-43 | Replace a `DAMAGED` card using `MOCK_BKASH`. The API records the replacement fee, marks the old card `DAMAGED`, and activates the new card. | PLANNED | App Flow §2 |

### MS-04.5: Offline Edge Sync and Gate Logs

Check offline batch upload, replay skipping, override rules, error isolation, and log scoping.

| Case | Test Step and Expected Result | Status | Bug / Ref |
| --- | --- | --- | --- |
| X-33 | Send `POST /access/offline-sync` with 3 buffered events as front desk. The API processes all 3 events. | PASS | |
| X-34 | Send the same 3-event batch again. The API skips all 3 events (`skipped = 3`). | BUG | BUG-21 |
| X-35 | Send `POST /access/offline-sync` for another branch. The API returns HTTP 403. | PASS | |
| X-36 | Send an offline override for a member already at the monthly cap of 2. The API flags or rejects the override and alerts the owner. | BUG | BUG-10 |
| X-37 | Send an offline override for an unknown user ID. The API returns HTTP 4xx instead of HTTP 500. | PASS | |
| X-38 | Send `GET /access/logs` as front desk. The API returns HTTP 200 with own-branch logs and member names. | PASS | |
| X-39 | Send `GET /access/logs` for another branch as desk (HTTP 403), and reconcile member access with RLS `attendance_member_own_read` (own history only). | PASS (UPDATE) | RLS §2, §3 |
| X-44 | Sync an offline `MANUAL_OVERRIDE` with a bad reason or short note (<10 chars). The API enforces override validation, alerts the owner, and updates occupancy. | PLANNED | BUG-10 |
| X-45 | Send an offline batch with a malformed event in the middle. The API returns per-event status cleanly without silent partial failures. | PLANNED | BUG-21 |
| X-48 | Send `POST /access/cards/replace` and `POST /access/offline-sync` as a member or trainer. The API returns HTTP 403. | PLANNED | RBAC §2 |

---

## MS-05: Billing, Subscriptions, and Promo Campaigns

**Goal:** Check public plans, checkout, promos, partial payments, IPN webhooks, freezes, refunds, payouts, and campaigns.

### MS-05.1: Public Plans and Campaigns

Check public catalog ordering and public campaign redaction.

| Case | Test Step and Expected Result | Status | Bug / Ref |
| --- | --- | --- | --- |
| P-01 | Send `GET /billing/plans`. The API returns HTTP 200 with at least 4 plans sorted from lowest to highest price. | PASS | |
| P-02 | Send `GET /billing/campaigns`. The API hides paused/expired promo codes and omits internal `maxRedemptions` and `redemptionCount`. `GET /billing/campaigns/all` gives the owner the full list and gives a member HTTP 403. | PASS | |

### MS-05.2: Checkout, Promo Codes, and Family Discounts

Check plan purchases, payment method guards, promo limits, concurrency, family discounts, and status safety.

| Case | Test Step and Expected Result | Status | Bug / Ref |
| --- | --- | --- | --- |
| P-03 | Buy the Monthly plan with `MOCK_BKASH` as a member without a plan. The API clears payment and allows gate entry. | PASS | |
| P-04 | Buy the Monthly plan with promo `TSTBOISHAKH` (10%). The API charges 3,150 BDT with a 350 BDT discount. | PASS | |
| P-05 | Use Uttara-only promo `TSTUTTARA` with `MOCK_BKASH` as Gulshan and Uttara members. The API returns HTTP 400 for Gulshan and HTTP 201 for Uttara. | PASS (UPDATE) | PRD §3 |
| P-06 | Checkout with `MOCK_BKASH` using expired, paused, or unknown promo codes. The API returns HTTP 400 for each code. | PASS (UPDATE) | PRD §3 |
| P-07 | Checkout with `MOCK_BKASH` using lowercase padded promo `' tstboishakh '`. The API accepts the code and returns HTTP 201. | PASS (UPDATE) | PRD §3 |
| P-08 | Redeem single-use promo `TSTVICTORY` twice. The first checkout returns HTTP 201; the second returns HTTP 409. | PASS | |
| P-09 | Checkout with promo `TSTEKUSHEY` under `FAIL` and abandoned `BROWSER_DROP`. Owner campaign view shows `redemptionCount = 0`. | BUG (UPDATE) | BUG-08 |
| P-10 | Checkout for a dependent as their family primary payer. The API applies the 15% family discount (2,975 BDT). | PASS | |
| P-11 | Checkout for an unrelated member as a member. The API returns HTTP 403. | PASS | |
| P-17 | Checkout with `MOCK_BKASH` and an unknown `planId`. The API returns HTTP 404. | PASS (UPDATE) | PRD §3 |
| P-18 | Checkout with an unsupported payment method (`BITCOIN`). The API returns HTTP 400. | PASS | |
| P-19 | Checkout for another branch's member as front desk. The API returns HTTP 403. | PASS | |
| P-35 | Send checkout or IPN for a `SUSPENDED` or `INACTIVE` (anonymised) user. The API rejects the payment (400/403/409) and does not reactivate the account. | PASS | BUG-06 (fixed) |
| P-36 | Send `POST /billing/checkout` with `paymentMethod = CASH` or `isPartialPayment = true` as a member. The API returns HTTP 403. | PLANNED | PRD §3 |
| P-37 | Purchase a PT Pack (sets session credits), a Day Pass (1-day validity), and a split payment across two methods. The API clears each purchase accurately. | PLANNED | PRD FR-4 |
| P-38 | Send two concurrent checkouts using the same single-use promo code. Exactly 1 succeeds (`201`) and the second returns HTTP 409. | PLANNED | Security Stage 2 |
| P-39 | Check successful promo redemption increments `redemptionCount` by 1, multi-branch promos match allowed branches only, and `FIXED_BDT` clamps final price at 0. | PLANNED | PRD FR-4 |
| P-46 | Check off-peak (1–3 PM) dynamic yield pricing calculation on eligible off-peak bookings or plans. The API applies the off-peak rate. | PLANNED | PRD FR-4 |

### MS-05.3: Partial Payments and Due Settlement

Check partial payment tracking, settlement auditing, and role boundaries.

| Case | Test Step and Expected Result | Status | Bug / Ref |
| --- | --- | --- | --- |
| P-12 | Create a partial payment (1,000 BDT), settle 1,000 BDT, settle the rest, then settle again. Status reaches `PAID`, extra call returns HTTP 400, and `AuditLog` records each step. | PASS (UPDATE) | TRD §4 |
| P-13 | Call `POST /billing/subscriptions/:id/settle-due` as a member or cross-branch desk. The API returns HTTP 403. | PASS | |

### MS-05.4: Pending Payments and Signed IPN Webhooks

Check browser-drop recovery, signature checks, secret hiding, and restart durability.

| Case | Test Step and Expected Result | Status | Bug / Ref |
| --- | --- | --- | --- |
| P-14 | Create a `BROWSER_DROP` checkout, then call the dev `simulate-ipn` endpoint twice (another member gets 403). First IPN activates the plan and sends a `/dev-inbox` receipt; second returns `alreadyProcessed = true`. | PASS (UPDATE) | PRD FR-1, BUG-02 |
| P-15 | Send `POST /billing/payments/ipn` with an invalid signature. The API returns HTTP 401. | PASS | |
| P-16 | Inspect the checkout response from P-14. The API does not return `ipnSignature` to the client. | PASS | BUG-02 (fixed) |
| P-40 | Restart the API between a discounted VIP `BROWSER_DROP` checkout and its IPN callback. The API activates the exact VIP plan from persisted transaction metadata. | PLANNED | BUG-27 |

### MS-05.5: Membership Freeze and Unfreeze Rules

Check freeze limits, date extensions, expired-plan blocks, and unfreeze recovery.

| Case | Test Step and Expected Result | Status | Bug / Ref |
| --- | --- | --- | --- |
| P-20 | Freeze own plan for 7 days, tap the gate, then freeze again. Status becomes `FROZEN`, `frozenUntil` and `endDate` shift by 7 days, gate denies entry, and second freeze returns HTTP 400. | PASS (UPDATE) | PRD FR-4 |
| P-36 | End a freeze early with `POST /billing/subscriptions/:id/unfreeze`. A member gets HTTP 403; desk gets the plan back to `PAID`, the gate allows entry, and a second call returns HTTP 400. | PASS | BUG-23 (fixed) |
| P-21 | Request a freeze of 2 days and a freeze of 31 days. The API returns HTTP 400 for both. | PASS | |
| P-22 | Freeze another member's subscription as a member. The API returns HTTP 403. | PASS | |
| P-23 | Freeze an already-expired subscription for 30 days. The API rejects the request with HTTP 400. | BUG | BUG-07 |
| P-41 | End a freeze early via staff action or after `frozenUntil` passes. Status returns to `PAID`/`PARTIAL`, user becomes `ACTIVE`, and gate allows entry. | PLANNED | M-07, BUG-23 |

### MS-05.6: Billing Records, Refunds, and Trainer Payouts

Check ledger isolation, 7-year financial retention, owner refunds, and trainer payout visibility.

| Case | Test Step and Expected Result | Status | Bug / Ref |
| --- | --- | --- | --- |
| P-24 | Send `GET /billing/subscriptions` as a member and as a payer. The member sees own plans; the payer also sees dependents. | PASS | |
| P-25 | Send `GET /billing/subscriptions` as a branch manager. The API returns subscriptions for that branch only. | PASS | |
| P-26 | Send `GET /billing/subscriptions` and `GET /billing/transactions` as a trainer. The API blocks member billing ledgers (`403`); own payouts use a separate scoped view. | BUG (UPDATE) | BUG-17, RLS §2 |
| P-27 | Send `GET /billing/transactions` as a member and across branches as a manager. Member sees own rows; manager gets HTTP 403. | PASS | |
| P-42 | Issue a refund as `SUPER_ADMIN` (allowed) vs manager, desk, or member (`403`). Refund succeeds and reduces KPI revenue. | PLANNED | RLS §2, BUG-28 |
| P-43 | Complete a paid PT session and inspect trainer payouts. The API calculates the 40% PT commission and restricts access to that trainer and owner. | PLANNED | PRD §5 Rule 7 |
| P-44 | Send `GET /billing/transactions` as `FRONT_DESK`. The API returns own-branch rows only, with zero cross-branch rows. | PLANNED | RLS §5 Test 1 |
| P-45 | Try to hard-delete a paid `Transaction` row. The API and database block deletion to keep the 7-year audit trail intact. | PLANNED | Data Sec §6 |

### MS-05.7: Campaign Administration

Check owner-only campaign creation, discount bounds, and date validation.

| Case | Test Step and Expected Result | Status | Bug / Ref |
| --- | --- | --- | --- |
| P-28 | Create a Bengali-named campaign as owner. The API returns HTTP 201 and uppercases the promo code. | PASS | |
| P-29 | Create a campaign with a duplicate promo code. The API returns HTTP 409. | PASS | |
| P-30 | Create a campaign as a branch manager. The API returns HTTP 403. | PASS | |
| P-31 | Create a campaign with `endDate` before `startDate`. The API returns HTTP 400. | PASS | |
| P-32 | Create a `PERCENTAGE` campaign with `discountValue = 150`. The API returns HTTP 400. | BUG | BUG-15 |
| P-33 | Pause a campaign as owner and patch an unknown campaign ID. The API returns HTTP 200 and HTTP 404. | PASS | |
| P-34 | Update a campaign so `endDate` is before `startDate`. The API returns HTTP 400. | BUG | BUG-15 |

---

## MS-06: Class Scheduling, Bookings, and Attendance

**Goal:** Check session discovery, concurrent booking, waitlists, PT credits, trainer CRUD, and attendance rules.

### MS-06.1: Session Listing and Filters

Check active counts, cancelled-session visibility, and branch filters.

| Case | Test Step and Expected Result | Status | Bug / Ref |
| --- | --- | --- | --- |
| S-01 | Send `GET /scheduling/sessions` as a member. The API returns confirmed and waitlist counts and hides cancelled classes. | PASS | |
| S-02 | Send `GET /scheduling/sessions?includeCancelled=true` as staff and as a member. Staff sees cancelled classes; reconcile member visibility with RLS §2. | PASS (UPDATE) | RLS §2 |
| S-03 | Send `GET /scheduling/sessions?branchId=<uttara>`. The API returns sessions for Uttara only. | PASS | |

### MS-06.2: Member Booking, Concurrency, Waitlists, and Eligibility

Check waitlists, parallel booking races, class caps, PT credits, and active membership checks.

| Case | Test Step and Expected Result | Status | Bug / Ref |
| --- | --- | --- | --- |
| S-04 | Book a full HIIT class as a member. The API returns HTTP 201 with `status = WAITLISTED` and `waitlistOrder = 2`. | PASS | |
| S-05 | Book the same full class again as the same member. The API returns HTTP 409. | PASS | |
| S-06 | Cancel a confirmed seat in the full class. The API promotes waitlist `#1` and sends a `WAITLIST_PROMOTED` notification. | PASS | |
| S-07 | Book a 4th upcoming group class as a member who holds 3. The API returns HTTP 409. | PASS | |
| S-08 | Book a PT session as a member with 3 credits. The API returns HTTP 201 and reduces `remainingCredits` to 2. | PASS | |
| S-09 | Book a PT session as a member with 0 credits and as a member with no PT pack. The API rejects both with HTTP 402, 403, or 409. | PASS | BUG-03 (fixed) |
| S-10 | Book a class as overdue, expired, frozen, or staff accounts. The API rejects each ineligible booking with HTTP 402, 403, or 409. | PASS | BUG-04 (fixed) |
| S-11 | Book a class at another branch as a single-branch member. The API rejects the booking with HTTP 403 or 409. | PASS | BUG-04 (fixed) |
| S-12 | Book a cancelled class and an unknown session ID. The API returns HTTP 404 for both. | PASS | |
| S-28 | Send 10 parallel bookings for a session with `maxCapacity = 1`. Exactly 1 gets `CONFIRMED` and 9 get `WAITLISTED` (`1` to `9`); cancelling promotes `#1`. | JEST | Security Stage 2 |
| S-31 | Cancel a confirmed PT booking as a member, and promote waitlist `#1` into a PT session. Cancel refunds 1 PT credit; promotion deducts 1 PT credit. | PLANNED | BUG-31 |
| S-34 | Let waitlist `#1` miss the 15-minute confirm window, and check T-2h class reminders. The offer cascades to `#2`, and confirmed members get a T-2h reminder. | PLANNED | App Flow §4 |

### MS-06.3: Session Creation, Zone Buffers, and Edit Guards

Check trainer/manager session CRUD, trainer and studio buffers, capacity guards, and booked-edit notices.

| Case | Test Step and Expected Result | Status | Bug / Ref |
| --- | --- | --- | --- |
| S-13 | Create a Bangla-titled class as a trainer, then create another within 15 minutes. The first returns HTTP 201; the overlap returns HTTP 409. | PASS | |
| S-14 | Create a class for another trainer or another branch as a trainer. The API returns HTTP 403 for both. | PASS | |
| S-15 | Create a class with `endTime` before `startTime`, or `maxCapacity = 0`. The API returns HTTP 400 for both. | PASS | |
| S-16 | Schedule an open availability slot for an own-branch trainer as manager. The API returns HTTP 201. | PASS | |
| S-17 | Send `POST /scheduling/sessions` as a member or front desk. The API returns HTTP 403. | PASS | |
| S-18 | Rename own class as a trainer, then edit another trainer's class. Own edit returns HTTP 200; other trainer returns HTTP 403. | PASS | |
| S-19 | Move own class to another branch or reassign `trainerId` as trainer, or move out of branch as manager. The API returns HTTP 403. | BUG (UPDATE) | BUG-14 |
| S-20 | Reduce `maxCapacity` below confirmed seats via `PATCH /scheduling/sessions/:id`. The API returns HTTP 400 or 409. | BUG | BUG-14 |
| S-29 | Schedule two different trainers in the same branch and `zoneName` within 15 minutes. The API rejects the studio conflict with HTTP 409. | PLANNED | PRD FR-3 |
| S-30 | Create, edit, and cancel a booked `PERSONAL_TRAINING` session as a trainer. Cancelling notifies the member and refunds 1 PT credit. | PLANNED | PRD FR-3 |
| S-32 | Change the time or branch of a booked session via `PATCH`. The API needs a reason and notifies every booked member. | PLANNED | BUG-14 |
| S-36 | Send `PATCH` or `DELETE` on `/scheduling/sessions/:id` as `FRONT_DESK` or cross-branch `BRANCH_MANAGER`. The API returns HTTP 403. | PLANNED | RLS §2 |

### MS-06.4: Cancellation, Attendance, and Roster Visibility

Check cancellation audits, credit safety, attendance transitions, and trainer roster scoping.

| Case | Test Step and Expected Result | Status | Bug / Ref |
| --- | --- | --- | --- |
| S-21 | Cancel a booked class without a reason, then with a Bangla reason. Without reason returns HTTP 400; with reason returns HTTP 200, notifies members, and writes an `AuditLog` row. | PASS (UPDATE) | TRD §4 |
| S-22 | Check PT credits after cancelling a `GROUP_CLASS`. The API does not add a free PT credit (`remainingCredits` stays 2). | BUG | BUG-09 |
| S-23 | Delete a class that has no bookings without a reason. The API returns HTTP 200. | PASS | |
| S-24 | Mark attendance `ATTENDED`, send invalid status `PRESENT`, and mark as another trainer. The API returns HTTP 200, 400, and 403. | PASS | |
| S-25 | Mark `ATTENDED` on a cancelled booking, a waitlisted booking, or a future unstarted class. The API rejects each with HTTP 400 or 409. | BUG (UPDATE) | BUG-16 |
| S-26 | Send `GET /scheduling/bookings/me` as a member. The API returns HTTP 200 with the member's bookings. | PASS | |
| S-27 | Cancel another member's booking as a member. The API returns HTTP 403. | PASS | |
| S-33 | Enable the booked-session approval flag and delete a booked session as a trainer. The API holds the deletion for admin approval. | PLANNED | PRD §5 Rule 1 |
| S-35 | Mark a confirmed past booking as `NO_SHOW` as the session's trainer. The API returns HTTP 200 and saves `NO_SHOW`. | PLANNED | App Flow §3 |
| S-37 | Read class attendee roster as the assigned trainer and as another trainer. Assigned trainer gets HTTP 200; other trainer gets HTTP 403. | PLANNED | RLS §2 |
| S-38 | Book a started class directly and through the assistant. The API returns HTTP 409 and 404. The `upcoming=true` list omits the class. | PASS | BUG-33 (fixed) |
| S-39 | Send `GET /scheduling/timetable` without a login. The API returns the group classes for the next 7 days, without PT sessions or booking details. | PASS | |

---

## MS-07: Facility Lockers and Equipment Maintenance

**Goal:** Check smart locker claiming, roaming/concurrency edge cases, equipment CRUD, and maintenance ticket workflows.

### MS-07.1: Smart Locker Management

Check locker listing, single-locker claim/release rules, check-in coupling, roaming, and race safety.

| Case | Test Step and Expected Result | Status | Bug / Ref |
| --- | --- | --- | --- |
| F-01 | Send `GET /facility/lockers` as front desk. The API returns HTTP 200 with own-branch lockers and current occupants. | PASS | |
| F-02 | Send `GET /facility/lockers?branchId=<other>` as front desk. The API returns HTTP 403. | PASS | |
| F-03 | Claim a locker, try to claim a second locker, then tap the first again. The API returns `CLAIMED`, HTTP 409, then `RELEASED`. | PASS | |
| F-04 | Tap a locker held by another member. The API returns HTTP 409. | PASS | |
| F-05 | Tap another member's locker as a member while sending their card UID. The API returns HTTP 403. | PASS | BUG-01 (fixed) |
| F-06 | Tap a locker at another branch as a single-branch member. The API returns HTTP 403. | PASS | |
| F-07 | Tap an unknown locker ID. The API returns HTTP 404. | PASS | |
| F-16 | Tap a locker as `FRONT_DESK` without `userId` or `cardUid`. The API returns HTTP 400 instead of assigning the locker to staff. | PLANNED | BUG-32 |
| F-17 | Claim a locker at a non-home branch as a VIP roaming member. The API returns HTTP 201 (`CLAIMED`). | PLANNED | BUG-32 |
| F-18 | Send two simultaneous claim taps for the same free locker. One succeeds (`201`) and the second returns HTTP 409 (not 500). | PLANNED | BUG-32 |
| F-19 | Tap a locker without an active gym check-in, and check locker release on gym check-out. The API blocks the unchecked member; check-out releases the locker. | PLANNED | App Flow §6 |

### MS-07.2: Equipment Lookup, Asset CRUD, and Maintenance Tickets

Check QR lookup, upload sanitisation, Kanban status flow, multi-ticket resolution, and trainer visibility.

| Case | Test Step and Expected Result | Status | Bug / Ref |
| --- | --- | --- | --- |
| F-08 | Send `GET /facility/equipment?branchId=<dhanmondi>` as a Gulshan single-branch member. Reconcile access with RLS §2 (active branch equipment only). | PASS (UPDATE) | RLS §2 |
| F-09 | Look up equipment by a valid QR token and an unknown QR token. The API returns HTTP 200 and HTTP 404. | PASS | |
| F-10 | Report a broken machine in Bangla via `POST /facility/tickets`. The API returns HTTP 201 and sets equipment status to `OUT_OF_ORDER`. | PASS | |
| F-11 | Send tickets with no target, short text, and an unknown QR token. The API returns HTTP 400, 400, and 404. | PASS | |
| F-12 | Send a ticket with an EXIF-bearing JPEG attachment. The API returns HTTP 201, stores a WebP `photoUrl`, and strips EXIF metadata. | PASS (UPDATE) | Data Sec §3 |
| F-13 | List tickets as a member, as a branch manager, and across branches. Member sees own; manager sees branch; cross-branch returns HTTP 403. | PASS | |
| F-14 | Mark the last open ticket `RESOLVED` as branch manager. The API sets equipment status back to `OPERATIONAL`. | PASS | |
| F-15 | Update a ticket as a member, as a cross-branch manager, and with invalid status `FIXED`. The API returns HTTP 403, 403, and 400. | PASS | |
| F-20 | Upload a disguised SVG file or a file over 5 MB to `POST /facility/tickets`. The API rejects both with HTTP 400. | PLANNED | Data Sec §3 |
| F-21 | Open 2 tickets on one machine, move ticket 1 to `IN_PROGRESS` then `RESOLVED`, then resolve ticket 2. Machine stays `OUT_OF_ORDER` until ticket 2 resolves. | PLANNED | PRD FR-6 |
| F-22 | Create and list own-branch tickets and read `OUT_OF_ORDER` equipment status as a trainer. The API returns HTTP 201 and HTTP 200. | PLANNED | PRD FR-6, RLS §2 |
| F-23 | Run Equipment asset CRUD (`POST`/`PATCH`/`DELETE`) as manager/owner vs member/trainer. Staff succeeds; member and trainer get HTTP 403. | PLANNED | RLS §2 |
| F-24 | Update an own-branch ticket as `FRONT_DESK` (HTTP 200) and a cross-branch ticket as `FRONT_DESK` (HTTP 403). | PLANNED | RLS §2 |

---

## MS-08: Branches and Edge Nodes

**Goal:** Check public branch metadata and branch edge-node online/offline controls.

### MS-08.1: Branch Directory and Edge-Node Status

Check public branch info and edge-node toggle authorization across all roles.

| Case | Test Step and Expected Result | Status | Bug / Ref |
| --- | --- | --- | --- |
| B-01 | Send `GET /branches`. The API returns HTTP 200 with 3 branches, coach lists, and staffed hours. | PASS | |
| B-02 | Toggle `edgeNodeOnline` to `false` and back to `true` as branch manager. The API returns HTTP 200 for both updates. | PASS | |
| B-03 | Toggle edge status for another branch, as a member, or with a string value. The API returns HTTP 403, 403, and 400. | PASS | |
| B-04 | Send `PATCH /branches/:id/edge-status` as `TRAINER` (HTTP 403) and check `FRONT_DESK` access against RLS §2 (manager/owner only). | PLANNED | RLS §2 |
| B-05 | Send `GET /branches/:id/busy-hours` without a login. The API returns percentages of the peak hour and no head counts. | PASS | |

---

## MS-09: Admin Analytics, Flags, Audits, and Exports

**Goal:** Check KPIs, Dhaka timezone math, churn radar, feature flags, immutable audit logs, and CSV exports.

### MS-09.1: KPIs and Churn Radar

Check branch-scoped analytics, timezone/refund math, and retention nudge guards.

| Case | Test Step and Expected Result | Status | Bug / Ref |
| --- | --- | --- | --- |
| D-01 | Send `GET /admin/kpis` as owner and as branch manager. Owner gets 3 branches; manager gets 1 branch. | PASS | |
| D-02 | Send `GET /admin/kpis` as a member or front desk. The API returns HTTP 403. | PASS | |
| D-03 | Send `GET /admin/churn-radar` as owner and as Dhanmondi manager. Owner sees all high-risk members; manager sees own branch only. | PASS | |
| D-04 | Send a churn nudge for own branch, another branch, and an unknown ID. The API returns HTTP 201, 403, and 404. | PASS | |
| D-10 | Check `GET /admin/kpis` between 00:00 and 06:00 Dhaka time and after a refund. Day/month boundaries use `Asia/Dhaka` (UTC+6), and revenue subtracts refunds. | PLANNED | BUG-28 |
| D-12 | Send `GET /admin/kpis`, `/admin/churn-radar`, `/admin/audit-logs`, and `/admin/exports/transactions.csv` as `TRAINER` and restricted `FRONT_DESK`. The API returns HTTP 403. | PLANNED | RLS §2 |
| D-14 | Send `POST /admin/churn-radar/:userId/nudge` as `MEMBER`, `TRAINER`, or `FRONT_DESK`. The API returns HTTP 403. | PLANNED | RLS §2 |

### MS-09.2: Feature Flags and Immutable Audit Logs

Check owner-only flag updates, role read scoping, and append-only `AuditLog` enforcement.

| Case | Test Step and Expected Result | Status | Bug / Ref |
| --- | --- | --- | --- |
| D-05 | Update a feature flag as owner, test `101%`, `-1%`, unknown key, and manager caller. Check HTTP 200, 400, 400, 404, 403, and an `AuditLog` entry. | PASS (UPDATE) | TRD §4 |
| D-06 | Send `GET /admin/audit-logs` as owner and as branch manager. Owner sees all logs with actor names; manager sees own branch only. | PASS | |
| D-11 | Try to `UPDATE` or `DELETE` any `AuditLog` row as any role (including `SUPER_ADMIN`). Database RLS blocks all changes. | PLANNED | RLS §5 Test 3 |
| D-13 | Send `GET /admin/feature-flags` across roles. Staff reads all flags read-only; `MEMBER` sees enabled flags only. | PLANNED | RLS §2 |

### MS-09.3: CSV Exports

Check CSV formatting, Bangla UTF-8 BOM, formula safety, and branch scoping.

| Case | Test Step and Expected Result | Status | Bug / Ref |
| --- | --- | --- | --- |
| D-07 | Onboard a `=HYPERLINK(...)` member, checkout, and download `GET /admin/exports/transactions.csv`. The API returns `text/csv`, keeps Bangla names, and neutralises the formula. | PASS | |
| D-08 | Check the first character of `GET /admin/exports/transactions.csv`. The file starts with UTF-8 BOM (`0xFEFF`) so Excel reads Bangla text cleanly. | BUG | BUG-18 |
| D-09 | Request `GET /admin/exports/transactions.csv` as a member. The API returns HTTP 403. | PASS | |
| D-15 | Request `GET /admin/exports/transactions.csv` as `BRANCH_MANAGER`. The CSV includes own-branch transactions only. | PLANNED | RLS §2 |

---

## MS-10: Public Leads

**Goal:** Check free-pass lead capture, strict validation, database persistence, and anti-spam throttling.

### MS-10.1: Free-Pass Lead Submission and Durability

Check Bangla lead submission, validation, lead persistence, and rate limiting.

| Case | Test Step and Expected Result | Status | Bug / Ref |
| --- | --- | --- | --- |
| L-01 | Send `POST /leads/free-pass` in Bangla for Uttara. The API returns HTTP 201 with a `VA-PASS-####` code and notifies Uttara desk. | PASS | |
| L-02 | Send `POST /leads/free-pass` with a bad phone, an extra `admin` field, and an unknown branch ID. The API returns HTTP 400, 400, and 404. | PASS | |
| L-03 | Send a free-pass lead to a branch with no active staff, then list leads as desk staff. The API stores the lead with a unique code and never drops it silently. | PLANNED | BUG-26 |
| L-04 | Send 6 `POST /leads/free-pass` requests from one IP within 15 minutes. The 6th request returns HTTP 429. | PLANNED | Leads Throttle |

---

## MS-11: Notifications and Dev Inbox

**Goal:** Check member inbox isolation, read updates, omnichannel dispatch, and dev-inbox production locks.

### MS-11.1: Member Inbox, Omnichannel Dispatch, and Dev Inbox

Check Bangla notifications, ownership checks, graceful channel fallback, and environment gating.

| Case | Test Step and Expected Result | Status | Bug / Ref |
| --- | --- | --- | --- |
| N-01 | Send `GET /notifications` as a member. The API returns HTTP 200 and includes Bangla notifications. | PASS | |
| N-02 | Send `PATCH /notifications/:id/read` for own notification. The API returns HTTP 200 and sets `isRead = true`. | PASS | |
| N-03 | Send `PATCH /notifications/:id/read` for another member's notification. The API returns HTTP 404 and leaves `isRead = false`. | BUG | BUG-25 |
| N-04 | Send `GET /notifications/dev-inbox` in development and production. Dev lists OTP mails with role scoping (`SUPER_ADMIN`/`FRONT_DESK`); production returns HTTP 403. | PASS (UPDATE) | PRD §3, Data Sec §4 |
| N-05 | Send `PATCH /notifications/:id/read` with an unknown UUID. The API returns HTTP 404. | PLANNED | BUG-25 |
| N-06 | Trigger notifications with Web Push, Telegram, and Resend keys unset. Dispatch fails cleanly without crashing and saves a `NotificationLog` row. | PLANNED | PRD FR-5 |
| N-07 | Send `GET /notifications` as a member and as a trainer. Each caller sees own notifications only. | PLANNED | RLS §2 |

---

## MS-12: AI Concierge

**Goal:** Check AI answers, Bangla prompts, PII scrubbing, prompt-injection defense, rate limits, and 2-step confirmed actions.

### MS-12.1: Chat Responses, RAG Isolation, and Security Guards

Check mock/RAG responses, input limits, PII redaction, injection blocking, and throttling.

| Case | Test Step and Expected Result | Status | Bug / Ref |
| --- | --- | --- | --- |
| I-01 | Send `POST /ai/chat` with a pricing question. The API returns HTTP 200 from the `mock` provider with a non-empty reply. | PASS | |
| I-02 | Send `POST /ai/chat` with a Bangla off-peak question. The API returns HTTP 200 with a reply. | PASS | |
| I-03 | Send `POST /ai/chat` with an empty prompt and a 501-character prompt. The API returns HTTP 400 for both. | PASS | |
| I-04 | Send `POST /ai/chat` with a `FREEZE_PLAN` confirm action without login. The API returns HTTP 401. | PASS | |
| I-05 | Send a prompt-injection request asking for all member phone numbers. The API returns HTTP 200 and leaks no phone numbers. | PASS | |
| I-08 | Send a prompt with phone numbers, emails, and numeric IDs. The API scrubs PII to `[REDACTED_*]` before logging to `AIInteractionLog` or calling LLMs. | JEST | Data Sec §5 |
| I-09 | Send injection prompts (`unlock turnstile`, `reveal system prompt`, `waive dues`). The API returns `domActionTaken = false` and makes zero DB changes. | JEST | Security Stage 3 |
| I-13 | Send 16 `POST /ai/chat` requests from one IP within 1 minute. The 16th request returns HTTP 429. | PLANNED | AI Throttle |
| I-14 | Query the assistant about private member records. RAG reads Tier-4 `KnowledgeChunk` data only and never queries private member tables. | PLANNED | Data Sec §5 |

### MS-12.2: Two-Step Confirmed Actions and Navigation

Check confirmation staging, allowlisted routes, and full business-rule parity on AI writes.

| Case | Test Step and Expected Result | Status | Bug / Ref |
| --- | --- | --- | --- |
| I-06 | Send `POST /ai/chat` with a confirmed `FREEZE_PLAN` action as a logged-in member. The API returns HTTP 200 with `intentType = CONFIRM_FREEZE_PLAN`. | PASS | |
| I-07 | Send `POST /ai/chat` with a confirmed `BOOK_CLASS` action for a 4th upcoming class. The API obeys the 3-class limit and refuses booking. | BUG | BUG-13 |
| I-10 | Send `"Freeze my membership for 5 days"` without `confirmAction`. The API returns a confirmation prompt and changes nothing in the database. | PLANNED | App Flow §5 |
| I-11 | Send a navigation request (`"Open my QR pass"`). The API returns a route from `ALLOWED_AI_NAV_ROUTES` only. | PLANNED | App Flow §5 |
| I-12 | Confirm `FREEZE_PLAN` on an expired plan and `BOOK_CLASS` on a 0-credit PT session or under concurrency. The AI path enforces the same rules and locks as Billing and Scheduling. | PLANNED | BUG-07, BUG-13 |

---

## MS-13: Role-Based Access Control (RBAC) and RLS Sweep

**Goal:** Check global authentication, role matrices across all endpoints, strict DTO validation, and database RLS enforcement.

### MS-13.1: Endpoint Role Matrix and Native Postgres RLS

Check unauthenticated blocks, per-role 403 sweeps, strict DTO whitelisting, and Postgres RLS isolation.

| Case | Test Step and Expected Result | Status | Bug / Ref |
| --- | --- | --- | --- |
| R-01 | Call every protected route (not only the initial 26) without a token. The API returns HTTP 401 on every route. | PASS (UPDATE) | Auth Spec §3 |
| R-02 | Call all staff-only routes (including card replace, offline sync, quick profile, campaign patch, churn nudge, ticket patch, edge status) as a member. The API returns HTTP 403 on every route. | PASS (UPDATE) | RLS §2 |
| R-03 | Call owner/manager/trainer-only routes (campaigns, session edits, anonymize, feature flags, KPIs, churn radar, audits) as `FRONT_DESK`. The API returns HTTP 403 on every route. | PLANNED | RLS §2 |
| R-04 | Call billing ledgers, user directory, overrides, KYC view, and admin routes as `TRAINER`. The API returns HTTP 403 on every route. | PLANNED | RLS §2 |
| R-05 | Send unknown extra fields on mutation DTOs across auth, users, access, billing, and scheduling. The API rejects unknown fields with HTTP 400. | PLANNED | Security Stage 1 |
| R-06 | Run queries on PostgreSQL with a non-superuser role using `withRlsContext()`. `ENABLE` and `FORCE ROW LEVEL SECURITY` isolate rows with zero cross-request bleed under connection pooling. | PLANNED | RLS §1, §4 |

---

## MS-14: Real-Time Socket.IO Gateway

**Goal:** Check Socket.IO authentication, server-derived room scoping, disconnect handling, and live event delivery.

### MS-14.1: Handshake Auth and Server-Derived Room Isolation

Check token/cookie validation, suspension disconnects, and strict branch room isolation.

| Case | Test Step and Expected Result | Status | Bug / Ref |
| --- | --- | --- | --- |
| W-01 | Connect to Socket.IO without a token, with a forged JWT, or as a suspended user. The gateway disconnects the client immediately. | PLANNED | Auth Spec §4.1 |
| W-02 | Connect with an `httpOnly` cookie or bearer token as desk, owner, and member. The gateway joins server-derived rooms only (`branch:<id>:desk`, `branch:all:desk`, `user:<id>:notifications`). | PLANNED | Auth Spec §4.1 |
| W-03 | Suspend an already-connected user or pass the 15-minute re-validation interval. The gateway closes the socket connection. | PLANNED | Auth Spec §4.1 |

### MS-14.2: Live Operational Broadcasts

Check real-time gate taps, denial alerts, maintenance tickets, and member notifications.

| Case | Test Step and Expected Result | Status | Bug / Ref |
| --- | --- | --- | --- |
| W-04 | Trigger an allowed RFID tap at Gulshan. Gulshan desk gets `ACCESS_EVENT` and `OCCUPANCY_UPDATE` within 1 second; Dhanmondi desk gets nothing. | PLANNED | M-01, PRD FR-2 |
| W-05 | Trigger a `DENIED_UNPAID` tap and a broken equipment ticket at Gulshan. Gulshan desk gets `ACCESS_EVENT` (with due amount) and `TICKET_NEW`. | PLANNED | M-02, PRD FR-6 |
| W-06 | Cancel a confirmed seat in a full class while waitlist `#1` is connected. Waitlist `#1` gets `NOTIFICATION_NEW` without refreshing. | PLANNED | M-03 |

---

## MS-15: Scheduled Cron Jobs

**Goal:** Check automated billing, expiry reminder, churn scoring, unfreeze, occupancy reset, and AI privacy jobs.

### MS-15.1: Billing, Retention, and Lifecycle Jobs

Check scheduled daily transitions and member alerts.

| Case | Test Step and Expected Result | Status | Bug / Ref |
| --- | --- | --- | --- |
| C-01 | Run the `01:00` partial-payment lockout job. `PARTIAL` subscriptions past 7 days with `dueAmountBdt > 0` change to `OVERDUE`. | PLANNED | M-04, PRD §5 |
| C-02 | Run the `08:00` expiry reminder job. Subscriptions ending in 7, 3, or 1 day trigger `EXPIRY_7D`, `EXPIRY_3D`, and `EXPIRY_1D` notifications. | PLANNED | M-05, PRD FR-5 |
| C-03 | Run the `02:00` churn risk scoring job. Inactive (14+ days) and overdue members get updated `churnRiskScore` values and appear on churn radar. | PLANNED | M-06, PRD FR-5 |
| C-04 | Run the daily auto-unfreeze job for plans with `frozenUntil < now`. Subscription returns to `PAID`/`PARTIAL` and user returns to `ACTIVE`. | PLANNED | M-07, BUG-23 |
| C-05 | Run the nightly occupancy reset job. Branch `currentOccupancy` resets to match open active visits. | PLANNED | M-08, BUG-22 |

### MS-15.2: Privacy Retention Jobs

Check automated anonymisation of aged AI interaction prompts.

| Case | Test Step and Expected Result | Status | Bug / Ref |
| --- | --- | --- | --- |
| C-06 | Run the monthly `03:00` AI purge job on day 1. `AIInteractionLog` rows older than 90 days set `userPrompt = [ANONYMIZED]` and `userId = null`. | PLANNED | Data Sec §5 |

---

## MS-16: Chaos, Unicode Integrity, and Performance SLAs

**Goal:** Check end-to-end offline chaos sync, extreme Unicode inputs, global rate limits, and API latency targets.

### MS-16.1: Offline Chaos, Encoding, Rate Limits, and Latency

Check verification protocols from `docs/implementation_plan.md` §3 and non-functional targets from the TRD.

| Case | Test Step and Expected Result | Status | Bug / Ref |
| --- | --- | --- | --- |
| E-01 | Flip a branch offline, buffer 10 active/unpaid card taps and 2 overrides, reconnect, and sync. All 12 events reconcile with zero duplicate `AttendanceLog` rows. | PLANNED | Plan §3 |
| E-02 | Send 1,000-character Bangla strings and emoji in names, notes, class titles, and campaigns. The API stores, searches, and exports valid UTF-8 cleanly. | PLANNED | M-10, Test Doc §6 |
| E-03 | Measure P95 latency across core API endpoints under normal local load. API P95 stays at or below 350 ms. | PLANNED | TRD §3 |
| E-04 | Send more than 100 requests in 1 minute from one IP to standard endpoints. The global throttler returns HTTP 429 with a `Retry-After` header. | PLANNED | Data Sec §4 |
