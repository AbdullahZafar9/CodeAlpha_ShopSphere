# ShopSphere — 3-minute demo script

Record at 1440×900 (or 1920×1080). Do the admin pass first or use two windows so order updates are
visible in both.

## 0:00 — 0:20 Intro

> "This is ShopSphere, a full-stack e-commerce store I built for the CodeAlpha Full Stack Development
> internship. It's Next.js 16 with PostgreSQL and Prisma, and it has a real cart, checkout, order
> history and a store admin."

Show the landing page: hero, categories, featured products.

## 0:20 — 0:55 Catalogue and search

- Open **Shop all**.
- Search for `headphones`; change sort to **Price: low to high**.
- Click the **Audio** filter, then a price band, then **Clear all filters**.
- Point out sale badges, ratings and stock states.

> "Filters live in the URL, so any view can be shared or bookmarked."

## 0:55 — 1:30 Product and cart

- Open **Aura Studio Headphones**; change quantity to 2; **Add to cart**.
- Go to the cart: adjust quantity, point out the free-delivery progress and totals.
- Add a cheaper item and show that delivery is calculated again.

> "Cart lines are stored against the signed-in user, so the cart follows you across devices."

## 1:30 — 2:15 Checkout and order

- Proceed to checkout; fill the address; choose **Cash on delivery** (or card).
- Place the order; show the success banner, order number and status timeline.
- Open **Orders** to show the history list.

> "Totals are recomputed on the server. Stock is decremented conditionally inside the same
> transaction as the order, so the store cannot oversell."

## 2:15 — 2:45 Admin

- Sign out, sign in as `admin@shopsphere.app`.
- Open **Admin**: revenue, orders, low-stock products.
- Edit a product's stock; change an order from **Pending** to **Shipped** and show it in the
  customer's order timeline.

> "Admin routes are gated twice: in the proxy for the redirect and again on the server for the data."

## 2:45 — 3:00 Reviews and close

- Open a product and submit a review; point out it updates the average rating.

> "That's ShopSphere: catalogue, cart, checkout, orders, reviews and admin. Source and setup are in
> the GitHub repo."

## Checklist before recording

- [ ] Seeded data (`npm run db:seed`)
- [ ] Signed in as `demo@shopsphere.app` in one window, `admin@shopsphere.app` in another
- [ ] Cart pre-filled with two items so checkout is quick
- [ ] 100% zoom, unrelated tabs closed
- [ ] Live URL and repo link ready for the description
