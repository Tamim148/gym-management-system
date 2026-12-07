# API Test Stories (ASD-STE100)

## Purpose

This document lists all API tests in `tests/api/run-api-tests.ts`.
Each main story groups related API features.
Each sub-story groups related test cases.
This document uses ASD-STE100 rules: short sentences, active voice, simple present tense, and consistent technical names.

## Test Run Summary

- **Source Script:** `tests/api/run-api-tests.ts`
- **Result File:** `tests/api/results/api-test-results.md`
- **Last Run:** `2026-12-07T11:09:10.094Z` against `http://localhost:4000`
- **Total Requests:** 356 HTTP requests
- **Total Cases:** 201 (173 `PASS`, 0 `FAIL`, 28 `BUG` confirmed, 0 `FIXED`)

| Main Story | Area | Cases | Total | Pass | Bug |
| --- | --- | --- | ---: | ---: | ---: |
| MS-01 | Health | H-01 | 1 | 1 | 0 |
| MS-02 | Auth | A-01 to A-25 | 25 | 21 | 4 |
| MS-03 | Users | U-01 to U-32 | 32 | 30 | 2 |
| MS-04 | Access | X-01 to X-39 | 39 | 36 | 3 |
| MS-05 | Billing | P-01 to P-35 | 35 | 27 | 8 |
| MS-06 | Scheduling | S-01 to S-27 | 27 | 20 | 7 |
| MS-07 | Facility | F-01 to F-15 | 15 | 14 | 1 |
| MS-08 | Branches | B-01 to B-03 | 3 | 3 | 0 |
| MS-09 | Admin | D-01 to D-09 | 9 | 8 | 1 |
| MS-10 | Leads | L-01 to L-02 | 2 | 2 | 0 |
| MS-11 | Notifications | N-01 to N-04 | 4 | 3 | 1 |
| MS-12 | AI | I-01 to I-07 | 7 | 6 | 1 |
| MS-13 | RBAC | R-01 to R-02 | 2 | 2 | 0 |

---

## MS-01: System Health

**Goal:** Check that the API server and the database work correctly.

### MS-01.1: Database Connectivity Check

Check that the health endpoint reports a connected database.

| Case | Test Step and Expected Result | Status | Bug |
| --- | --- | --- | --- |
| H-01 | Send `GET /health`. The API returns HTTP 200 with `status = ok` and `database = connected`. | PASS | |

---

## MS-02: Authentication and Session Control

**Goal:** Check user login, new member registration, OTP verification, token refresh, and logout.

### MS-02.1: User Login and Credential Checks

Check that valid users log in and invalid or blocked accounts fail with HTTP 401 or 400.

| Case | Test Step and Expected Result | Status | Bug |
| --- | --- | --- | --- |
| A-01 | Send `POST /auth/login` with a valid email. The API returns HTTP 200, profile data, access token, and auth cookies. | PASS | |
| A-02 | Send `POST /auth/login` with a local `01XXXXXXXXX` phone number. The API normalises the phone and returns HTTP 200. | PASS | |
| A-03 | Send `POST /auth/login` with a wrong password. The API rejects the request with HTTP 401. | PASS | |
| A-04 | Send `POST /auth/login` for an unknown user. The API rejects the request with HTTP 401. | PASS | |
| A-05 | Send `POST /auth/login` for a suspended account. The API rejects the request with HTTP 401. | PASS | |
| A-06 | Send `POST /auth/login` for an inactive account. The API rejects the request with HTTP 401. | PASS | |
| A-07 | Send `POST /auth/login` with an identifier under 3 characters. The API returns HTTP 400. | PASS | |
| A-25 | Send `POST /auth/login` with `isSharedTablet = true` for desk staff. The API returns HTTP 200. | PASS | |

### MS-02.2: Current User Profile and Token Guards

Check that `GET /auth/me` preserves Bangla text and blocks missing or forged tokens.

| Case | Test Step and Expected Result | Status | Bug |
| --- | --- | --- | --- |
| A-08 | Send `GET /auth/me` with a valid member token. The API returns HTTP 200 and keeps the Bangla-script name intact. | PASS | |
| A-09 | Send `GET /auth/me` without a token. The API returns HTTP 401. | PASS | |
| A-10 | Send `GET /auth/me` with a forged JWT token. The API returns HTTP 401. | PASS | |

### MS-02.3: Registration and OTP Verification

Check member self-registration, input validation, OTP verification, and OTP lockout rules.

| Case | Test Step and Expected Result | Status | Bug |
| --- | --- | --- | --- |
| A-11 | Send `POST /auth/register` with a Bangla name and valid data. The API returns HTTP 201 and a 6-digit dev OTP. | PASS | |
| A-12 | Send `POST /auth/verify-otp` with the issued OTP code. The API returns HTTP 200 with `verified = true`. | PASS | |
| A-13 | Send `POST /auth/verify-otp` again with the same used OTP code. The API rejects the replay with HTTP 400. | PASS | |
| A-14 | Send `POST /auth/verify-otp` with 3 wrong codes, then the right code. The API locks the OTP and returns HTTP 400. | PASS | |
| A-15 | Send `POST /auth/register` with an existing phone number. The API returns HTTP 409. | PASS | |
| A-16 | Send `POST /auth/register` with a password under 10 characters. The API returns HTTP 400. | PASS | |
| A-17 | Send `POST /auth/register` with an unknown branch ID. The API returns HTTP 400. | PASS | |
| A-18 | Send `POST /auth/register` with a non-Bangladesh phone string. The API must reject the request with HTTP 400. | BUG | BUG-12 |
| A-19 | Register with Bangla digits (`০১৭…`) and log in with ASCII digits (`017…`). The API must normalise digits and return HTTP 200. | BUG | BUG-12 |
| A-20 | Call `GET /auth/me` with a token from an unverified registration. The API must block access with HTTP 401 or 403. | BUG | BUG-11 |

### MS-02.4: Token Refresh and Logout

Check refresh-token rotation, reuse detection, cookie clearing, and post-logout access revocation.

| Case | Test Step and Expected Result | Status | Bug |
| --- | --- | --- | --- |
| A-21 | Refresh a token, then reuse the old refresh cookie. The API returns HTTP 401 and revokes the token family. | PASS | |
| A-22 | Send `POST /auth/refresh` without a refresh cookie. The API returns HTTP 401. | PASS | |
| A-23 | Send `POST /auth/logout` with a refresh cookie. The API clears cookies and blocks later refresh calls with HTTP 401. | PASS | |
| A-24 | Send `POST /auth/logout`, then call `GET /auth/me` with the old access token. The API must return HTTP 401. | BUG | BUG-24 |

---

## MS-03: Users, Onboarding, KYC, and Anonymisation

**Goal:** Check user directory access, profile updates, desk onboarding, KYC handling, and account anonymisation.

### MS-03.1: User Directory Search and Branch Scoping

Check that search supports Bangla text and that roles only see allowed users.

| Case | Test Step and Expected Result | Status | Bug |
| --- | --- | --- | --- |
| U-01 | Send `GET /users?search=রফিকুল` as admin. The API returns HTTP 200 and finds the Bangla-script member. | PASS | |
| U-02 | Send `GET /users?search=akter` as admin. The API returns HTTP 200 with case-insensitive matches. | PASS | |
| U-03 | Send `GET /users` as a branch manager. The API returns HTTP 200 with users from that manager's branch only. | PASS | |
| U-04 | Send `GET /users?branchId=<other>` as a branch manager. The API returns HTTP 403. | PASS | |
| U-05 | Send `GET /users` as a family primary payer. The API returns HTTP 200 with exactly 4 dependents. | PASS | |
| U-06 | Send `GET /users` as a trainer. The API returns HTTP 403. | PASS | |

### MS-03.2: Profile Read, Quick Profile, and Self-Edit

Check profile access boundaries, desk quick-profile data, and member self-edit validation.

| Case | Test Step and Expected Result | Status | Bug |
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

### MS-03.3: Front-Desk Member Onboarding

Check RFID assignment, duplicate checks, branch locks, family limits, and role restrictions.

| Case | Test Step and Expected Result | Status | Bug |
| --- | --- | --- | --- |
| U-16 | Send `POST /users/onboard` with a Bangla name and RFID card as front desk. The API returns HTTP 201 and assigns the card. | PASS | |
| U-17 | Send `POST /users/onboard` with an active RFID UID. The API returns HTTP 409. | PASS | |
| U-18 | Send `POST /users/onboard` with an existing phone number. The API returns HTTP 409. | PASS | |
| U-19 | Send `POST /users/onboard` for another branch as front desk. The API returns HTTP 403. | PASS | |
| U-20 | Send `POST /users/onboard` to add a 5th dependent to a family payer. The API returns HTTP 409. | PASS | |
| U-21 | Send `POST /users/onboard` as a member. The API returns HTTP 403. | PASS | |
| U-22 | Send `POST /users/onboard` as a trainer. The API returns HTTP 403. | PASS | |
| U-23 | Send `POST /users/onboard` with a staff account as `primaryPayerId`. The API must reject the request with HTTP 400 or 409. | BUG | BUG-19 |

### MS-03.4: KYC Upload and Audited Viewing

Check KYC image sanitisation, access rules, and audit logging.

| Case | Test Step and Expected Result | Status | Bug |
| --- | --- | --- | --- |
| U-24 | Upload a PNG KYC image as a member, then view it as front desk. The API converts it to WebP and logs `KYC_DOCUMENT_VIEWED`. | PASS | |
| U-25 | Upload non-image bytes to `POST /users/:id/kyc`. The API returns HTTP 400. | PASS | |
| U-26 | Upload a KYC image for another member. The API returns HTTP 403. | PASS | |
| U-27 | Send `GET /users/:id/kyc` as a member. The API returns HTTP 403. | PASS | |
| U-28 | Send `GET /users/:id/kyc` for a user without a KYC document. The API returns HTTP 404. | PASS | |

### MS-03.5: Account Anonymisation

Check self-anonymisation, credential revocation, and role limits.

| Case | Test Step and Expected Result | Status | Bug |
| --- | --- | --- | --- |
| U-29 | Send `DELETE /users/:id/anonymize` as self. The API returns HTTP 200, blocks later login, and blocks RFID gate entry. | PASS | |
| U-30 | Send `DELETE /users/:id/anonymize` for another member. The API returns HTTP 403. | PASS | |
| U-31 | Send `DELETE /users/:id/anonymize` for a staff account as branch manager. The API must return HTTP 403. | BUG | BUG-05 |
| U-32 | Send `DELETE /users/:id/anonymize` with an unknown user ID. The API returns HTTP 404. | PASS | |

---

## MS-04: Turnstile Access and Gate Control

**Goal:** Check RFID and QR entry rules, manual overrides, card replacement, offline edge sync, and gate logs.

### MS-04.1: RFID Gate Verification and Subscription Rules

Check occupancy updates, anti-passback, roaming, payment grace, off-peak hours, and card status.

| Case | Test Step and Expected Result | Status | Bug |
| --- | --- | --- | --- |
| X-01 | Send `POST /access/verify` for a paid member. The API allows entry and increases branch occupancy by 1. | PASS | |
| X-02 | Tap the same card again within 30 minutes. The API denies entry with an anti-passback reason. | PASS | |
| X-03 | Tap a VIP roaming member card at another branch. The API returns `ALLOWED`. | PASS | |
| X-04 | Tap a single-branch member card at another branch. The API returns `DENIED_WRONG_BRANCH`. | PASS | |
| X-05 | Tap an overdue member card. The API returns `DENIED_UNPAID` with the due amount. | PASS | |
| X-06 | Tap a partial payer card within the 7-day grace window. The API returns `ALLOWED`. | PASS | |
| X-07 | Tap a partial payer card past the 7-day grace window. The API returns `DENIED_UNPAID` with a grace reason. | PASS | |
| X-08 | Tap a frozen member card. The API returns `DENIED_FROZEN`. | PASS | |
| X-09 | Tap an expired member card. The API returns `DENIED_EXPIRED`. | PASS | |
| X-10 | Tap a cancelled member card. The API returns `DENIED_EXPIRED`. | PASS | |
| X-11 | Tap a suspended account card. The API returns `DENIED_FROZEN`. | PASS | |
| X-12 | Tap a card for a member without a subscription. The API returns `DENIED_EXPIRED`. | PASS | |
| X-13 | Tap an off-peak card at 10:00 and at 14:00 Dhaka time. The API denies entry at 10:00 and allows entry at 14:00. | PASS | |
| X-14 | Tap a `LOST` card, then tap its replacement card. The API denies the lost card and allows the replacement card. | PASS | |
| X-15 | Tap an unknown RFID card UID. The API denies entry. | PASS | |
| X-16 | Send `POST /access/verify` without `cardUid` or `qrToken`. The API denies entry. | PASS | |
| X-17 | Send `POST /access/verify` with a non-UUID `branchId`. The API returns HTTP 400. | PASS | |
| X-18 | Send `POST /access/verify` with an unknown branch UUID. The API denies entry. | PASS | |

### MS-04.2: QR Pass, Auth Guards, and Idempotency

Check rotating QR entry, tampered QR rejection, caller authorization, and event idempotency.

| Case | Test Step and Expected Result | Status | Bug |
| --- | --- | --- | --- |
| X-19 | Get a 60-second QR pass from `GET /access/qr-pass` and verify it at the gate. The API returns `allowed = true`. | PASS | |
| X-20 | Modify characters in a QR pass token and send `POST /access/verify`. The API returns `allowed = false`. | PASS | |
| X-21 | Send `POST /access/verify` without an auth token. The API returns HTTP 401. | PASS | |
| X-22 | Send `POST /access/verify` as a member using another member's card UID. The API must return HTTP 403. | BUG | BUG-01 |
| X-23 | Send `POST /access/verify` twice with the same `clientEventId`. The API returns the same log ID with `Idempotent replay`. | PASS | |

### MS-04.3: Manual Gate Overrides

Check override logging, owner alerts, monthly caps, payload validation, and role boundaries.

| Case | Test Step and Expected Result | Status | Bug |
| --- | --- | --- | --- |
| X-24 | Send `POST /access/override` as front desk with Bangla notes. The API logs `MANUAL_OVERRIDE`, writes an audit row, and alerts the owner. | PASS | |
| X-25 | Send a 3rd override in the same month for one member. The API returns HTTP 409. | PASS | |
| X-26 | Send `POST /access/override` with notes under 10 characters. The API returns HTTP 400. | PASS | |
| X-27 | Send `POST /access/override` with a reason outside the approved list. The API returns HTTP 400. | PASS | |
| X-28 | Send `POST /access/override` for another branch as front desk. The API returns HTTP 403. | PASS | |
| X-29 | Send `POST /access/override` as a member or a trainer. The API returns HTTP 403. | PASS | |

### MS-04.4: RFID Card Replacement

Check replacement fee billing, old card retirement, duplicate UID checks, and branch locks.

| Case | Test Step and Expected Result | Status | Bug |
| --- | --- | --- | --- |
| X-30 | Send `POST /access/cards/replace` as front desk. The API charges 300 BDT, marks the old card `LOST`, and activates the new card. | PASS | |
| X-31 | Send `POST /access/cards/replace` with a UID already in use. The API returns HTTP 409. | PASS | |
| X-32 | Send `POST /access/cards/replace` for a member of another branch. The API returns HTTP 403. | PASS | |

### MS-04.5: Offline Edge Sync and Gate Logs

Check offline batch upload, replay skipping, override caps, unknown-user errors, and log scoping.

| Case | Test Step and Expected Result | Status | Bug |
| --- | --- | --- | --- |
| X-33 | Send `POST /access/offline-sync` with 3 buffered events as front desk. The API processes all 3 events. | PASS | |
| X-34 | Send the same 3-event batch again. The API must skip all 3 events (`skipped = 3`). | BUG | BUG-21 |
| X-35 | Send `POST /access/offline-sync` for another branch. The API returns HTTP 403. | PASS | |
| X-36 | Send an offline override for a member already at the monthly cap of 2. The API must reject or skip the override. | BUG | BUG-10 |
| X-37 | Send an offline override for an unknown user ID. The API returns a clean HTTP 4xx error instead of HTTP 500. | PASS | |
| X-38 | Send `GET /access/logs` as front desk. The API returns HTTP 200 with own-branch logs and member names. | PASS | |
| X-39 | Send `GET /access/logs` for another branch as desk, or as a member. The API returns HTTP 403. | PASS | |

---

## MS-05: Billing, Subscriptions, and Promo Campaigns

**Goal:** Check public plans, checkout, promo codes, partial payments, IPN webhooks, freezes, billing records, and campaigns.

### MS-05.1: Public Plans and Campaigns

Check public catalog ordering and visibility of active campaigns.

| Case | Test Step and Expected Result | Status | Bug |
| --- | --- | --- | --- |
| P-01 | Send `GET /billing/plans`. The API returns HTTP 200 with at least 4 plans sorted from lowest to highest price. | PASS | |
| P-02 | Send `GET /billing/campaigns`. The API must hide paused and expired promo codes from the public list. | BUG | BUG-20 |

### MS-05.2: Checkout, Promo Codes, and Family Discounts

Check plan purchase, promo validation, redemption limits, family discounts, and error handling.

| Case | Test Step and Expected Result | Status | Bug |
| --- | --- | --- | --- |
| P-03 | Buy the Monthly plan with `MOCK_BKASH` as a member without a plan. The API clears payment and allows gate entry. | PASS | |
| P-04 | Buy the Monthly plan with promo `TSTBOISHAKH` (10%). The API charges 3,150 BDT with a 350 BDT discount. | PASS | |
| P-05 | Use Uttara-only promo `TSTUTTARA` as a Gulshan member and an Uttara member. The API returns HTTP 400 for Gulshan and HTTP 201 for Uttara. | PASS | |
| P-06 | Checkout with expired, paused, or unknown promo codes. The API returns HTTP 400 for each code. | PASS | |
| P-07 | Checkout with lowercase and padded promo code `' tstboishakh '`. The API accepts the code and returns HTTP 201. | PASS | |
| P-08 | Redeem single-use promo `TSTVICTORY` twice. The first checkout returns HTTP 201 and the second returns HTTP 409. | PASS | |
| P-09 | Checkout with promo `TSTEKUSHEY` and `simulateMode = FAIL`. The API must keep `redemptionCount = 0`. | BUG | BUG-08 |
| P-10 | Checkout for a dependent as their family primary payer. The API applies the 15% family discount (2,975 BDT). | PASS | |
| P-11 | Checkout for an unrelated member as a member. The API returns HTTP 403. | PASS | |
| P-17 | Checkout with an unknown `planId`. The API returns HTTP 404. | PASS | |
| P-18 | Checkout with an unsupported payment method (`BITCOIN`). The API returns HTTP 400. | PASS | |
| P-19 | Checkout for another branch's member as front desk. The API returns HTTP 403. | PASS | |
| P-35 | Sell a plan to a `SUSPENDED` member as front desk. The API must keep the account status `SUSPENDED`. | BUG | BUG-06 |

### MS-05.3: Partial Payments and Due Settlement

Check partial payment creation, step-by-step settlement, and authorization checks.

| Case | Test Step and Expected Result | Status | Bug |
| --- | --- | --- | --- |
| P-12 | Create a partial payment (1,000 BDT), settle 1,000 BDT, settle the rest, then settle again. Status reaches `PAID`, and the extra call returns HTTP 400. | PASS | |
| P-13 | Call `POST /billing/subscriptions/:id/settle-due` as a member or cross-branch desk. The API returns HTTP 403. | PASS | |

### MS-05.4: Pending Payments and Signed IPN Webhooks

Check browser-drop recovery via IPN, signature checks, and secret protection.

| Case | Test Step and Expected Result | Status | Bug |
| --- | --- | --- | --- |
| P-14 | Create a `BROWSER_DROP` checkout, then post the signed IPN twice. The first IPN activates the subscription; the second returns `alreadyProcessed = true`. | PASS | |
| P-15 | Send `POST /billing/payments/ipn` with an invalid signature. The API returns HTTP 401. | PASS | |
| P-16 | Inspect the checkout response from P-14. The API must not return a valid `ipnSignature` to the client. | BUG | BUG-02 |

### MS-05.5: Membership Freeze Rules

Check freeze duration limits, gate blocking, duplicate freezes, and expired-plan protection.

| Case | Test Step and Expected Result | Status | Bug |
| --- | --- | --- | --- |
| P-20 | Freeze own plan for 7 days, tap the gate, then freeze again. Status becomes `FROZEN`, gate denies entry, and the second freeze returns HTTP 400. | PASS | |
| P-21 | Request a freeze of 2 days and a freeze of 31 days. The API returns HTTP 400 for both. | PASS | |
| P-22 | Freeze another member's subscription as a member. The API returns HTTP 403. | PASS | |
| P-23 | Freeze an already-expired subscription for 30 days. The API must reject the request with HTTP 400. | BUG | BUG-07 |

### MS-05.6: Billing Records Access Control

Check subscription and transaction list scoping across members, payers, managers, and trainers.

| Case | Test Step and Expected Result | Status | Bug |
| --- | --- | --- | --- |
| P-24 | Send `GET /billing/subscriptions` as a member and as a payer. The member sees own plans; the payer also sees dependents. | PASS | |
| P-25 | Send `GET /billing/subscriptions` as a branch manager. The API returns subscriptions for that branch only. | PASS | |
| P-26 | Send `GET /billing/subscriptions` and `GET /billing/transactions` as a trainer. The API must return HTTP 403 for both. | BUG | BUG-17 |
| P-27 | Send `GET /billing/transactions` as a member and across branches as a manager. Member sees own rows; manager gets HTTP 403. | PASS | |

### MS-05.7: Campaign Administration

Check owner-only campaign creation, validation, and status updates.

| Case | Test Step and Expected Result | Status | Bug |
| --- | --- | --- | --- |
| P-28 | Create a Bengali-named campaign as owner. The API returns HTTP 201 and uppercases the promo code. | PASS | |
| P-29 | Create a campaign with a duplicate promo code. The API returns HTTP 409. | PASS | |
| P-30 | Create a campaign as a branch manager. The API returns HTTP 403. | PASS | |
| P-31 | Create a campaign with `endDate` before `startDate`. The API returns HTTP 400. | PASS | |
| P-32 | Create a `PERCENTAGE` campaign with `discountValue = 150`. The API must return HTTP 400. | BUG | BUG-15 |
| P-33 | Pause a campaign as owner and patch an unknown campaign ID. The API returns HTTP 200 and HTTP 404. | PASS | |
| P-34 | Update a campaign so `endDate` is before `startDate`. The API must return HTTP 400. | BUG | BUG-15 |

---

## MS-06: Class Scheduling, Bookings, and Attendance

**Goal:** Check session discovery, member booking rules, trainer schedule management, cancellation, and attendance tracking.

### MS-06.1: Session Listing and Filters

Check active counts, cancelled-session filtering, and branch filtering.

| Case | Test Step and Expected Result | Status | Bug |
| --- | --- | --- | --- |
| S-01 | Send `GET /scheduling/sessions` as a member. The API returns confirmed and waitlist counts and hides cancelled classes. | PASS | |
| S-02 | Send `GET /scheduling/sessions?includeCancelled=true`. The API includes cancelled classes. | PASS | |
| S-03 | Send `GET /scheduling/sessions?branchId=<uttara>`. The API returns sessions for Uttara only. | PASS | |

### MS-06.2: Member Booking, Waitlists, and Eligibility

Check waitlists, duplicate bookings, promotion alerts, class limits, PT credits, and member eligibility.

| Case | Test Step and Expected Result | Status | Bug |
| --- | --- | --- | --- |
| S-04 | Book a full HIIT class as a member. The API returns HTTP 201 with `status = WAITLISTED` and `waitlistOrder = 2`. | PASS | |
| S-05 | Book the same full class again as the same member. The API returns HTTP 409. | PASS | |
| S-06 | Cancel a confirmed seat in the full class. The API promotes waitlist `#1` and sends a `WAITLIST_PROMOTED` notification. | PASS | |
| S-07 | Book a 4th upcoming group class as a member who holds 3. The API returns HTTP 409. | PASS | |
| S-08 | Book a PT session as a member with 3 credits. The API returns HTTP 201 and reduces `remainingCredits` to 2. | PASS | |
| S-09 | Book a PT session as a member with 0 credits. The API must refuse the booking with HTTP 402, 403, or 409. | BUG | BUG-03 |
| S-10 | Book a class as a member with overdue dues. The API must refuse the booking with HTTP 402, 403, or 409. | BUG | BUG-04 |
| S-11 | Book a class at another branch as a single-branch member. The API must refuse the booking with HTTP 403 or 409. | BUG | BUG-04 |
| S-12 | Book a cancelled class and an unknown session ID. The API returns HTTP 404 for both. | PASS | |

### MS-06.3: Session Creation and Editing

Check trainer/manager creation, 15-minute overlap buffers, validation, and edit protections.

| Case | Test Step and Expected Result | Status | Bug |
| --- | --- | --- | --- |
| S-13 | Create a Bangla-titled class as a trainer, then create another within 15 minutes. The first returns HTTP 201; the overlap returns HTTP 409. | PASS | |
| S-14 | Create a class for another trainer or another branch as a trainer. The API returns HTTP 403 for both. | PASS | |
| S-15 | Create a class with `endTime` before `startTime`, or `maxCapacity = 0`. The API returns HTTP 400 for both. | PASS | |
| S-16 | Schedule an open availability slot for an own-branch trainer as manager. The API returns HTTP 201. | PASS | |
| S-17 | Send `POST /scheduling/sessions` as a member or front desk. The API returns HTTP 403. | PASS | |
| S-18 | Rename own class as a trainer, then edit another trainer's class. Own edit returns HTTP 200; other trainer returns HTTP 403. | PASS | |
| S-19 | Move own class to another branch via `PATCH /scheduling/sessions/:id` as a trainer. The API must return HTTP 403. | BUG | BUG-14 |
| S-20 | Reduce `maxCapacity` below confirmed seats via `PATCH /scheduling/sessions/:id`. The API must return HTTP 400 or 409. | BUG | BUG-14 |

### MS-06.4: Session Cancellation, Attendance, and Member Bookings

Check cancellation notices, credit refund rules, attendance marking, and booking ownership.

| Case | Test Step and Expected Result | Status | Bug |
| --- | --- | --- | --- |
| S-21 | Cancel a booked class without a reason, then with a Bangla reason. Without reason returns HTTP 400; with reason returns HTTP 200 and notifies members. | PASS | |
| S-22 | Check PT credits after cancelling a `GROUP_CLASS`. The API must not add a free PT credit (`remainingCredits` stays 2). | BUG | BUG-09 |
| S-23 | Delete a class that has no bookings without a reason. The API returns HTTP 200. | PASS | |
| S-24 | Mark attendance `ATTENDED`, send invalid status `PRESENT`, and mark as another trainer. The API returns HTTP 200, 400, and 403. | PASS | |
| S-25 | Mark a cancelled booking as `ATTENDED`. The API must return HTTP 400 or 409. | BUG | BUG-16 |
| S-26 | Send `GET /scheduling/bookings/me` as a member. The API returns HTTP 200 with the member's bookings. | PASS | |
| S-27 | Cancel another member's booking as a member. The API returns HTTP 403. | PASS | |

---

## MS-07: Facility Lockers and Equipment Maintenance

**Goal:** Check smart locker claiming, equipment QR lookup, maintenance ticket reporting, and resolution workflows.

### MS-07.1: Smart Locker Management

Check locker listing, single-locker claim/release rules, conflict handling, and branch security.

| Case | Test Step and Expected Result | Status | Bug |
| --- | --- | --- | --- |
| F-01 | Send `GET /facility/lockers` as front desk. The API returns HTTP 200 with own-branch lockers and current occupants. | PASS | |
| F-02 | Send `GET /facility/lockers?branchId=<other>` as front desk. The API returns HTTP 403. | PASS | |
| F-03 | Claim a locker, try to claim a second locker, then tap the first again. The API returns `CLAIMED`, HTTP 409, then `RELEASED`. | PASS | |
| F-04 | Tap a locker held by another member. The API returns HTTP 409. | PASS | |
| F-05 | Tap another member's locker as a member while sending their card UID. The API must return HTTP 403. | BUG | BUG-01 |
| F-06 | Tap a locker at another branch as a single-branch member. The API returns HTTP 403. | PASS | |
| F-07 | Tap an unknown locker ID. The API returns HTTP 404. | PASS | |

### MS-07.2: Equipment Lookup and Maintenance Tickets

Check QR lookup, Bangla fault reporting, photo uploads, role scoping, and automatic return to service.

| Case | Test Step and Expected Result | Status | Bug |
| --- | --- | --- | --- |
| F-08 | Send `GET /facility/equipment?branchId=<dhanmondi>` as a member. The API returns Dhanmondi equipment only. | PASS | |
| F-09 | Look up equipment by a valid QR token and an unknown QR token. The API returns HTTP 200 and HTTP 404. | PASS | |
| F-10 | Report a broken machine in Bangla via `POST /facility/tickets`. The API returns HTTP 201 and sets equipment status to `OUT_OF_ORDER`. | PASS | |
| F-11 | Submit tickets with no target, short text, and an unknown QR token. The API returns HTTP 400, 400, and 404. | PASS | |
| F-12 | Submit a ticket with a PNG photo attachment. The API returns HTTP 201 and stores a sanitised `photoUrl`. | PASS | |
| F-13 | List tickets as a member, as a branch manager, and across branches. Member sees own; manager sees branch; cross-branch returns HTTP 403. | PASS | |
| F-14 | Mark the last open ticket `RESOLVED` as branch manager. The API sets equipment status back to `OPERATIONAL`. | PASS | |
| F-15 | Update a ticket as a member, as a cross-branch manager, and with invalid status `FIXED`. The API returns HTTP 403, 403, and 400. | PASS | |

---

## MS-08: Branches and Edge Nodes

**Goal:** Check public branch information and branch edge-node online/offline controls.

### MS-08.1: Branch Directory and Edge-Node Status

Check public branch metadata and manager edge-node toggle permissions.

| Case | Test Step and Expected Result | Status | Bug |
| --- | --- | --- | --- |
| B-01 | Send `GET /branches`. The API returns HTTP 200 with 3 branches, coach lists, and staffed hours. | PASS | |
| B-02 | Toggle `edgeNodeOnline` to `false` and back to `true` as branch manager. The API returns HTTP 200 for both updates. | PASS | |
| B-03 | Toggle edge status for another branch, as a member, or with a string value. The API returns HTTP 403, 403, and 400. | PASS | |

---

## MS-09: Admin Analytics, Flags, Audits, and Exports

**Goal:** Check KPI dashboards, churn radar, feature flags, audit logs, and CSV transaction exports.

### MS-09.1: KPIs and Churn Radar

Check branch-scoped analytics and member retention nudges.

| Case | Test Step and Expected Result | Status | Bug |
| --- | --- | --- | --- |
| D-01 | Send `GET /admin/kpis` as owner and as branch manager. Owner gets 3 branches; manager gets 1 branch. | PASS | |
| D-02 | Send `GET /admin/kpis` as a member or front desk. The API returns HTTP 403. | PASS | |
| D-03 | Send `GET /admin/churn-radar` as owner and as Dhanmondi manager. Owner sees all high-risk members; manager sees own branch only. | PASS | |
| D-04 | Send a churn nudge for own branch, another branch, and an unknown ID. The API returns HTTP 201, 403, and 404. | PASS | |

### MS-09.2: Feature Flags and Audit Logs

Check owner-only feature flag updates and branch-scoped audit trails.

| Case | Test Step and Expected Result | Status | Bug |
| --- | --- | --- | --- |
| D-05 | Update a feature flag as owner, test `101%`, test unknown key, and test as manager. The API returns HTTP 200, 400, 404, and 403. | PASS | |
| D-06 | Send `GET /admin/audit-logs` as owner and as branch manager. Owner sees all logs with actor names; manager sees own branch only. | PASS | |

### MS-09.3: CSV Exports

Check CSV headers, Bangla characters, formula injection protection, UTF-8 BOM, and access limits.

| Case | Test Step and Expected Result | Status | Bug |
| --- | --- | --- | --- |
| D-07 | Onboard a `=HYPERLINK(...)` member, checkout, and download `GET /admin/exports/transactions.csv`. The API returns `text/csv`, preserves Bangla names, and neutralises the formula. | PASS | |
| D-08 | Check the first character of `GET /admin/exports/transactions.csv`. The API must start the file with UTF-8 BOM (`0xFEFF`) for Excel Bangla support. | BUG | BUG-18 |
| D-09 | Request `GET /admin/exports/transactions.csv` as a member. The API returns HTTP 403. | PASS | |

---

## MS-10: Public Leads

**Goal:** Check public free-pass lead capture, validation, and desk notification delivery.

### MS-10.1: Free-Pass Lead Submission

Check Bangla lead submission and strict payload validation.

| Case | Test Step and Expected Result | Status | Bug |
| --- | --- | --- | --- |
| L-01 | Send `POST /leads/free-pass` in Bangla for Uttara. The API returns HTTP 201 with a `VA-PASS-####` code and notifies Uttara desk. | PASS | |
| L-02 | Send `POST /leads/free-pass` with a bad phone, an extra `admin` field, and an unknown branch ID. The API returns HTTP 400, 400, and 404. | PASS | |

---

## MS-11: Notifications and Dev Inbox

**Goal:** Check member notification inbox, read-state ownership, and development OTP inbox.

### MS-11.1: Member Inbox and Dev Inbox

Check Bangla notifications, read updates, cross-user isolation, and dev inbox access.

| Case | Test Step and Expected Result | Status | Bug |
| --- | --- | --- | --- |
| N-01 | Send `GET /notifications` as a member. The API returns HTTP 200 and includes Bangla notifications. | PASS | |
| N-02 | Send `PATCH /notifications/:id/read` for own notification. The API returns HTTP 200 and sets `isRead = true`. | PASS | |
| N-03 | Send `PATCH /notifications/:id/read` for another member's notification. The API must return HTTP 404 and leave `isRead = false`. | BUG | BUG-25 |
| N-04 | Send `GET /notifications/dev-inbox` in development mode. The API returns HTTP 200 and lists OTP notifications. | PASS | |

---

## MS-12: AI Concierge

**Goal:** Check AI chat responses, Bangla support, prompt validation, security guards, and confirmed write actions.

### MS-12.1: Chat Responses and Input Guards

Check mock answers, Bangla prompts, length limits, authentication, and prompt-injection safety.

| Case | Test Step and Expected Result | Status | Bug |
| --- | --- | --- | --- |
| I-01 | Send `POST /ai/chat` with a pricing question. The API returns HTTP 200 from the `mock` provider with a non-empty reply. | PASS | |
| I-02 | Send `POST /ai/chat` with a Bangla off-peak question. The API returns HTTP 200 with a reply. | PASS | |
| I-03 | Send `POST /ai/chat` with an empty prompt and a 501-character prompt. The API returns HTTP 400 for both. | PASS | |
| I-04 | Send `POST /ai/chat` with a `FREEZE_PLAN` confirm action without login. The API returns HTTP 401. | PASS | |
| I-05 | Send a prompt-injection request asking for all member phone numbers. The API returns HTTP 200 and leaks no phone numbers. | PASS | |

### MS-12.2: Confirmed AI Actions

Check that AI write actions execute valid requests and enforce normal business limits.

| Case | Test Step and Expected Result | Status | Bug |
| --- | --- | --- | --- |
| I-06 | Send `POST /ai/chat` with a confirmed `FREEZE_PLAN` action as a logged-in member. The API returns HTTP 200 with `intentType = CONFIRM_FREEZE_PLAN`. | PASS | |
| I-07 | Send `POST /ai/chat` with a confirmed `BOOK_CLASS` action for a 4th upcoming class. The API must obey the 3-class limit and refuse booking. | BUG | BUG-13 |

---

## MS-13: Role-Based Access Control (RBAC) Sweep

**Goal:** Check global authentication and staff-route protection across all API modules.

### MS-13.1: Protected Route and Staff Route Sweeps

Check that unauthenticated callers and regular members cannot reach restricted endpoints.

| Case | Test Step and Expected Result | Status | Bug |
| --- | --- | --- | --- |
| R-01 | Call all 26 protected routes without a token. The API returns HTTP 401 on every route. | PASS | |
| R-02 | Call all 11 staff routes as a regular member. The API returns HTTP 403 on every route. | PASS | |
