# MuqeetEcom — Demo Fashion Store (Next.js)

A demo eastern-wear fashion store inspired by the **layout** of junaidjamshed.com — same *type* of menus, sections, product pages, cart and checkout. **Not affiliated with Junaid Jamshed.** No copied logo, trademark, photos or product text. Brand is the placeholder **"MuqeetEcom"**, all products are generic sample content, images are Unsplash.

## Tech
- Next.js 14 (App Router) + TypeScript + Tailwind CSS
- All data **hardcoded** in `src/data/products.ts` (no Firebase yet)
- Cart / wishlist / orders / admin edits persist in **localStorage**

## Run
```bash
npm install
npm run dev
# open http://localhost:3000
npm run build   # production build
npm start
```

## Admin
- URL: `/admin` → login page
- Email: `admin@store.com`
- Password: `admin123`
- Dashboard: revenue / orders / products / customers, low stock
- Products: add / edit / delete (saved to localStorage)
- Orders: change status Pending → Confirmed → Shipped → Delivered / Cancelled
- Categories, Banners, Customers, Settings (store name, phone, WhatsApp, delivery fee, free-shipping threshold)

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
30 sample products, PKR 1,950–21,990, across Men / Women / Kids, Unstitched 2Pc/3Pc, Ready to Wear, Co-Ords, Kurtas, Formals, Fragrances, Bags, Jewelry, Accessories.
