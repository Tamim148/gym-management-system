# API test report

**Run:** 2026-12-07, branch `pikachu` at `3989011`, local stack.

**Result:** all 60 endpoints were exercised in 201 cases.
- **173 pass.**
- **0 fail:** nothing that should work is broken.
- **28 cases confirm 23 bugs.**
- **9 more bugs** come from reading the code.

The details are in [BUG_REPORT.md](BUG_REPORT.md) and the cases are in [API_TEST_CASES.md](API_TEST_CASES.md).

## Verdict

The core flows work end to end with Bengali data:
- **Gate:** all 13 entry rules behave correctly.
- **Payments:** bKash, Nagad and card mock checkouts, promo codes, the family discount, partial payment and settling dues.
- **Classes:** waitlist promotion.
- **Facility:** lockers and equipment tickets.
- **Admin:** KPIs, CSV export with formula protection, and role and branch scoping across all 60 endpoints.
- **Bangla text:** names, notes, class titles and campaign names survive every round trip. Search finds `রফিকুল`.

**What blocks a real launch:** the 2 critical bugs and the high-severity ones.
- **BUG-01:** members can open the gate and other members' lockers with someone else's card UID.
- **BUG-02:** the checkout response lets a client mark its own payment as paid.
- **BUG-03 and BUG-04:** class booking checks no membership or PT credits.
- **BUG-05:** a branch manager can permanently anonymise the owner.
- **BUG-06:** selling a plan reactivates suspended accounts.
- **BUG-22 and BUG-23:** occupancy never goes down, and frozen plans never unfreeze.

## Environment

| Item | Value |
| --- | --- |
| API | NestJS 11, built `dist/main.js`, on `http://localhost:4000`, `NODE_ENV=development` |
| Database | PGlite (embedded Postgres) on `127.0.0.1:5433`, all 3 migrations applied |
| Data | `prisma db seed` (base) plus `npm run db:test-seed` (39 Bengali personas, 13 classes, 6 campaigns, 4 lockers, 3 machines) |
| External services | AI `mock`; payments mocked (`MOCK_BKASH`, `MOCK_NAGAD`, `MOCK_CARD`, signed IPN); hardware `VirtualHardwareAdapter`; Telegram, Web Push and Resend off (no keys), so mail goes to the dev inbox |
| Runner | `npm run test:api`: 356 HTTP requests, about 40 s, Node 26 built-in `fetch` |
| Raw results | `tests/api/results/api-test-results.json` and `.md` (regenerated on every run) |

**No new dummy endpoints were needed.** Everything that depends on hardware or a third party already has a built-in stand-in:
- the virtual gate and locker relays
- the mock payment gateway with a signed IPN
- the deterministic mock AI
- the dev inbox in place of SMS, email and push

The tests drive those stand-ins directly.

## Results by area

| Area | Cases | Pass | Bug confirmed | Fail |
| --- | --- | --- | --- | --- |
| Health | 1 | 1 | 0 | 0 |
| Auth | 25 | 21 | 4 | 0 |
| Users | 32 | 30 | 2 | 0 |
| Access (gate, overrides, cards, offline sync) | 39 | 36 | 3 | 0 |
| Billing (checkout, IPN, dues, freeze, campaigns) | 35 | 27 | 8 | 0 |
| Scheduling | 27 | 20 | 7 | 0 |
| Facility | 15 | 14 | 1 | 0 |
| Branches | 3 | 3 | 0 | 0 |
| Admin | 9 | 8 | 1 | 0 |
| Leads | 2 | 2 | 0 | 0 |
| Notifications | 4 | 3 | 1 | 0 |
| AI concierge | 7 | 6 | 1 | 0 |
| Access-control sweep | 2 | 2 | 0 | 0 |
| **Total** | **201** | **173** | **28** | **0** |

## Endpoint coverage

Every route in the API is called at least once with a correct request and once with a wrong role or wrong input.

| Controller | Endpoints | Covered by |
| --- | --- | --- |
| health | `GET /health` | H-01 |
| auth | login, register, verify-otp, refresh, logout, me | A-01 to A-25 |
| users | list, `PATCH me`, onboard, quick-profile, KYC upload, KYC view, anonymize, get by ID | U-01 to U-32 |
| access | verify (card and QR), qr-pass, override, cards/replace, offline-sync, logs | X-01 to X-39 |
| billing | plans, subscriptions, freeze, checkout, IPN, settle-due, transactions, campaigns (list, create, update) | P-01 to P-35 |
| scheduling | sessions (list, create, update, delete), book, `bookings/me`, cancel booking, attendance | S-01 to S-27 |
| facility | lockers, locker tap, equipment, equipment by QR, tickets (list, create with photo, update) | F-01 to F-15 |
| branches | list, edge-status | B-01 to B-03 |
| admin | kpis, churn-radar, nudge, feature-flags (list, update), audit-logs, transactions.csv | D-01 to D-09 |
| leads | free-pass | L-01, L-02 |
| notifications | list, mark read, dev-inbox | N-01 to N-04 |
| ai | chat (FAQ, Bangla, validation, confirm freeze, confirm booking, injection) | I-01 to I-07 |

**Not reachable over HTTP:** realtime socket events and the three cron jobs. They are listed as manual cases M-01 to M-10.

## What worked well

- **Gate rules are right in every state the fixtures cover:**
  - paid, partial inside the 7-day grace, partial after it, overdue
  - frozen, suspended, expired, cancelled, no plan
  - off-peak hours (refused at 10:00, let in at 14:00 Dhaka time)
  - roaming VIP, single-branch at the wrong branch
  - lost card and its replacement
  - anti-passback, rotating QR, tampered QR, idempotent replay
- **Branch isolation holds:** every cross-branch read or write by desk, manager or trainer returns 403.
- **Money arithmetic is right:**
  - a 10% promo gives 3,150
  - a fixed 300 BDT promo gives 3,200
  - the 15% family discount gives 2,975
  - a 1,000 partial payment, then settling 1,000 and then the rest, ends PAID with nothing due
  - card replacement is 300 BDT
  - single-use promo codes stop at their limit
- **Security basics work:**
  - forged JWTs are rejected
  - refresh-token reuse revokes the whole token family
  - OTPs lock after 3 tries
  - KYC files are converted to WebP and every view is audited
  - CSV formula injection is neutralised
  - prompt injection does not leak phone numbers
  - suspended and inactive accounts cannot log in
- **Bangla text:** Unicode survives storage, search, the CSV export and notifications.

## What happened during the run

1. **First attempt aborted:** the first run was against `npm run dev:api`. Partway through, `node --watch` restarted the API because Windows reported a node_modules file (`iconv-lite`) as changed when it was first loaded. 167 cases ended with `fetch failed`. This is logged as BUG-30.
2. **Rerun:** the suite was rerun against `node dist/main.js`, twice with a reseed in between. Both runs gave identical results (173 / 0 / 28), so the fixtures and the runner are deterministic.
3. **Suspicions that didn't hold:** two bugs suspected from the code turned out fine and were changed into normal tests:
   - An offline-sync override for an unknown member returns a clean 4xx.
   - A duplicate promo code returns 409.

## Re-running

```bash
npm run db:test-seed                       # reset fixtures
cd apps/api && node dist/main.js           # fresh API process (resets in-memory throttles)
npm run test:api                           # from the repo root, in another terminal
```

**Exit codes:** 1 if any case is `FAIL`; 0 when only known bugs remain.

**Reading the results:** each fix shows up as `PASS (bug fixed)` on its case. After fixing a bug, remove its bug tag from the case in `run-api-tests.ts` so a later regression is reported as `FAIL`.
