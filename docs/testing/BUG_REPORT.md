# API bug report

**Date:** 2026-12-07
**Build:** branch `pikachu` at `3989011`
**Method:** every API endpoint was run against Bengali test data, and every service file was read.

## How to read this

- Each bug lists a test case ID such as `X-22`.
  - That case is defined in [API_TEST_CASES.md](API_TEST_CASES.md) and automated in [tests/api/run-api-tests.ts](../../tests/api/run-api-tests.ts).
  - The automated case checks for the **correct** behaviour. While the bug is present, the run marks it `BUG`. Once it is fixed, the run marks it `PASS (bug fixed)`.
- Bugs marked **code review** cannot be shown through the API alone. They come from reading the source, and the file and line are given.

| Severity | Meaning |
| --- | --- |
| Critical | Money or access can be taken, or data destroyed, by an ordinary user |
| High | A security or business rule is broken in a way staff or members will hit |
| Medium | Wrong result or a missing rule. There is a workaround, or the impact is limited |
| Low | Polish, consistency, or a limitation worth knowing about |

## Summary

| ID | Severity | Area | One line | Found by |
| --- | --- | --- | --- | --- |
| [BUG-01](#bug-01) | Critical (fixed 2026-12-09) | Access, Facility | Any logged-in member can open the gate or another member's locker with someone else's card UID | X-22, F-05 |
| [BUG-02](#bug-02) | Critical* (fixed 2026-12-09) | Billing | Checkout gives the client the signature that marks a payment as paid | P-16 |
| [BUG-03](#bug-03) | High (fixed 2026-12-09) | Scheduling | PT sessions can be booked with 0 credits, i.e. for free | S-09 |
| [BUG-04](#bug-04) | High (fixed 2026-12-09) | Scheduling | Booking checks no membership: overdue, expired, frozen and wrong-branch members can book | S-10, S-11 |
| [BUG-05](#bug-05) | High (fixed 2026-12-09) | Users | A branch manager can permanently anonymise staff, including the owner | U-31 |
| [BUG-06](#bug-06) | High (fixed 2026-12-09) | Billing | Selling a plan reactivates SUSPENDED and anonymised (INACTIVE) accounts | P-35 |
| [BUG-07](#bug-07) | Medium | Billing | Freezing an expired plan pushes its end date into the future | P-23 |
| [BUG-08](#bug-08) | Medium | Billing | Failed and pending payments use up promo-code redemptions | P-09 |
| [BUG-09](#bug-09) | Medium | Scheduling | Cancelling any class refunds a PT credit to anyone with a PT pack | S-22 |
| [BUG-10](#bug-10) | Medium | Access | Offline-sync overrides skip the monthly cap, the reason list, the owner alert and occupancy | X-36 |
| [BUG-11](#bug-11) | Medium | Auth | OTP verification has no effect; unverified accounts work fully | A-20 |
| [BUG-12](#bug-12) | Medium | Auth, Users | No phone validation on register or onboard; Bangla digits are not normalised | A-18, A-19 |
| [BUG-13](#bug-13) | Medium | AI | The assistant's booking path skips the class cap, PT credits and the row lock | I-07 |
| [BUG-14](#bug-14) | Medium | Scheduling | Editing a class can move it to another branch or below its booked seats | S-19, S-20 |
| [BUG-15](#bug-15) | Low | Billing | Campaigns accept a 150% discount, and an update can end a campaign before it starts | P-32, P-34 |
| [BUG-16](#bug-16) | Low | Scheduling | A cancelled or waitlisted booking can be marked ATTENDED | S-25 |
| [BUG-17](#bug-17) | Medium | Billing | Trainers can read every payment record in their branch | P-26 |
| [BUG-18](#bug-18) | Low | Admin | The transactions CSV has no UTF-8 BOM, so Excel garbles Bangla names | D-08 |
| [BUG-19](#bug-19) | Low | Users | A family "primary payer" can be staff, a dependent, or at another branch | U-23 |
| [BUG-20](#bug-20) | Low (fixed 2026-12-26) | Billing | The public campaign list shows paused and expired codes and redemption counts | P-02 |
| [BUG-21](#bug-21) | Low | Access | Offline taps on unknown cards are not recorded, so every replay reprocesses them | X-34 |
| [BUG-22](#bug-22) | High (fixed 2026-12-09) | Access | Occupancy only ever goes up: there is no check-out and no capacity limit | code review, X-01 |
| [BUG-23](#bug-23) | High (fixed 2026-12-09) | Billing | Frozen plans never unfreeze: no job or endpoint ends a freeze | code review |
| [BUG-24](#bug-24) | Low | Auth | Access tokens keep working for up to 15 min after logout | A-24 |
| [BUG-25](#bug-25) | Low | Notifications | Marking someone else's notification as read returns success | N-03 |
| [BUG-26](#bug-26) | Medium | Leads | Free-pass leads are never stored, and are silently lost if the branch has no active staff | code review, L-01 |
| [BUG-27](#bug-27) | Medium | Auth, Billing | Refresh tokens, OTPs and pending payments live in memory; after a restart an IPN can activate the wrong plan | code review |
| [BUG-28](#bug-28) | Low | Admin | "Today" and "this month" on the dashboard use UTC midnight, 6 hours off Dhaka | code review |
| [BUG-29](#bug-29) | Low | Access | Unknown card, anti-passback, off-peak and lost card are all reported as DENIED_EXPIRED | code review, X-02 |
| [BUG-30](#bug-30) | Low | Tooling | `npm run dev:api` restarts mid-request on Windows when node_modules files are first read | observed |
| [BUG-31](#bug-31) | Low | Scheduling | Cancelling a PT booking never returns its credit; promotion from the waitlist into PT never charges one | code review |
| [BUG-32](#bug-32) | Low | Facility | A desk tap with no member assigns the locker to the staff member; roaming members can't use lockers away from home | code review |
| [BUG-33](#bug-33) | High (fixed 2026-12-26) | Scheduling, AI | Classes that have already started or finished can still be booked | S-38 |

\* BUG-02 is Critical the moment a real payment gateway is connected. While payments are mocked it is a design flaw that must be fixed before then.

**Totals:**

| Severity | Count |
| --- | --- |
| Critical | 2 |
| High | 7 |
| Medium | 11 |
| Low | 13 |

23 of the first 32 are confirmed by the 2026-12-07 run, through 28 failing cases. The other 9 come from code review or were observed while testing. BUG-33 was found on 2026-12-26 by using the member app.

### Checked and found fine

These were suspected while reading the code, and the run shows they work:
- **Offline-sync for an unknown member:** returns a clean 4xx, not a 500 (X-37).
- **Duplicate promo code:** returns 409, not a 500 (P-29).

---

## Critical

### BUG-01

**Members can open the gate or another member's locker with someone else's card UID**

**Status:** Fixed 2026-12-09. `verify` is limited to SUPER_ADMIN, BRANCH_MANAGER and FRONT_DESK; a MEMBER locker tap with a card UID must resolve to their own card. A dedicated `GATE_DEVICE` credential is still to do.

**Area and endpoints:**
- `POST /api/access/verify`
- `POST /api/facility/lockers/:id/tap`

**Severity:** Critical

**Tests:** X-22, F-05

**Steps:**
1. Log in as member `tahmina@test.vintage.local`.
2. Send `POST /api/access/verify` with `{"branchId":"<Gulshan>","cardUid":"TST-RFID-1028"}`. That card belongs to another member, মো. রফিকুল ইসলাম.
3. Send `POST /api/facility/lockers/<T-02>/tap` with `{"cardUid":"TST-RFID-1025"}`. Locker T-02 is held by Mithila.

**Expected:** 403 on both.

**Actual:**
- **Step 2:** `200 {"allowed":true,"entryStatus":"ALLOWED",…}`. The virtual gate opens, an attendance row is written under the other member's name, and occupancy goes up.
- **Step 3:** `201 {"action":"RELEASED"}`. Mithila's locker relay is unlocked.

**Cause:**
- **Gate:** the `verify` route has no `@Roles`, so any authenticated account can call it ([access.controller.ts:32](../../apps/api/src/modules/access/access.controller.ts#L32)).
- **Locker:** the tap path only restricts members when they send `userId`. When they send `cardUid`, it trusts the card ([facility.service.ts:70](../../apps/api/src/modules/facility/facility.service.ts#L70)).
- Card UIDs are printed on cards and visible to desk staff, so they are not secrets.

**Fix:**
- **Gate:** restrict `verify` to staff roles plus a dedicated `GATE_DEVICE` credential for turnstiles.
- **Locker:** reject `cardUid` from `MEMBER` callers, or require it to resolve to `actor.userId`.

### BUG-02

**Checkout hands the client a valid IPN signature**

**Status:** Fixed 2026-12-09. Checkout no longer returns `ipnSignature`. The mock checkout calls `POST /api/billing/payments/:gatewayRef/simulate-ipn`, which needs `ENABLE_DEV_SIMULATOR=true`, checks the caller owns the payment (or is staff of that branch) and signs on the server.

Follow-up 2026-12-13: `checkout` itself still accepted `simulateMode: "SUCCESS"` from any caller. With `ENABLE_DEV_SIMULATOR` off it now returns 403, except for reception staff recording a `CASH` or `POS_TERMINAL` sale (`billing.service.spec.ts`).

**Area and endpoints:**
- `POST /api/billing/checkout`
- `POST /api/billing/payments/ipn`

**Severity:** Critical once a real gateway is used; design flaw today.

**Test:** P-16

**Steps:**
1. As any member, send `POST /api/billing/checkout` with `simulateMode: "BROWSER_DROP"`. The response has `status: "PENDING"` and an `ipnSignature`.
2. Send `POST /api/billing/payments/ipn` with `{gatewayRef, amountBdt, status:"CLEARED", signature: ipnSignature}`.

**Expected:** Only the payment gateway can produce a valid IPN signature.

**Actual:** The member's own client clears the payment, and a subscription is created without paying.

**Cause:**
- The server signs the `CLEARED` payload and returns that signature in the checkout response ([billing.service.ts:294](../../apps/api/src/modules/billing/billing.service.ts#L294) and [billing.service.ts:371](../../apps/api/src/modules/billing/billing.service.ts#L371)).
- The simulator page needs it today, which is why it is there.

**Fix:**
- Never return `ipnSignature` from checkout.
- Move the "simulate gateway" button to a dev-only endpoint that signs server-side, behind `ENABLE_DEV_SIMULATOR`.

## High

### BUG-03

**PT sessions can be booked with no credits**

**Status:** Fixed 2026-12-09. For `PERSONAL_TRAINING`, booking (and joining the waitlist) needs a PAID/PARTIAL session pack with credits; otherwise 409.

**Endpoint:** `POST /api/scheduling/sessions/:id/book`

**Test:** S-09

**Steps:** Log in as `farzana@test.vintage.local`. She has a PT pack with 0 credits. Book `PT: Deadlift Basics`.

**Expected:** 409 "Insufficient session credits".

**Actual:** `201 CONFIRMED`.

**Cause:**
- The service looks for a pack with `remainingCredits >= 1` and deducts only `if (packSub)`.
- When no such pack exists, it books anyway ([scheduling.service.ts:433](../../apps/api/src/modules/scheduling/scheduling.service.ts#L433)).
- The same applies to a member with no PT pack at all.

**Fix:** For `PERSONAL_TRAINING`, throw when no pack with credits is found.

### BUG-04

**Booking checks no membership at all**

**Status:** Fixed 2026-12-09. `bookSession` runs the same membership check as the gate (`common/membership-eligibility.ts`), judged at the class start time, and returns 403. The booking route is `@Roles(MEMBER)`.

**Endpoint:** `POST /api/scheduling/sessions/:id/book`

**Tests:** S-10, S-11

**Steps:**
- **S-10:** As `mahbub`, who is OVERDUE with 3,500 BDT due, book `Off-Peak Iron Hour` at Gulshan.
- **S-11:** As `sharmin`, who has a single-branch Uttara plan, book the same Gulshan class.

**Expected:** Refused. Neither of them can get through the gate.

**Actual:** Both get `201 CONFIRMED`, and each takes a seat a paying member could have had.

**Cause:**
- `bookSession` never loads the member's subscription ([scheduling.service.ts:363](../../apps/api/src/modules/scheduling/scheduling.service.ts#L363)).
- Staff roles (trainer, desk, owner) can also book seats for themselves.

**Fix:**
- Reuse the gate's eligibility check (status, expiry, dues, roaming) before confirming.
- Limit booking to `MEMBER`.

### BUG-05

**A branch manager can anonymise staff, including the owner**

**Status:** Fixed 2026-12-09. A branch manager may only anonymise `MEMBER` accounts; a `SUPER_ADMIN` account can only be anonymised by itself.

**Endpoint:** `DELETE /api/users/:id/anonymize`

**Test:** U-31

**Steps:** As `manager.gulshan@test.vintage.local`, anonymise `desk.victim` (a Gulshan front-desk account).

**Expected:** 403. Managers may only anonymise members.

**Actual:**
- `200 {"anonymized":true}`.
- The staff account is renamed "Deleted Member", made INACTIVE, its tokens are revoked and its card is revoked. This cannot be undone.

**Impact:** The seeded owner account (`admin@vintageaesthetics.gym`) has Gulshan as its home branch, so the Gulshan manager could lock the owner out.

**Cause:** The only check is "same branch" ([users.service.ts:444](../../apps/api/src/modules/users/users.service.ts#L444)). The target's role is never checked.

**Fix:** Allow `BRANCH_MANAGER` to anonymise `MEMBER` targets only. Never allow anonymising a `SUPER_ADMIN` except by themselves.

### BUG-06

**Selling a plan reactivates suspended and anonymised accounts**

**Status:** Fixed 2026-12-09. Checkout refuses SUSPENDED and INACTIVE accounts (403). A cleared payment (checkout or IPN) only moves `FROZEN` back to `ACTIVE`.

**Endpoints:**
- `POST /api/billing/checkout`
- `POST /api/billing/payments/ipn`

**Test:** P-35

**Steps:** As `desk.gulshan`, check out a Monthly plan for `selim`, who is SUSPENDED.

**Expected:** Refused, or the account stays SUSPENDED until an admin lifts it.

**Actual:** The account becomes `ACTIVE`, and Selim can log in and pass the gate.

**Impact:** The same happens to an anonymised (INACTIVE) user, which partly un-deletes them.

**Cause:** Both payment paths unconditionally set `status: ACTIVE` ([billing.service.ts:350](../../apps/api/src/modules/billing/billing.service.ts#L350) and [billing.service.ts:491](../../apps/api/src/modules/billing/billing.service.ts#L491)).

**Fix:**
- Only flip `FROZEN` back to `ACTIVE`.
- Reject checkout for `SUSPENDED` and `INACTIVE` users.

### BUG-22

**Occupancy only goes up**

**Status:** Fixed 2026-12-09. New `POST /api/access/exit` (desk, manager, owner; branch-scoped) with `cardUid` or `userId` closes the open visit and decrements occupancy. Hourly `reconcileOccupancy` closes visits open more than 4 h and sets each branch to its open-visit count. Not done: whether a full gym denies entry (owner decision).

**Endpoints:**
- `POST /api/access/verify`
- `POST /api/access/override`
- the branch occupancy shown on the storefront and dashboard

**Found by:** code review; X-01 shows the +1.

**Behaviour:**
- Every allowed entry and every override does `currentOccupancy: { increment: 1 }` ([access.service.ts:289](../../apps/api/src/modules/access/access.service.ts#L289) and [access.service.ts:398](../../apps/api/src/modules/access/access.service.ts#L398)).
- Nothing ever decrements it: no exit tap, no check-out endpoint, no nightly reset.
- `checkedOutAt` is never written.
- `maxOccupancy` is never enforced: entry is allowed past 100%.

**Impact:**
- The "how busy is it" meter on the storefront climbs all day and never recovers.
- The anti-passback rule (`checkedOutAt: null`) relies on the 30-minute window alone.

**Fix:**
- Add an exit event (exit reader or check-out tap) that sets `checkedOutAt` and decrements.
- Add a nightly job that resets occupancy to the number of open visits.
- Decide whether a full gym should deny entry.

### BUG-23

**Frozen plans never unfreeze**

**Status:** Fixed 2026-12-09. Hourly `endExpiredFreezes` ends freezes past `frozenUntil`. New `POST /api/billing/subscriptions/:id/unfreeze` (desk, manager, owner) ends one early and takes the unused days back off `endDate`. Status returns to PAID, or PARTIAL if dues remain.

**Found by:** code review.

**Behaviour:**
- Freezing sets the subscription to `FROZEN` and the user to `FROZEN`, with a `frozenUntil` date.
- The cron jobs in [notification-cron.service.ts](../../apps/api/src/modules/notifications/notification-cron.service.ts) cover:
  - expiry reminders (08:00)
  - partial payments moving to overdue (01:00)
  - churn scoring (02:00)
  - a monthly task (03:00 on the 1st)
- None of them ends a freeze, and there is no unfreeze endpoint.

**Impact:** A member who freezes for 7 days stays locked out at the gate (`DENIED_FROZEN`) until staff fix the database by hand.

**Fix:** Add a daily job: where `frozenUntil < now`, set the subscription back to `PAID` or `PARTIAL` and the user to `ACTIVE`. Add an "end freeze early" endpoint for the desk.

## Medium

### BUG-07

**Freezing an expired plan extends it for free**

**Endpoint:** `POST /api/billing/subscriptions/:id/freeze`

**Test:** P-23

**Steps:** As `tasnuva`, whose plan ended 10 days ago (status PAID), freeze it for 30 days.

**Expected:** 400, because an expired plan cannot be frozen.

**Actual:** 201, and `endDate` moves 30 days forward from the old end date, which is now in the future. When the freeze is lifted (see BUG-23), she gets about 20 free days.

**Cause:** Only `paymentStatus` is checked, never `endDate` ([billing.service.ts:138](../../apps/api/src/modules/billing/billing.service.ts#L138)). The assistant's freeze path in `ai.service.ts` has the same problem.

**Fix:** Require `endDate > now`.

**Related gap:** The knowledge base promises "freeze up to 30 days, 300 BDT fee (free for VIP)". There is no fee and no per-year limit, so a member can freeze again and again.

### BUG-08

**Failed payments use up promo redemptions**

**Endpoint:** `POST /api/billing/checkout`

**Test:** P-09

**Steps:** Check out with promo `TSTEKUSHEY` (max 5 redemptions) and `simulateMode: "FAIL"`.

**Expected:** `redemptionCount` stays 0.

**Actual:** `redemptionCount` is 1. A single-use code is burned by one failed bKash attempt. Abandoned `BROWSER_DROP` payments burn codes too.

**Cause:** The redemption increment runs before the payment outcome is known ([billing.service.ts:227](../../apps/api/src/modules/billing/billing.service.ts#L227)).

**Fix:** Increment only on `CLEARED`, either in the SUCCESS branch or in the IPN handler. Keep the conditional `updateMany` so the limit still holds under concurrency.

### BUG-09

**Cancelling any class refunds a PT credit**

**Endpoint:** `DELETE /api/scheduling/sessions/:id`

**Test:** S-22

**Steps:** Tanvir has a PT pack with 2 credits and a confirmed **group** class. Cancel that class with a reason.

**Expected:** Credits stay at 2, because group classes don't use credits.

**Actual:** Credits go to 3.

**Cause:** On cancel, every confirmed booker with a PT pack gets `+1`, whatever the session type ([scheduling.service.ts:309](../../apps/api/src/modules/scheduling/scheduling.service.ts#L309)).

**Fix:** Refund only when `session.type === PERSONAL_TRAINING`.

### BUG-10

**Offline-sync overrides skip every override rule**

**Endpoint:** `POST /api/access/offline-sync`

**Test:** X-36

**Steps:** As `desk.gulshan`, sync a `MANUAL_OVERRIDE` event for `sabbir`, who already has the 2 overrides allowed this month.

**Expected:** Rejected or flagged.

**Actual:** `processed: 1`.

**What the offline path also skips:**
- **Reason:** `overrideReason` is not checked against the three allowed reasons; any text is accepted.
- **Notes:** short notes are silently replaced with a default.
- **Owner alert:** no `GATE_OVERRIDE_ALERT` goes to the owner.
- **Occupancy:** not incremented.

**Cause:** [access.service.ts:572](../../apps/api/src/modules/access/access.service.ts#L572) writes the log directly instead of reusing `manualOverride`.

**Fix:** Route offline overrides through the same checks. If the cap is exceeded, still record the row, since the person is already inside, but mark it and alert the owner.

### BUG-11

**OTP verification has no effect**

**Endpoints:**
- `POST /api/auth/register`
- `POST /api/auth/verify-otp`

**Test:** A-20

**Steps:** Register a new member, don't verify the OTP, then call `GET /api/auth/me` with the returned token.

**Expected:** 401 or 403 until the phone is verified.

**Actual:** 200. Register returns full session tokens straight away, and `verify-otp` just returns `{verified:true}` without saving anything. Nothing records that a phone was verified.

**Cause:** [auth.service.ts:217](../../apps/api/src/modules/auth/auth.service.ts#L217) issues tokens at registration, and [auth.service.ts:236](../../apps/api/src/modules/auth/auth.service.ts#L236) persists nothing.

**Fix:**
- Add `phoneVerifiedAt` to `User`.
- Issue a limited token (or none) at registration.
- Set the field on a successful verify, and require it for checkout and booking.

### BUG-12

**Phone numbers are not validated, and Bangla digits are not normalised**

**Endpoints:**
- `POST /api/auth/register`
- `POST /api/users/onboard`

**Tests:** A-18, A-19

**Steps and actual results:**
- **A-18:** Register with phone `not-a-phone!`. Result: `201`, stored as `notaphone!`.
- **A-19:** Register with `০১৭৯৯০২০০০৩` (Bangla digits, as a Bangla keyboard types them), then log in with `01799020003`. Result: `401`. The number was stored in Bangla digits, so the same person can register twice and cannot log in with the ASCII form.

**Expected:** Only valid Bangladesh mobiles are accepted, stored as `+8801XXXXXXXXX`.

**Cause:**
- `RegisterSchema` and `OnboardMemberSchema` only check length ([dtos.ts:62](../../packages/shared/src/dtos.ts#L62) and [dtos.ts:110](../../packages/shared/src/dtos.ts#L110)).
- `normalizePhone` uses NFKC, which does not map Bengali digits U+09E6–U+09EF to ASCII ([crypto.service.ts:167](../../apps/api/src/common/crypto.service.ts#L167)).
- The free-pass form already has a correct regex.

**Fix:**
- Map `০-৯` to `0-9`, then normalise, then validate with `/^\+8801[3-9]\d{8}$/`.
- Share the result as one `BdPhoneSchema` used by register, onboard, login and free-pass.

### BUG-13

**The assistant's booking path ignores the booking rules**

**Endpoint:** `POST /api/ai/chat` with `confirmAction.actionType = "BOOK_CLASS"`

**Test:** I-07

**Steps:** As `mizan`, who already has 3 upcoming group classes, confirm a booking of a 4th class through the assistant.

**Expected:** Refused, exactly like `POST /scheduling/sessions/:id/book` (S-07).

**Actual:** "Booking completed … CONFIRMED".

**What the copy in [ai.service.ts:320](../../apps/api/src/modules/ai/ai.service.ts#L320) skips, compared with the normal booking route:**
- The 3-class cap.
- PT credit deduction.
- The `SELECT … FOR UPDATE` row lock, so two simultaneous requests can overbook.
- `ATTENDED` seats when counting capacity.

**Fix:** Call `SchedulingService.bookSession` (and `BillingService.freezeSubscription` for the freeze action) instead of duplicating them.

### BUG-14

**Editing a class can move it across branches or below its booked seats**

**Endpoint:** `PATCH /api/scheduling/sessions/:id`

**Tests:** S-19, S-20

**Steps and actual results:**
- **S-19:** As `trainer.jahid` (Gulshan), patch his own class with `{"branchId":"<Dhanmondi>"}`. Result: `200`, and the class now runs at Dhanmondi.
- **S-20:** Patch `সকালের HIIT` (2 confirmed seats) to `maxCapacity: 1`. Result: `200`.

**Expected:** 403 for S-19, and 400 or 409 for S-20.

**Related:**
- A trainer can also hand a class to another trainer by sending `trainerId`.
- A branch manager can move a class out of their branch.

**Cause:** Permission is checked against the **existing** class only ([scheduling.service.ts:210](../../apps/api/src/modules/scheduling/scheduling.service.ts#L210)). Capacity is never compared to confirmed bookings.

**Fix:**
- Run the branch and trainer checks on the new values too.
- Reject `maxCapacity` below the confirmed count.
- Notify booked members when time or branch changes.

### BUG-17

**Trainers can read members' payment records**

**Endpoints:**
- `GET /api/billing/subscriptions`
- `GET /api/billing/transactions`

**Test:** P-26

**Steps:** Log in as `arif.trainer@vintageaesthetics.gym` and call both endpoints.

**Expected:** 403, because trainers don't handle money.

**Actual:** 200, returning every member in the branch with plan, amounts paid and due, payment method and phone number.

**Cause:** Neither route has `@Roles`, and the services only branch-scope non-members ([billing.service.ts:61](../../apps/api/src/modules/billing/billing.service.ts#L61) and [billing.service.ts:607](../../apps/api/src/modules/billing/billing.service.ts#L607)).

**Fix:**
- Exclude `TRAINER`.
- If trainers need "does my client have PT credits", expose just that.

### BUG-26

**Free-pass leads are not stored anywhere**

**Endpoint:** `POST /api/leads/free-pass`

**Found by:** code review. L-01 confirms the desk notification arrives.

**Behaviour:**
- The lead becomes one in-app notification to the **first** active desk, manager or owner account at that branch. Nothing else is saved.
- The reference code is 4 random digits, `VA-PASS-1000` to `VA-PASS-9999`, and is not unique ([leads.service.ts:34](../../apps/api/src/modules/leads/leads.service.ts#L34)).

**Impact:**
- If no active staff exists at the branch, which is true for Uttara in the base seed, the visitor is told "reserved" and the lead is dropped.
- Leads can't be listed, followed up or counted.

**Fix:** Add a `Lead` table (name, phone, branch, window, goal, unique code, status) and a desk endpoint to list and close leads.

### BUG-27

**Auth and payment state lives in process memory**

**Found by:** code review.

**What is kept only in memory:**
- refresh tokens
- OTP codes
- brute-force counters
- throttle counters
- `pendingCheckouts` (browser-drop payments)

**What a restart or deploy does:**
- Logs everyone out at their next token refresh.
- Invalidates pending OTPs.
- Resets lockouts.
- For IPNs that arrive after the restart, the handler guesses the plan by price. If nothing matches, it activates **the cheapest active plan** ([billing.service.ts:457](../../apps/api/src/modules/billing/billing.service.ts#L457)).
  - A 15% family-discounted or promo-discounted VIP payment matches no plan price.
  - The member who paid for VIP therefore gets the Off-Peak plan.

**Scaling:** Two API instances would not share any of this.

**Fix:**
- Store refresh-token hashes and OTPs in the database (or Redis).
- Store `planId`, `totalAmountBdt` and `dueAmountBdt` on the PENDING `Transaction`, and read them back in the IPN handler.

## Low

### BUG-15

**Campaign validation gaps**

**Tests:** P-32, P-34

**What is accepted today:**
- A PERCENTAGE discount of 150. Checkout clamps the price to 0, so it means free memberships.
- `PATCH /billing/campaigns/:id` with an `endDate` before the start date. The create route checks the order; the update route doesn't ([billing.service.ts:674](../../apps/api/src/modules/billing/billing.service.ts#L674)).

**Fix:**
- Require `discountValue <= 100` for PERCENTAGE.
- Run the date check on the merged record in update.

### BUG-16

**Attendance can be marked on a cancelled booking**

**Endpoint:** `PATCH /api/scheduling/bookings/:id/attendance`

**Test:** S-25

**Behaviour:** Mahbub's **cancelled** booking can be set to `ATTENDED`. The same is true for waitlisted bookings and for classes that haven't started yet.

**Cause:** [scheduling.service.ts:589](../../apps/api/src/modules/scheduling/scheduling.service.ts#L589) updates without checking the current status.

**Fix:** Only allow it from `CONFIRMED` (or between ATTENDED and NO_SHOW), and only after the class has started.

### BUG-18

**The CSV export garbles Bangla in Excel**

**Endpoint:** `GET /api/admin/exports/transactions.csv`

**Test:** D-08

**Behaviour:** The file is UTF-8 without a byte-order mark. Excel on Windows opens it as ANSI, so `মো. রফিকুল ইসলাম` shows as `à¦®à§‹…`.

**Fix:** Prefix the body with `﻿` ([admin.service.ts:294](../../apps/api/src/modules/admin/admin.service.ts#L294)).

Formula-injection protection works; D-07 confirms it.

### BUG-19

**Family primary payer is not validated**

**Endpoint:** `POST /api/users/onboard`

**Test:** U-23

**What is accepted as `primaryPayerId` today:**
- a branch manager
- a dependent (which creates nested families)
- a member at another branch

The dependent then gets the 15% family discount on every checkout ([users.service.ts:265](../../apps/api/src/modules/users/users.service.ts#L265)).

**Fix:** The payer must be an ACTIVE `MEMBER`, must not be a dependent themselves, and must be in the same branch (or the plan must roam).

### BUG-20

**The public campaign list leaks paused and expired codes**

**Status:** Fixed 2026-12-26. The public list returns only offers that checkout would accept now, without redemption counts. The full list is at `GET /api/billing/campaigns/all` for the owner and branch managers. The member app shows an offer only if it is for all clubs or for the member's home club.

**Endpoint:** `GET /api/billing/campaigns`, which needs no login

**Test:** P-02

**Behaviour:** It returns every campaign, including `isActive:false` and long-expired ones, with `maxRedemptions` and `redemptionCount` ([billing.service.ts:646](../../apps/api/src/modules/billing/billing.service.ts#L646)).

**Fix:**
- The public list returns active, in-window campaigns with only name, code and discount.
- The owner gets a separate full list.

### BUG-21

**Offline taps on unknown cards are re-processed on every replay**

**Endpoint:** `POST /api/access/offline-sync`

**Test:** X-34

**Behaviour:**
- A `CARD_TAP` for an unknown card writes no attendance row, so its event id is never stored.
- Replaying the batch reports it as `processed` again: `skipped: 2` of 3.
- A malformed event halfway through a batch throws after earlier events were already written, so the edge device can't tell which events landed.

**Fix:**
- Record unknown-card taps (with a null user, or in a separate table).
- Return a result for each event instead of throwing.

### BUG-24

**Access token survives logout**

**Test:** A-24

**Behaviour:** Logout revokes the refresh token, but the access JWT keeps working until it expires: 15 minutes, or 10 for the owner. On a shared front-desk tablet the next person could act as the previous user for that long.

**Fix:**
- Keep a short deny-list of `jti` values until expiry.
- Or check a per-user `tokenVersion` stored on the user.

### BUG-25

**Mark-read reports success for other users' notifications**

**Endpoint:** `PATCH /api/notifications/:id/read`

**Test:** N-03

**Behaviour:** It returns `{success:true}` for a notification that belongs to someone else, or doesn't exist. Nothing changes, which is correct, but the client is told it worked ([notifications.service.ts:100](../../apps/api/src/modules/notifications/notifications.service.ts#L100)).

**Fix:** Return 404 when `updateMany` matched 0 rows.

### BUG-28

**Dashboard day and month boundaries use UTC**

**Endpoint:** `GET /api/admin/kpis`

**Found by:** code review.

**Behaviour:**
- "Today's footfall" and "revenue this month" start at UTC midnight, which is 06:00 in Dhaka ([admin.service.ts:40](../../apps/api/src/modules/admin/admin.service.ts#L40)).
- Between 00:00 and 06:00 Dhaka time, the dashboard still shows yesterday.
- Revenue also counts `REFUND` transactions as positive income.

**Fix:**
- Compute boundaries in `Asia/Dhaka`. The gate's off-peak check already does the +6 h shift.
- Subtract refunds.

### BUG-29

**Gate denial reasons are mislabelled**

**Endpoint:** `POST /api/access/verify`

**Found by:** code review; X-02 and X-15 show it.

**Statuses that come back as `DENIED_EXPIRED`:**
- unknown card
- lost or revoked card
- anti-passback
- off-peak outside the window
- missing card and QR
- the fail-closed path

**Impact:**
- Desk staff see "expired" for a member who is fully paid.
- Unknown-card taps write no log at all, so a door-probing attempt leaves no trace.

**Fix:** Add `DENIED_INVALID_CARD`, `DENIED_ANTI_PASSBACK` and `DENIED_OUTSIDE_HOURS`, and log unknown cards.

### BUG-30

**The dev API restarts itself on Windows**

**Script:** `npm run dev:api`, which runs `node --watch dist/main.js`

**Found by:** observed during this test run.

**Behaviour:**
- On Windows, `node --watch` restarts whenever a lazily required file under `node_modules` is first read. It happened twice during the first test run (`iconv-lite`, `@nestjs/platform-socket.io`).
- Each restart drops the requests in flight and wipes the in-memory auth state from BUG-27.
- The first full run failed with `fetch failed` on 167 cases because of this.

**Fix:** Use `nest start --watch`, which watches `src`, or `node --watch-path=dist dist/main.js`. Until then, run tests against `node dist/main.js`.

### BUG-31

**PT credits are not tracked on booking cancel or waitlist promotion**

**Endpoint:** `DELETE /api/scheduling/bookings/:id`

**Found by:** code review.

**Behaviour:**
- When a member cancels a confirmed PT booking, the credit is not returned.
- When someone is promoted from a PT waitlist, no credit is deducted.

**Fix:** Mirror the deduction logic of `bookSession` in `cancelBooking` and in the promotion step.

### BUG-32

**Locker edge cases**

**Endpoint:** `POST /api/facility/lockers/:id/tap`

**Found by:** code review.

**Behaviour:**
- **Desk tap with no member:** front desk staff tapping with no `userId` or `cardUid` claim the locker for themselves.
- **Roaming members:** a VIP member can enter any branch but can only use lockers at their home branch, because the branch check uses the home branch.
- **Simultaneous claims:** two claims at the same time can hit the unique index and return a 500 instead of a 409.

**Fix:**
- Require a target member for staff taps.
- Scope by the member's plan, not their home branch.
- Catch P2002 and return 409.

### BUG-33

**Classes that have already started can be booked**

**Status:** Fixed 2026-12-26. Booking a started class returns 409, the assistant refuses it and no longer suggests it, and the member app lists upcoming classes only (`GET /api/scheduling/sessions?upcoming=true`).

**Endpoints:**
- `POST /api/scheduling/sessions/:id/book`
- `POST /api/ai/chat` (confirm booking)

**Test:** S-38

**Steps:** On 26 December, book a class that ran on 25 December.

**Expected:** Refused.

**Actual:** 201 `CONFIRMED`. The member app listed the class with a working Book button.

**Cause:** Booking never compared the class start time with the current time.

---

## What was not tested, and why

| Area | Status |
| --- | --- |
| Real turnstile, RFID reader, locker relays | Hardware. `VirtualHardwareAdapter` stands in; it only logs `[VIRTUAL GATE OPEN]` and similar lines. |
| bKash, Nagad, card gateway | No real gateway. The mock checkout plus signed IPN is tested (P-03 to P-16). |
| Gemini AI | `AI_PROVIDER=mock`. Only the deterministic mock was tested. |
| Telegram, Web Push, Resend email | No keys set, so all dispatch is skipped. Notifications land in the in-app list and the dev inbox, which are tested. |
| Realtime socket events (`access`, `occupancy`, `ticket`, `notification`) | Not covered by the HTTP runner. A manual check is in API_TEST_CASES.md (M-01 to M-03). |
| Cron jobs (expiry reminders, partial to overdue, churn scoring) | Run on a timer and can't be triggered over HTTP. Manual check: M-04 to M-06. |
| Load and concurrency | The existing `concurrency-booking.e2e-spec.ts` covers booking races. No load test was run. |
