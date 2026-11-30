// Delete every Firestore `products` doc whose slug is NOT in the new
// PRODUCTS list in src/data/products.ts (removes the old 30 dummy products
// plus test products such as fsds-2175, fsds-3927 and dfgdf-2504).
// Usage:  node scripts/cleanup-old-products.mjs
// Reads Firebase config + admin credentials from .env.local only:
//   SEED_ADMIN_EMAIL= / SEED_ADMIN_PASSWORD=
// That admin must have role='admin' in users/{uid}. If the credentials are
// missing, the script exits with a clear message and deletes nothing.
// It NEVER hardcodes credentials. Run AFTER re-seeding, and only once you
// have confirmed the new catalog is live.
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, doc, deleteDoc } from 'firebase/firestore';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';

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
const email = env.SEED_ADMIN_EMAIL;
const pass = env.SEED_ADMIN_PASSWORD;
if (!email || !pass) {
  console.error('ERROR: SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD are not set in .env.local.\nAdd them (transiently — remove them after the cleanup) and re-run:\n  node scripts/cleanup-old-products.mjs');
  process.exit(1);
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

const { PRODUCTS } = await import('../src/data/products.ts');
const keep = new Set(PRODUCTS.map((p) => p.slug));
console.log(`Keeping ${keep.size} slugs from src/data/products.ts`);

const app = initializeApp(config);
await signInWithEmailAndPassword(getAuth(app), email, pass);
console.log('Signed in as admin:', email);
const db = getFirestore(app);
const snap = await getDocs(collection(db, 'products'));
const stale = snap.docs.filter((d) => !keep.has(d.id) && !keep.has(d.data()?.slug));
console.log(`Found ${snap.docs.length} product docs in Firestore, ${stale.length} to delete.`);
for (const d of stale) {
  console.log('Deleting:', d.id);
  await deleteDoc(doc(db, 'products', d.id));
}
console.log(`Cleanup done. Deleted ${stale.length} old product(s). ${snap.docs.length - stale.length} remain.`);
