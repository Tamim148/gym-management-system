# Local Testing → Deployment Plan

**Status (2026-12-06):** The full stack runs locally with no cloud accounts. Stages 1–2 below are ready now; stages 3–5 are the path to a live URL.
**Builds on:** [implementation_plan.md](implementation_plan.md) (Phase 5), [pre-ship security checklist](security/pre_ship_security_checklist_0_free_tooling.md), [migrations playbook](database/database_migrations_strategy_playbook.md).

---

## Stage 1 — Run it locally (done, ~5 minutes)

The database is **PGlite**: real Postgres 17 compiled to WebAssembly, installed through npm, with the `pgvector` extension. It needs no Docker, no Postgres install and no Neon account. Data lives in `./.pglite/` (git-ignored).

```bash
npm install
npx prisma generate                # npm 11 skips Prisma's postinstall script, so run this once by hand
```

Put these two lines in `.env`. The rest of `.env.example` works as it is.

```env
DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:5433/postgres?sslmode=disable&connection_limit=1&pgbouncer=true"
DIRECT_URL="postgresql://postgres:postgres@127.0.0.1:5433/postgres?sslmode=disable"
```

> `connection_limit=1&pgbouncer=true` is required. PGlite is a single Postgres session, so Prisma must not use a connection pool or named prepared statements.

Use three terminals:

| Terminal | Command | URL |
| :-- | :-- | :-- |
| 1 | `npm run db:local` | `127.0.0.1:5433` |
| 2 | `npm run build:shared && npm run dev:api` | http://localhost:4000/health |
| 3 | `npm run dev:web` | http://localhost:3000 |

The first time only, with terminal 1 running:

```bash
npx prisma migrate deploy   # 3 migrations: core schema, pgvector HNSW, RLS policies
npx prisma db seed          # canonical accounts from README (password Vintage@2026)
npm run db:demo             # random demo activity (see Stage 2)
```

To reset everything, stop `db:local`, delete `.pglite/`, and run the three commands above again.

> **API live reload:** `dev:api` compiles once with `tsc` and then runs `node --watch`. To recompile on every save, also run `npx tsc -p apps/api/tsconfig.build.json -w` in a fourth terminal. (The old `tsx watch` script never booted: esbuild does not emit the decorator metadata NestJS needs for dependency injection.)

---

## Stage 2 — Test with random values

`npm run db:demo` (in `prisma/seed-demo.ts`) adds data on top of the canonical seed:

- 45 random members across the 3 branches: about 75% paid, 12% partial, 8% overdue and 5% frozen. Each has a card (`VA-RFID-D100`–`D144`) and a subscription.
- About 50 cleared payments (bKash, Nagad, card and cash), plus PT packs and retail sales.
- About 250 gate taps over 14 days, including denied taps for overdue and frozen members and 2 front-desk overrides.
- 3 equipment repair tickets (open, in progress, resolved) and matching audit log entries.

The script can be re-run: it deletes only the rows it created (their IDs start with `de300000-`). `DEMO_SEED=7 npm run db:demo` produces a different random set.

### Manual test script (about 20 minutes)

Log in at `/login` with the demo-role buttons. All passwords are `Vintage@2026`.

| # | As | Do | Expect |
| :-- | :-- | :-- | :-- |
| 1 | Admin | Open `/admin` | Revenue, footfall and churn cards are non-zero. Kanban shows 3 tickets. Audit log shows staff names. |
| 2 | Admin | Move a Kanban ticket to Resolved | The card moves to the Resolved column |
| 3 | — | `/simulator`: tap `VA-RFID-4092` (Farhana) | Green GRANTED |
| 4 | — | `/simulator`: tap `VA-RFID-8841` (Tariq) | Red DENIED, with lock icon and pulsing outline |
| 5 | Desk (Gulshan) | Open `/desk` in a second tab during steps 3–4 | Taps appear live and the denied tap is pinned to the top |
| 6 | Desk (Gulshan) | Click Tariq → override with a reason | Amber Manual Override row, plus a new GATE_OVERRIDE entry in the admin audit log |
| 7 | Desk (Dhanmondi) | Search for a Gulshan member | Not found (branch isolation) |
| 8 | Kamrul (partial) | Member app → pay the due amount with Mock bKash | Due amount drops to 0. A receipt appears in `/dev-inbox`. |
| 9 | — | `/simulator`: Simulate Internet Outage → tap 5 cards → back online | All 5 taps sync with no duplicates |
| 10 | Farhana | Member → Schedule → book a class, then cancel | Booking appears and disappears. A full class offers the waitlist. |
| 11 | Trainer Arif | `/trainer` → New Slot | The slot shows in the member schedule |
| 12 | Any | Chat bubble → "What are the off-peak hours?" | Mock AI answers 1–3 PM |
| 13 | Phone | Open `http://<PC-LAN-IP>:3000` on the same Wi-Fi, then Add to Home Screen | PWA installs. The QR pass rotates every 60 s. |

Automated checks: `npm run lint` and `npm run test:all` (27 API tests) both pass locally as of today.

---

## Stage 3 — Fix before the first deploy (blockers)

| # | Blocker | Why it matters | Fix |
| :-- | :-- | :-- | :-- |
| B1 | **Cross-site login cookies** | Web on `*.vercel.app` and API on `*.onrender.com` are different sites. The auth cookies are `SameSite=lax`/`strict`, so the browser won't send them on API calls and **login will fail in production**. | Add a Next.js `rewrites()` rule that proxies `/api/*` to Render, and set `NEXT_PUBLIC_API_URL` to the web origin, so requests are same-origin. Socket.IO can't go through Vercel rewrites, so connect it straight to Render with a short-lived token from `/api/auth/socket-token` (new endpoint). Alternative: put both on one custom domain (`app.` and `api.`), which makes them same-site. |
| B2 | **RLS is not enforced** | Policies are `ENABLE`d but not `FORCE`d, and the app connects as the table owner, so Postgres skips every policy. Only the NestJS guards protect data today. | On Neon, create an `app_runtime` role (no BYPASSRLS, not the owner) and use it for `DATABASE_URL`. Keep the owner for `DIRECT_URL` (migrations). Add one e2e test that queries as `app_runtime` with no context set and expects 0 rows. |
| B3 | **Simulator in production** | `render.yaml` sets `ENABLE_DEV_SIMULATOR=false`, so the `/simulator` endpoints are off and nobody can demo gate taps. | Keep it `false` on `main`. Use a separate `staging` Render service with `true` for demos. |
| B4 | **Render free tier sleeps** | It cold-starts after 15 idle minutes (30–60 s), so the first gate tap of the morning would time out. | Accept it for staging. For a real branch, add a free cron ping (GitHub Actions every 10 min, 06:00–23:00 Dhaka) or move to a paid instance. |

Owners, per `GEMINI.md`: B1 Backend + Security, B2 Security, B3 and B4 Backend.

---

## Stage 4 — Deploy to staging ($0)

1. **Neon:** create the project in region `aws-ap-southeast-1` (Singapore, next to Render). Create branches `dev`, `staging` and `main`. Create the `app_runtime` role (B2). Note the pooled and direct URLs for each branch.
2. **Render:** Blueprint from `render.yaml`, with a second service for staging (B3). Set the secrets: `DATABASE_URL` (pooled, `app_runtime`), `DIRECT_URL` (direct, owner), fresh 64-hex `JWT_*` / `QR_HMAC_SECRET` / `DATA_ENCRYPTION_KEY` (`openssl rand -hex 32`), and `CORS_ORIGINS` set to the Vercel URL.
3. **Seed staging:** run `npx prisma db seed` once against the staging `DIRECT_URL`. Optionally run `npm run db:demo`. **Never run db:demo on main.**
4. **Vercel:** import the repo, set the root to `apps/web`, set `NEXT_PUBLIC_API_URL` to the web origin (after B1), and confirm the CSP `connect-src` allows the Render origin for Socket.IO.
5. Run the Stage 2 manual script again against the staging URLs on a laptop and a phone.

## Stage 5 — Connect the real components (one at a time, each behind its feature flag)

| Component | Free option | Where it plugs in | Done when |
| :-- | :-- | :-- | :-- |
| AI concierge | Gemini free tier | `AI_PROVIDER=gemini`, `GEMINI_API_KEY` | Answers cite the seeded RAG docs. Prompt-injection tests pass. |
| Email receipts | Resend free tier (3k/mo) | `RESEND_API_KEY` | A real receipt email arrives (today they appear in `/dev-inbox`) |
| Alerts | Telegram bot | `TELEGRAM_BOT_TOKEN` | Churn nudges reach a real chat |
| Web push | VAPID keys (`npx web-push generate-vapid-keys`) | `VAPID_*` | Expiry reminders reach the installed PWA |
| Payments | bKash/Nagad sandbox (merchant account needed) | Replace the Mock gateway behind the same IPN controller | The sandbox IPN activates a membership. Note: the free-stack rule allows only sandboxes, and live gateways cost money. |
| Turnstile hardware | ESP32 + RC522 reader (about 1,000 BDT per gate) | `HARDWARE_ADAPTER` provider in `apps/api/src/modules/access` | A real card tap matches the simulator result in under 200 ms |

---

## Decisions needed from the owner

1. B1: same custom domain for web and API (simplest), or the Vercel rewrite plus socket token?
2. Should staging keep demo data permanently for sales demos?
3. Which branch gets the first real turnstile pilot?
