# MuqeetEcom — Fashion Store (Next.js + Firebase Firestore)

A eastern-wear fashion store inspired by the **layout** of junaidjamshed.com — same *type* of menus, sections, product pages, cart and checkout. **Not affiliated with Junaid Jamshed.** No copied logo, trademark, photos or product text. Brand is **"MuqeetEcom"**, all products are generic sample content, images are Unsplash (Cloudinary-ready).

## Tech
- Next.js 14 (App Router) + TypeScript + Tailwind CSS
- **Firebase Firestore** = live database (`src/lib/firebase.ts`, `src/lib/firestore.ts`)
- **Firebase Auth** = admin login (email/password)
- **Cloudinary** = product image uploads (`src/app/api/upload/route.ts`)
- Cart / wishlist persist in **localStorage**; orders are saved to Firestore **and** localStorage (backup)

## Data model — Firestore collections
| Collection | Doc id | Contents |
|---|---|---|
| `products` | product `slug` | name, price, compareAt, badge, rating, reviews, colours[], sizes[], fabric, length, width, season, description, features[], images[], stock, category, subCategory, section |
| `categories` | category `slug` | name, image, desc |
| `banners` | `hero-1`, `hero-2` | title, subtitle, image, order |
| `orders` | auto-id | number, date, customer, phone, city, address, items[], total, payment, status (Pending/Confirmed/Shipped/Delivered/Cancelled) |
| `customers` | phone | name, phone, city, orders, spent (derived from orders if collection is empty) |
| `settings` | `general` | storeName, phone, whatsapp, email, deliveryFee, freeAbove |
| `pages` | page `slug` | title, body (about, shipping, returns, faqs, contact, store-locator) |
| `users` | Auth `uid` | name, email, role (`admin` \| `customer`), createdAt |

**Fallback:** `src/data/products.ts` (65 real-market products) is used ONLY when Firestore is empty or unreachable — e.g. before seeding, or if rules deny reads. Once seeded, Firestore is the source of truth.

## Setup
```bash
npm install
cp .env.example .env.local   # then fill in your keys — .env.local is gitignored, never commit it
npm run dev                  # open http://localhost:3000
npm run build && npm start   # production
```

### 1. Firebase
1. Firebase Console → your project (`muqeet-ecom`) → Project Settings → Your apps → Web app → copy the config values into `.env.local` (`NEXT_PUBLIC_FIREBASE_*`).
2. Firestore Database → **Create database** (pick a location, start in production mode) → set the Rules below. The database must exist — if it does not, seeding fails with `Cloud Firestore API has not been used in project … or it is disabled`.
3. Authentication → Sign-in method → enable **Email/Password** → Users → **Add user** for the admin (e.g. `admin@store.com`). The demo login `admin@store.com` / `admin123` only works as a local fallback when Firebase is not configured — it is NOT created in Firebase automatically.

### Roles — admin / customer / guest
- **Guest** (not signed in): sees Sign In / Sign Up in the header; can browse and shop, checkout creates an order.
- **Customer** (default): sign-up / sign-in with Firebase Auth creates `users/{uid}` with `role: 'customer'`. Sees Account, Wishlist, My Orders, profile, addresses. Cannot open `/admin/*` — redirected to `/account` with "Access denied — admin only".
- **Admin**: everything a customer sees, PLUS an "Admin Dashboard" button in the header and the full `/admin/*` panel (products, orders, users, settings). Role is assigned ONLY manually — in Firestore Console (`users/{uid}` → `role: "admin"`) or by an existing admin in Admin → Users. Never self-assigned from sign-up.
- **First admin:** create the user in Firebase Console → Authentication, then in Firestore create the doc `users/{that uid}` with `{ name, email, role: "admin", createdAt }`. That admin can then promote others in Admin → Users.

### 2. Firestore Rules
**Production (recommended):**
```js
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /products/{id} { allow read: if true; allow write: if request.auth != null; }
    match /categories/{id} { allow read: if true; allow write: if request.auth != null; }
    match /banners/{id} { allow read: if true; allow write: if request.auth != null; }
    match /settings/{id} { allow read: if true; allow write: if request.auth != null; }
    match /pages/{id} { allow read: if true; allow write: if request.auth != null; }
    match /stores/{id} { allow read: if true; allow write: if request.auth != null; }
    match /reviews/{id} { allow read: if true; allow create: if true; allow update, delete: if isAdmin(); }
    match /newsletter/{id} { allow create: if true; allow read, update, delete: if isAdmin(); }
  match /messages/{id} { allow create: if true; allow read, update, delete: if isAdmin(); }
    match /orders/{id} { allow read: if request.auth != null; allow create: if true; allow update: if request.auth != null; }
    match /customers/{id} { allow read: if request.auth != null; allow write: if request.auth != null; }
    // Users & roles: a user reads/writes only their own doc; only admins
    // read all users or change roles. New users may only create their own
    // doc with role 'customer' — never 'admin'.
    match /users/{uid} {
      allow read: if request.auth != null && (request.auth.uid == uid || isAdmin());
      allow create: if request.auth != null && request.auth.uid == uid
        && request.resource.data.role == 'customer';
      allow update: if request.auth != null && (
        (request.auth.uid == uid && request.resource.data.role == resource.data.role)
        || isAdmin());
      allow delete: if isAdmin();
    }
  }
  function isAdmin() {
    return request.auth != null
      && get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
  }
}
```
**For one-time seeding only** (if the rules above block the seed script because it runs unauthenticated), temporarily use:
```js
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} { allow read, write: if true; }
  }
}
```
then re-run the seed and switch back to the production rules above.

### 3. Seed the database
```bash
node scripts/seed-firestore.mjs
```
Seeds 65 products (13 each: Men / Women / Kids unstitched, Fragrances, Accessories), 7 categories, 2 banners, settings and 6 info pages from `src/data/products.ts`, then reads back and prints the product count + first 3 docs. Product images are hosted on Cloudinary (`muqeet-ecom/products`, one upload per product slug). To remove products that are no longer in the catalog, run `node scripts/cleanup-old-products.mjs` (needs SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD in .env.local). Re-run any time to reset the sample data. If it fails with `permission-denied`, set the temporary rules in step 2 and re-run.
**Seed overrides (2026-11-30):** every product is seeded with `rating: 0`, `reviews: 0` and sizes as `{label, price, stock}` objects at the product's base price — the sample 4.5–4.9 / 34–231 counts were fake and are never seeded. Real ratings come only from the `reviews` collection (see `addReview()` in `src/lib/firestore.ts`). Settings are seeded with empty `instagram` / `facebook` / `tiktok` / `youtube` URLs; the footer hides any social icon whose URL is empty.

### 4. Cloudinary (image uploads) — keys still needed
In Cloudinary Console → Dashboard, copy **Cloud Name**, **API Key**, **API Secret** into `.env.local`:
```
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
CLOUDINARY_UPLOAD_PRESET=   # optional: an unsigned upload preset (Settings > Upload)
```
Admin → Products → "Upload image to Cloudinary" posts to `POST /api/upload`. Without these keys the route returns a clear `400 Cloudinary is not configured` error and the admin can still paste an image URL. Seeded product images are the existing Unsplash URLs until Cloudinary keys are added.

## Admin
- URL: `/admin` → login page (Firebase Auth — only role `admin` passes; demo fallback `admin@store.com` / `admin123` works only when Firebase is not configured)
- Users: list all users from Firestore, change role customer ↔ admin (Admin → Users)
- Dashboard: revenue / orders / products / customers, low stock
- Products: add / edit / delete (writes Firestore `products`; image upload via Cloudinary)
- Orders: change status Pending → Confirmed → Shipped → Delivered / Cancelled (writes Firestore `orders`)
- Categories, Banners, Customers, Settings (store name, phone, WhatsApp, delivery fee, free-shipping threshold) — all write to Firestore

## Store routes
- `/` homepage (hero, Shop By Category, Trending, New In, Unstitched, Kurtas, Accessories, Store Locator)
- `/collections/[slug]` — new-in, men, women, kids, fragrances, accessories, sale (filters + sort)
- `/shop/[category]` — same listing by category
- `/products/[slug]` — gallery, size/colour, qty, fabric details, delivery/returns, related products
- `/search?q=`, `/cart`, `/checkout` (3 steps: shipping → payment → review), `/order-success`
- `/wishlist`, `/account` (demo login + order history)
- `/pages/about`, `/pages/shipping`, `/pages/returns`, `/pages/faqs`, `/pages/contact`, `/pages/store-locator`

## Payments (demo)
COD, JazzCash / Easypaisa manual (Transaction ID), Bank Transfer, Card via gateway placeholder. No real payment is processed.

## Products
65 products at researched Pakistani market prices — Men unstitched Rs. 1,990–3,990, Women unstitched 2Pc/3Pc Rs. 1,990–9,990, Kids unstitched Rs. 1,690–2,790, Fragrances Rs. 2,799–6,990, Accessories Rs. 1,490–8,990 — with real images on Cloudinary.

## Caching (to reduce Firestore reads)
`src/lib/cache.ts` — in-memory + localStorage cache, used by `src/lib/firestore.ts`:
products 5 min, categories/banners/settings 10 min, orders 2 min.
Repeat visits / navigations reuse the cache instead of a new Firestore read.
Any admin write (product, category, banner, settings, order) invalidates that
cache key immediately, so edits show at once. `refreshFromFirestore()` in
StoreContext can force a fresh load.

## Live DB only
Shop content — products, categories, banners, settings, stores, pages — is
read ONLY from Firestore. `src/data/products.ts` is the seed source only
(`node scripts/seed-firestore.mjs` reads it); no page renders it. If
Firestore is empty the shop shows empty / "No products in the live database
yet", never hardcoded products.
