// Seed MuqeetEcom Firestore from the hardcoded fallback data.
// Usage:  node scripts/seed-firestore.mjs
// Reads Firebase config from .env.local (never hardcode keys here).
// Seeds: products (doc id = product slug), categories, banners,
//         settings/general, pages.
// Writes are unauthenticated client writes — they succeed only if your
// Firestore Rules allow them (see README "Firestore Rules"). If rules deny
// the write, this script prints the exact error + the rules to set, and
// exits non-zero. It never fakes success.
// Node 24 can import the .ts data file directly (type stripping).
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc, getDocs, collection, limit, query } from 'firebase/firestore';
import { getAuth, signInAnonymously, signInWithEmailAndPassword } from 'firebase/auth';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const envPath = path.join(root, '.env.local');
if (!existsSync(envPath)) {
  console.error('ERROR: .env.local not found. Copy .env.example to .env.local and fill in your Firebase config first.');
  process.exit(1);
}
const env = {};
for (const line of readFileSync(envPath, 'utf8').split('\n')) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
  if (m && m[2]) env[m[1]] = m[2].trim();
}
const config = {
  apiKey: env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.NEXT_PUBLIC_FIREBASE_APP_ID,
};
if (!config.apiKey || !config.projectId) {
  console.error('ERROR: .env.local is missing NEXT_PUBLIC_FIREBASE_API_KEY / NEXT_PUBLIC_FIREBASE_PROJECT_ID.');
  process.exit(1);
}
console.log(`Seeding project: ${config.projectId}`);

const { PRODUCTS, CATEGORIES, STORES } = await import('../src/data/products.ts');

const app = initializeApp(config);
// Fail fast: the Firestore client retries writes forever when the API is
// disabled / the database does not exist yet. Give up after 60s with a
// clear message instead of hanging.
const watchdog = setTimeout(() => {
  console.error(`
SEED TIMED OUT after 60 seconds with no write completing.
Most likely cause: Firestore is not set up in this Firebase project yet.
  1. Firebase Console > Firestore Database > Create database (pick a location, start in production mode).
  2. Firebase Console > Authentication > Sign-in method > enable Email/Password.
  3. Re-run: node scripts/seed-firestore.mjs
If you just created the database, wait a few minutes for the API to propagate and retry.`);
  process.exit(1);
}, 60000);
watchdog.unref?.();
const db = getFirestore(app);
// Sign in first if admin credentials are in .env.local:
//   SEED_ADMIN_EMAIL= / SEED_ADMIN_PASSWORD=
// That admin must have role='admin' in users/{uid} for production rules.
// Otherwise try anonymous sign-in (helps if rules allow authenticated
// writes). If Anonymous auth is not enabled, this fails harmlessly.
const seedEmail = env.SEED_ADMIN_EMAIL;
const seedPass = env.SEED_ADMIN_PASSWORD;
try {
  if (seedEmail && seedPass) {
    await signInWithEmailAndPassword(getAuth(app), seedEmail, seedPass);
    console.log('Signed in as admin:', seedEmail);
  } else {
    await signInAnonymously(getAuth(app));
    console.log('Signed in anonymously.');
  }
} catch (e) {
  console.log('Sign-in not available (continuing unauthenticated):', e.code || e.message);
}

const BANNERS = [
  { title: 'Winter Collection 2026', subtitle: 'Warm fabrics, timeless cuts — up to 30% off', image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=1600&auto=format&fit=crop', order: 1 },
  { title: 'New In — Kurtas & Co-Ords', subtitle: 'Fresh arrivals for men, women & kids', image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=1600&auto=format&fit=crop', order: 2 },
];
const SETTINGS = { storeName: 'MuqeetEcom', phone: '042 111 000 111', whatsapp: '0300 1234567', email: 'hello@muqeetecom.pk', deliveryFee: 250, freeAbove: 5000, instagram: '', facebook: '', tiktok: '', youtube: '' };
const PAGES = {
  about: { title: 'About Us', body: 'MuqeetEcom is a demo fashion store inspired by Pakistani eastern-wear brands. We bring together unstitched fabrics, ready-to-wear kurtas, co-ords, formals, fragrances and accessories for men, women and kids — in one clean, easy-to-shop store.' },
  shipping: { title: 'Shipping Policy', body: 'Delivery across Pakistan in 3–5 working days. Orders are processed in 1–2 working days after confirmation. Free shipping on orders over Rs. 5,000, otherwise Rs. 250. Tracking details are shared once your order is dispatched.' },
  returns: { title: 'Returns & Exchanges', body: '7-day easy exchange on unused items with original tags and packaging. Sale items can be exchanged for size only, subject to stock. Fragrances, caps and jewelry are non-returnable for hygiene reasons.' },
  faqs: { title: 'FAQs', body: 'We accept Cash on Delivery, JazzCash, Easypaisa, Bank Transfer and Debit/Credit Cards. Delivery takes 3–5 working days across Pakistan. A standard shalwar kameez needs about 4.5 metres of fabric.' },
  contact: { title: 'Contact Us', body: 'Phone: 042 111 000 111. WhatsApp: 0300 1234567. Email: hello@muqeetecom.pk. Hours: Mon–Sat, 10am–8pm PKT.' },
  'store-locator': { title: 'Store Locator', body: STORES.map((s) => `${s.city} — ${s.name}, ${s.address}, ${s.phone}`).join(' | ') },
};

const fail = (e) => {
  clearTimeout(watchdog);
  console.error('\nSEED FAILED:', e.code || '', e.message || e);
  if (String(e.message || '').includes('has not been used') || String(e.message || '').includes('disabled')) {
    console.error(`
The Cloud Firestore API is not enabled / the Firestore database does not
exist yet in this project. Create it first:
  Firebase Console > Firestore Database > Create database,
or enable the API at:
  https://console.developers.google.com/apis/api/firestore.googleapis.com/overview?project=${config.projectId}
Then re-run: node scripts/seed-firestore.mjs`);
  }
  if (String(e.code).includes('permission-denied')) {
    console.error(`
Firestore Rules are blocking the write. In Firebase Console > Firestore
Database > Rules, set (for seeding, then tighten for production):

  rules_version = '2';
  service cloud.firestore {
    match /databases/{database}/documents {
      match /{document=**} {
        allow read: if true;
        allow write: if request.auth != null;
      }
    }
  }

Or, for a one-time seed only, temporarily allow all writes:
  allow read, write: if true;
Then re-run:  node scripts/seed-firestore.mjs
And afterwards set production rules (see README).`);
  }
  process.exit(1);
};

try {
  for (const p of PRODUCTS) {
    const { id, ...rest } = p;
    // Sizes as SizeOption objects, all at the product's base price — NO invented
    // per-size price differences; the admin sets real per-size prices later.
    // Rating/reviews are reset to 0: the sample 4.5-4.9 / 34-231 counts are fake
    // and must never be seeded. Real ratings come only from the reviews collection.
    const sizes = (Array.isArray(p.sizes) ? p.sizes : []).map((s) => ({
      label: typeof s === 'string' ? s : s.label,
      price: p.price,
      stock: p.stock,
    }));
    await setDoc(doc(db, 'products', p.slug), { ...rest, id: p.id, sizes, rating: 0, reviews: 0 });
  }
  console.log(`products: seeded ${PRODUCTS.length}`);
  for (const c of CATEGORIES) await setDoc(doc(db, 'categories', c.slug), { name: c.name, image: c.image, desc: c.desc });
  console.log(`categories: seeded ${CATEGORIES.length}`);
  for (let i = 0; i < BANNERS.length; i++) await setDoc(doc(db, 'banners', `hero-${i + 1}`), BANNERS[i]);
  console.log(`banners: seeded ${BANNERS.length}`);
  await setDoc(doc(db, 'settings', 'general'), SETTINGS);
  console.log('settings: seeded 1 (settings/general)');
  for (const [slug, page] of Object.entries(PAGES)) await setDoc(doc(db, 'pages', slug), page);
  console.log(`pages: seeded ${Object.keys(PAGES).length}`);
  for (const s of STORES) await setDoc(doc(db, 'stores', s.city.toLowerCase()), s);
  console.log(`stores: seeded ${STORES.length}`);

  // Read-back verification
  const snap = await getDocs(query(collection(db, 'products'), limit(200)));
  console.log(`\nRead-back: ${snap.size} product docs in Firestore.`);
  snap.docs.slice(0, 3).forEach((d) => console.log('  -', d.id, '—', d.data().name, 'Rs.', d.data().price));
  if (snap.size !== PRODUCTS.length) {
    console.warn(`WARNING: expected ${PRODUCTS.length} products, found ${snap.size}.`);
  } else {
    console.log('SEED OK — all counts match.');
  }
} catch (e) { fail(e); }
clearTimeout(watchdog);
process.exit(0);
