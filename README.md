# Cartly: e-commerce store with delivery tracking

A full-stack online store with its own delivery side. Customers shop, pay online with a card or a mobile wallet (Paymob), cash on delivery or from a store wallet, and follow the courier on a live map. Admins run the catalog, orders, coupons, returns and courier cash accounting. Couriers have their own portal. The site is in English and Arabic (RTL).

This repository holds both parts:

| Folder         | What it is                                                     |
| -------------- | -------------------------------------------------------------- |
| `frontend/`    | Next.js 16 web app (customer shop, admin area, courier portal) |
| `server-nest/` | NestJS REST API on PostgreSQL with Prisma                      |

## What the app does

**Customer**

- Browse products with categories, search (including Arabic text), reviews and favorites. Products can have size and colour options, each with its own stock.
- Cart with per-line selection, saved between visits. Checkout in three steps: address, payment, review.
- Pay online by card or mobile wallet (Paymob), cash on delivery, or from the store wallet. The wallet can cover part of an order, and the rest goes to card or cash.
- Coupons (percent or fixed amount, with minimum order, caps, dates and usage limits).
- Order page with a status timeline, delivery time estimate, a live map of the courier and a 6-digit code to give the courier at the door.
- Cancel an order, reorder a past order (checked against current stock), and request a return of a delivered order.
- Google sign-in or email and password, password reset by email, saved addresses with map coordinates.

**Admin** (English only, under `/admin`)

- Dashboard and analytics, products and variants (with image upload), categories, orders and courier assignment, coupons, reviews moderation, returns handling, and delivery partners.
- Cash accounting for couriers: what each courier collected on cash orders, what they handed over, and what they still owe.

**Courier portal** (separate login)

- Active and completed deliveries, move an order through (Packed and Out for Delivery), share live location (sent every 10 seconds), and complete a delivery with the customer's code.

## How it is built

**Orders and stock**

- Prices are always read from the database, never trusted from the client. Totals (subtotal, discount, delivery fee, tax) come from one pure function in the API. The frontend keeps a copy of the same formulas so the page shows what will be charged.
- Prices are in Egyptian pounds (EGP). The delivery fee, the amount above which delivery is free and the tax rate (14% VAT) are settings that the admin edits (Admin > Settings): the API keeps them in the database and an order is priced with the numbers of the moment it is placed.
- Refunds (a cancelled order, a completed return) go through Paymob, which has no idempotency key: a refund is first CLAIMED in the database (one atomic update), so a double click or a retried request can never refund twice. An answer that is not clear is recorded as "pending" and never retried automatically.
- Stock is taken inside a database transaction. If one line is short, the whole order rolls back. Every code path locks rows in the same order (variants by id, then products by id), so two orders cannot deadlock each other.
- Card orders stay hidden until Paymob's notification confirms the payment. The notification is verified by its HMAC signature, and it is accepted only for a successful payment of exactly the amount the order waits for. If an item sold out or the wallet balance changed before the payment arrived, the order is cancelled and refunded.
- Cancelling restores stock and refunds the card or wallet in one transaction.

**Wallet**

- Balances are stored as integer cents. Every movement is a ledger row that is never edited or deleted. Each row has a unique `reference` such as `order:<id>`, so a retry or double click cannot credit or debit twice. A debit is a conditional update on the balance, so two orders cannot spend the same money.

**Returns**

- 14-day return window after delivery. A request moves through `REQUESTED`, `APPROVED`, `COMPLETED`, `REJECTED` or `CANCELLED`, and only the allowed transitions are accepted. Refunds can go to the original payment, the store wallet, or a mobile wallet or InstaPay (the payout details are stored on the return).

**Auth**

- JWT access tokens carry a `tokenVersion`. Raising it on the user invalidates every earlier token. Passwords use bcrypt, Google ID tokens are verified server-side, and reset tokens are stored hashed and expire after one hour. "Forgot password" answers the same way for every email.
- The delivery OTP is never sent to the courier's app. Only the customer who placed the order receives it.
- The frontend keeps the JWT in `localStorage`. That is simple, but it is open to token theft through XSS. Moving to an httpOnly cookie is a known next step.

**Background jobs (Inngest)**

- Order confirmation email, low-stock email to admins, a monthly offers email, and automatic courier assignment 5 minutes after an order is placed if nobody has been assigned.

**Hardening**

- Rate limiting (in-memory, plus an optional shared Upstash Redis limiter), request validation with DTOs, and Sentry error reporting when `SENTRY_DSN` is set.

**Frontend**

- Next.js 16 App Router with React 19 and TypeScript, Tailwind CSS 4.
- Server components for catalog pages, with `generateMetadata`, `sitemap.ts` and `robots.ts`.
- TanStack Query for server state (order tracking polls every 10 seconds), React Hook Form with Zod for forms, Google OAuth, Leaflet for maps.
- A small custom i18n layer: English at `/`, Arabic at `/ar`, a language cookie, RTL layout.

## Tests and CI

- Unit tests (Vitest) sit next to the code for pricing, stock, wallet ledger, coupons, returns, cash accounting, cancellation, delivery estimates, auth and the Stripe webhook.
- Integration tests in `server-nest/test/integration` run against a real PostgreSQL database (orders, stock, wallet, returns, cash, cancellation, webhook, variants and more). They refuse to run on any database that is not local or whose name has no `test` in it.
- GitHub Actions runs backend lint, unit tests and build, the integration tests on a Postgres 16 service, and frontend lint and type check. The frontend has no automated tests yet.

## Performance and load checks

These are the numbers the tools reported in December 2026. Treat them as a snapshot, not a promise: Lighthouse moves by a few points between two runs of the same page.

**Pages** (mobile, the deployed site)

| Page | Tool                                      | Performance   | Accessibility | Best practices | SEO |
| ---- | ----------------------------------------- | ------------- | ------------- | -------------- | --- |
| Home | PageSpeed Insights (3 runs, the same day) | 84, 97 and 98 | 100           | 100            | 100 |
| Home | Chrome DevTools Lighthouse (3 runs)       | 76 to 80      | 100           | 100            | 100 |

![PageSpeed Insights, mobile, home page, 1 December 2026](docs/images/pagespeed-home.png)

The same page, with the same tool, scored 84 and then 97 and 98: a lab score moves by several points between runs, so all three are listed. PageSpeed Insights runs on Google's servers, while Lighthouse in Chrome runs on the developer's own computer, which can explain the lower numbers. In one DevTools run (score 80) the First Contentful Paint was 1.2 s, the Largest Contentful Paint 2.5 s, the Cumulative Layout Shift 0 and the Total Blocking Time 720 ms, which is the weak spot. Most of the JavaScript sent to the browser (about 620 KB before compression) is Next.js and React themselves, so there was little to remove without a risky rewrite.

**Database** (a Neon branch with 10,026 generated products and about 39,000 variants, copied from the real database so the real data was never touched; `EXPLAIN ANALYZE`, warm cache)

| Query                                       | Time    |
| ------------------------------------------- | ------- |
| Catalog page, one category, newest first    | 0.7 ms  |
| Catalog page deep in the list (offset 6000) | 5.7 ms  |
| English name search                         | 2.2 ms  |
| Arabic search                               | 3.1 ms  |
| Flash deals                                 | 3.9 ms  |
| Sizes and colours for the filter panel      | 10.8 ms |

The slowest query takes 11 ms, so no extra index was added.

**API** (a Vercel preview of the backend, 30 requests one after the other for each route, sent from Egypt, 0 failures)

| Route                                              | Median |
| -------------------------------------------------- | ------ |
| Page with no database                              | 194 ms |
| `/api/health` (one tiny database query)            | 212 ms |
| `/api/products?limit=12` (12 products, about 6 KB) | 228 ms |

Most of the 190 ms is the distance between the test machine and Vercel. The first request after the app has been idle took about 4 s (the function starting, and the Neon free plan waking its database after 5 minutes without use).

**What was not measured**

How many users the site can serve at the same time. A first attempt with 25 to 100 simultaneous connections was thrown away: all the requests came from one address, and the answers were limited by the network and by the host, so they said nothing about the API. No number is claimed here.

**Changes that came out of it**

- The product list returns at most 50 products when no `limit` is sent (it used to return every product).
- The general rate limit can be tuned with `RATE_LIMIT_GENERAL` (default 100 requests a minute per address). It is meant for load tests only.
- The seed script refuses to run without `ALLOW_SEED=true`, because it deletes every product and the development and production databases are the same one.

## Run it locally

You need Node 22 and a PostgreSQL database (the API is set up for Neon, any PostgreSQL works).

**API**

- Card and mobile wallet payments need a public address: Paymob sends its notification to `API_PUBLIC_URL/api/paymob`, so a payment cannot be completed against an API that runs only on `localhost`. Test them on a deployed API with Paymob's test cards.

```bash
cd server-nest
npm install                   # also runs prisma generate
cp .env.example .env          # fill in DATABASE_URL, JWT_SECRET, GOOGLE_CLIENT_ID and the rest
npx prisma migrate deploy
npm run seed                  # demo data and first admin; needs ALLOW_SEED=true in .env
npm run start:dev
```

- API: `http://localhost:5050/api`
- Swagger: `http://localhost:5050/docs`
- Paymob, Cloudinary, SMTP, Inngest, Upstash and Sentry keys are listed in `.env.example`. For background jobs locally, run the Inngest dev server as described there.

**Frontend**

```bash
cd frontend
npm install
cp .env.example .env.local    # set NEXT_PUBLIC_API_URL=http://localhost:5050 and the Google client ID
npm run dev
```

- Web app: `http://localhost:3000`

**Tests**

```bash
cd server-nest
npm test                      # unit tests
npm run test:integration      # needs TEST_DATABASE_URL pointing at a local test database
```

## Related

The API alone, at an earlier stage (before the wallet, returns, coupons and cash accounting), is also in [e-commerce-delivery-nest](https://github.com/Mahmoud-Aldeeb/e-commerce-delivery-nest). This repository has the current version.
