# ShopSphere — Full-stack e-commerce store

ShopSphere is a complete storefront: browse and search a product catalogue, filter by category and
price, build a cart, check out with a simulated card or cash on delivery, track orders, and leave
reviews. A separate admin area covers products, stock and order fulfilment.

Built for **Task 1 — E-commerce Store** of the CodeAlpha Full Stack Development Internship.

- **Live app:** https://codealpha-shopsphere.vercel.app
- **Shopper demo:** `demo@shopsphere.app` / `demo12345`
- **Admin demo:** `admin@shopsphere.app` / `admin12345`
- **Repo:** https://github.com/AbdullahZafar9/CodeAlpha_ShopSphere

## Screenshots

| Storefront | Catalogue |
| --- | --- |
| ![Home page](docs/screenshots/01-home.jpeg) | ![Catalogue](docs/screenshots/02-products.jpeg) |

| Product detail | Cart & checkout |
| --- | --- |
| ![Product detail](docs/screenshots/03-product.jpeg) | ![Checkout](docs/screenshots/04-checkout.jpeg) |

| Order history | Admin dashboard |
| --- | --- |
| ![Orders](docs/screenshots/05-orders.jpeg) | ![Admin](docs/screenshots/06-admin.jpeg) |

| Cart | Admin orders |
| --- | --- |
| ![Cart](docs/screenshots/07-cart.jpeg) | ![Admin orders](docs/screenshots/08-admin-orders.jpeg) |

## Features

| Area | What it does |
| --- | --- |
| Catalogue | Product grid with images, sale badges, ratings, stock states and pagination. |
| Search & filters | Full-text search over names/descriptions/categories, category filter, price bands, in-stock toggle and four sort orders — all shareable URLs. |
| Product page | Image, pricing, discount, stock, quantity picker, delivery notes, reviews and related products. |
| Cart | Server-side cart per user with quantity steppers, stock limits, free-delivery progress and totals. |
| Checkout | Shipping form, card or cash-on-delivery, validated card fields, server-computed totals. |
| Orders | Order history with statuses, progress timeline, item breakdown and delivery address snapshot. |
| Reviews | One review per user per product, editable, with star ratings averaged on cards and detail pages. |
| Admin | Revenue/orders/stock overview, product CRUD with live preview, low-stock list and inline order status updates. |
| Auth | Email/password with bcrypt hashes and signed JWT sessions in an httpOnly cookie. Admin routes are gated in the proxy and re-checked on the server. |

## Stack

- **Next.js 16** (App Router, Server Components, Route Handlers, `proxy.ts`, typed routes)
- **React 19** + **TypeScript**
- **Tailwind CSS v4**
- **Prisma 6** + **PostgreSQL** (Supabase)
- **Zod** for request validation, **bcryptjs** + **jose** for auth
- **lucide-react** icons, **sonner** toasts

## Architecture

```mermaid
flowchart LR
  Browser["Browser"] -->|HTML + RSC| Next["Next.js App Router"]
  Browser -->|fetch JSON| API["Route Handlers /api/*"]
  Next --> Prisma["Prisma Client"]
  API --> Prisma
  Prisma --> PG[("PostgreSQL · shop schema")]
  Browser -->|next/image| CDN["Unsplash CDN"]
```

Checkout is the only multi-write operation, so it runs in one transaction: validate stock, decrement
each product with a conditional `updateMany`, create the order and its line items, clear the cart.

### Data model

```mermaid
erDiagram
  User ||--o{ CartItem : owns
  User ||--o{ Order : places
  User ||--o{ Review : writes
  User ||--o{ Address : saves
  Category ||--o{ Product : contains
  Product ||--o{ CartItem : "in"
  Product ||--o{ OrderItem : "sold as"
  Product ||--o{ Review : receives
  Order ||--o{ OrderItem : includes

  Product {
    string id PK
    string slug UK
    string name
    int price
    int compareAtPrice
    int stock
    boolean featured
  }
  Order {
    string id PK
    string number UK
    enum status
    int subtotal
    int shipping
    int total
    string paymentMethod
    string paymentLast4
  }
  Review {
    string id PK
    int rating
    string body
  }
```

All tables live in a dedicated Postgres schema (`shop`) with a `shop_` prefix. That keeps this
project's data isolated when several internship apps share one Supabase instance — a single
`prisma db push` only ever touches this schema.

## Getting started

### 1. Environment

Copy `.env.example` to `.env` and fill in your Supabase connection strings and an auth secret:

```bash
cp .env.example .env
```

```env
DATABASE_URL="postgresql://postgres.[ref]:[password]@aws-1-[region].pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=10&pool_timeout=20&schema=shop"
DIRECT_URL="postgresql://postgres.[ref]:[password]@aws-1-[region].pooler.supabase.com:5432/postgres?schema=shop"
AUTH_SECRET="a-long-random-string"
```

The `schema=shop` parameter keeps this app in its own schema. Create it once:

```bash
echo "CREATE SCHEMA IF NOT EXISTS shop;" | npx prisma db execute --url "$DIRECT_URL" --stdin
```

### 2. Install and create tables

```bash
npm install
npm run db:push
```

### 3. Seed demo data

```bash
npm run db:seed
```

That creates 15 products across 4 categories, 8 reviews, four orders and the demo accounts.

### 4. Run

```bash
npm run dev
```

Open http://localhost:3000, browse as a guest, or sign in with the demo accounts above.

### 5. Deploy (Vercel)

1. Import the GitHub repo in Vercel and add `DATABASE_URL`, `DIRECT_URL` and `AUTH_SECRET`.
2. Pin the function region to match Supabase (`syd1` for Sydney) — `vercel.json` already does this.
3. Use `connection_limit=1` in the hosted `DATABASE_URL` (Supabase's pooler connection budget is
   shared across serverless instances; queries are local to the region, so one is enough).
4. Redeploy, then run the seed once against the hosted database if it is empty.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the development server. |
| `npm run build` | Production build. |
| `npm run lint` / `npm run typecheck` | ESLint and TypeScript. |
| `npm run db:push` | Sync the Prisma schema to Postgres. |
| `npm run db:seed` | Reset and seed catalogue, users, reviews and orders. |
| `npm run db:studio` | Open Prisma Studio. |

## Project structure

```
prisma/
  schema.prisma        # models, enums, shop_* table mappings
  seed.ts              # catalogue, users, reviews, orders
src/
  app/
    page.tsx           # storefront home
    products/          # catalogue + product detail
    cart/ checkout/    # cart and checkout flows
    orders/            # order history and detail
    account/           # profile, stats, recent orders
    admin/             # dashboard, product CRUD, order management
    api/               # auth, cart, checkout, reviews, admin endpoints
  components/          # product, cart, checkout, admin, auth, layout
  lib/                 # auth, prisma, catalog queries, cart, validators, format
  proxy.ts             # route protection + admin gate
```

## Design decisions

- **Money in whole rupees.** Prices are integers, so there is no floating-point drift. Totals are
  recomputed on the server from the database at checkout; the client is only a display.
- **Stock is guarded, not just read.** Cart updates check available stock, and checkout decrements
  with `updateMany … where stock >= quantity`, so two concurrent orders cannot oversell an item.
  Cancelling an order returns stock exactly once.
- **Card details never leave the browser.** Only the payment method and last four digits are stored;
  the number, expiry and CVC are validated and discarded. The checkout is clearly labelled as a demo.
- **One review per shopper.** The unique `(productId, userId)` constraint plus an upsert means the
  review form doubles as an edit form.
- **Guests browse, users transact.** The catalogue and product pages are public; cart, checkout,
  orders and account require a session, and the proxy redirects with a `next` parameter so people
  land back where they were.
- **Indexed reads.** Category, featured, order-status and user foreign keys are indexed for the
  list views that run on every page load.

## Roadmap

- Wishlists and saved addresses at checkout
- Coupon codes and tax rules
- Product image uploads to Supabase Storage
- Email receipts and shipped-order notifications
- Stripe test-mode payments behind an environment flag

---

Demonstration data only — no real payments are processed.
