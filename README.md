# Cartly: e-commerce store with delivery tracking

A full-stack online store with its own delivery side. Customers shop, pay by card (Stripe), cash on delivery or from a store wallet, and follow the courier on a live map. Admins run the catalog, orders, coupons, returns and courier cash accounting. Couriers have their own portal. The site is in English and Arabic (RTL).

This repository holds both parts:

| Folder | What it is |
| --- | --- |
| `frontend/` | Next.js 16 web app (customer shop, admin area, courier portal) |
| `server-nest/` | NestJS REST API on PostgreSQL with Prisma |

There is no hosted demo link yet. To see it, run it locally (see below).

## What the app does

**Customer**
- Browse products with categories, search (including Arabic text), reviews and favorites. Products can have size and colour options, each with its own stock.
- Cart with per-line selection, saved between visits. Checkout in three steps: address, payment, review.
- Pay by card (Stripe Checkout), cash on delivery, or from the store wallet. The wallet can cover part of an order, and the rest goes to card or cash.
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
- Stock is taken inside a database transaction. If one line is short, the whole order rolls back. Every code path locks rows in the same order (variants by id, then products by id), so two orders cannot deadlock each other.
- Card orders stay hidden until the Stripe webhook confirms the payment. The webhook verifies Stripe's signature on the raw body. If an item sold out or the wallet balance changed before the payment arrived, the order is cancelled and refunded.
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

## Run it locally

You need Node 22 and a PostgreSQL database (the API is set up for Neon, any PostgreSQL works).

**API**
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
- Stripe, Cloudinary, SMTP, Inngest, Upstash and Sentry keys are listed in `.env.example`. For background jobs locally, run the Inngest dev server as described there.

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
