// Firestore helpers for MuqeetEcom.
// Collections: products, categories, banners, orders, customers, settings, pages.
// Every read returns `null` on empty / unreachable Firestore so callers can
// fall back to the hardcoded data in src/data/products.ts (clearly marked there).
import {
  collection, doc, getDoc, getDocs, setDoc, addDoc, deleteDoc, updateDoc,
  query, where, orderBy, limit, type DocumentData, type Firestore,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import { cachedFetch, invalidate } from './cache';
import type { Product, Colour, SizeOption } from '@/data/products';
import { toSizeOptions } from '@/data/products';

export type Banner = { title: string; subtitle: string; image: string };
export type CategoryDoc = { slug: string; name: string; image: string; desc: string };
export type StoreDoc = { city: string; name: string; address: string; phone: string };
export type SettingsDoc = {
  storeName: string; phone: string; whatsapp: string; email: string;
  deliveryFee: number; freeAbove: number;
  instagram?: string; facebook?: string; tiktok?: string; youtube?: string;
};
export type Review = {
  id?: string; productSlug: string; name: string; rating: number;
  comment: string; createdAt: string;
};
export type OrderDoc = {
  id?: string; firestoreId?: string; number: string; date: string; customer: string;
  phone: string; email?: string; city: string; address: string; notes?: string;
  items: { slug: string; name: string; size: string; colour: string; qty: number; price: number }[];
  total: number; payment: string; status: string;
};

const DEFAULT_COLOUR: Colour = { name: 'Black', hex: '#111111' };

export function normalizeProduct(id: string, d: DocumentData): Product {
  return {
    id: String(d.id || id),
    slug: String(d.slug || id),
    name: String(d.name || 'Unnamed Product'),
    category: String(d.category || 'men'),
    subCategory: String(d.subCategory || 'Kurtas'),
    price: Number(d.price || 0),
    compareAt: d.compareAt ? Number(d.compareAt) : undefined,
    badge: d.badge ? String(d.badge) : undefined,
    rating: Number(d.rating || 0),
    reviews: Number(d.reviews || 0),
    colours: Array.isArray(d.colours) && d.colours.length
      ? d.colours.map((c: { name?: string; hex?: string }) => ({ name: String(c?.name || 'Black'), hex: String(c?.hex || '#111111') }))
      : [DEFAULT_COLOUR],
    sizes: toSizeOptions(
      Array.isArray(d.sizes) ? (d.sizes as (string | SizeOption)[]) : [],
      Number(d.price || 0), Number(d.stock ?? 0),
    ),
    fabric: String(d.fabric || ''),
    length: String(d.length || ''),
    width: String(d.width || ''),
    season: String(d.season || ''),
    shippingInfo: String(d.shippingInfo || ''),
    returnInfo: String(d.returnInfo || ''),
    description: String(d.description || ''),
    features: Array.isArray(d.features) ? d.features.map(String) : [],
    images: Array.isArray(d.images) && d.images.length ? d.images.map(String) : [],
    stock: Number(d.stock ?? 0),
    section: String(d.section || 'new'),
  };
}

function guard(): Firestore | null {
  if (!isFirebaseConfigured || !db) return null;
  return db;
}

// ---- Products ----
export async function getProducts(force = false): Promise<Product[] | null> {
  const d = guard(); if (!d) return null;
  return cachedFetch('products', async () => {
    try {
      const snap = await getDocs(query(collection(d, 'products'), limit(200)));
      if (snap.empty) return null;
      return snap.docs.map((s) => normalizeProduct(s.id, s.data()));
    } catch (e) { console.warn('[firestore] getProducts failed, using fallback:', e); return null; }
  }, force);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const d = guard(); if (!d) return null;
  try {
    const snap = await getDoc(doc(d, 'products', slug));
    if (snap.exists()) return normalizeProduct(snap.id, snap.data());
    const q = await getDocs(query(collection(d, 'products'), where('slug', '==', slug), limit(1)));
    return q.empty ? null : normalizeProduct(q.docs[0].id, q.docs[0].data());
  } catch (e) { console.warn('[firestore] getProductBySlug failed:', e); return null; }
}

export async function saveProduct(p: Product): Promise<void> {
  const d = guard(); if (!d) throw new Error('Firebase is not configured (.env.local missing).');
  await setDoc(doc(d, 'products', p.slug), { ...p, id: p.id || p.slug, updatedAt: new Date().toISOString() }, { merge: true });
  invalidate('products');
}

export async function deleteProduct(slug: string): Promise<void> {
  const d = guard(); if (!d) throw new Error('Firebase is not configured (.env.local missing).');
  await deleteDoc(doc(d, 'products', slug));
  invalidate('products');
}

// ---- Categories ----
export async function getCategories(force = false): Promise<CategoryDoc[] | null> {
  const d = guard(); if (!d) return null;
  return cachedFetch('categories', async () => {
    try {
      const snap = await getDocs(collection(d, 'categories'));
      if (snap.empty) return null;
      return snap.docs.map((s) => ({ slug: s.id, ...(s.data() as Omit<CategoryDoc, 'slug'>) }));
    } catch (e) { console.warn('[firestore] getCategories failed:', e); return null; }
  }, force);
}

export async function saveCategory(c: CategoryDoc): Promise<void> {
  const d = guard(); if (!d) throw new Error('Firebase is not configured (.env.local missing).');
  await setDoc(doc(d, 'categories', c.slug), { name: c.name, image: c.image, desc: c.desc });
  invalidate('categories');
}

// ---- Banners ----
export async function getBanners(force = false): Promise<Banner[] | null> {
  const d = guard(); if (!d) return null;
  return cachedFetch('banners', async () => {
    try {
      const snap = await getDocs(query(collection(d, 'banners'), orderBy('order'), limit(10)));
      if (snap.empty) return null;
      return snap.docs.map((s) => s.data() as Banner);
    } catch (e) { console.warn('[firestore] getBanners failed:', e); return null; }
  }, force);
}

export async function saveBanners(banners: Banner[]): Promise<void> {
  const d = guard(); if (!d) throw new Error('Firebase is not configured (.env.local missing).');
  for (let i = 0; i < banners.length; i++) {
    await setDoc(doc(d, 'banners', `hero-${i + 1}`), { ...banners[i], order: i + 1 });
  }
  invalidate('banners');
}

// ---- Settings (settings/general) ----
export async function getSettings(force = false): Promise<SettingsDoc | null> {
  const d = guard(); if (!d) return null;
  return cachedFetch('settings', async () => {
    try {
      const snap = await getDoc(doc(d, 'settings', 'general'));
      if (!snap.exists()) return null;
      const s = snap.data() as SettingsDoc;
      return { ...s, instagram: s.instagram || '', facebook: s.facebook || '', tiktok: s.tiktok || '', youtube: s.youtube || '' };
    } catch (e) { console.warn('[firestore] getSettings failed:', e); return null; }
  }, force);
}

export async function saveSettings(s: SettingsDoc): Promise<void> {
  const d = guard(); if (!d) throw new Error('Firebase is not configured (.env.local missing).');
  await setDoc(doc(d, 'settings', 'general'), { ...s, updatedAt: new Date().toISOString() }, { merge: true });
  invalidate('settings');
}

// ---- Orders ----
export async function createOrder(o: Omit<OrderDoc, 'id' | 'firestoreId'>): Promise<string | null> {
  const d = guard(); if (!d) return null;
  try {
    const ref = await addDoc(collection(d, 'orders'), { ...o, createdAt: new Date().toISOString() });
    invalidate('orders');
    return ref.id;
  } catch (e) { console.warn('[firestore] createOrder failed (order kept in localStorage only):', e); return null; }
}

export async function getOrders(force = false): Promise<OrderDoc[] | null> {
  const d = guard(); if (!d) return null;
  return cachedFetch('orders', async () => {
    try {
      const snap = await getDocs(query(collection(d, 'orders'), orderBy('createdAt', 'desc'), limit(200)));
      if (snap.empty) return null;
      return snap.docs.map((s) => ({ firestoreId: s.id, ...(s.data() as Omit<OrderDoc, 'firestoreId'>) }));
    } catch (e) { console.warn('[firestore] getOrders failed:', e); return null; }
  }, force);
}

export async function updateOrderStatus(firestoreId: string, status: string): Promise<void> {
  const d = guard(); if (!d) throw new Error('Firebase is not configured (.env.local missing).');
  await updateDoc(doc(d, 'orders', firestoreId), { status, updatedAt: new Date().toISOString() });
  invalidate('orders');
}

// ---- Pages (info pages: about, shipping, returns, faqs, contact, store-locator) ----
export async function getPage(slug: string): Promise<{ title: string; body: string } | null> {
  const d = guard(); if (!d) return null;
  return cachedFetch(`pages:${slug}`, async () => {
    try {
      const snap = await getDoc(doc(d, 'pages', slug));
      return snap.exists() ? (snap.data() as { title: string; body: string }) : null;
    } catch (e) { console.warn('[firestore] getPage failed:', e); return null; }
  });
}

// ---- Stores (live DB only) ----
export async function getStores(force = false): Promise<StoreDoc[] | null> {
  const d = guard(); if (!d) return null;
  return cachedFetch('stores', async () => {
    try {
      const snap = await getDocs(collection(d, 'stores'));
      if (snap.empty) return null;
      return snap.docs.map((s) => s.data() as StoreDoc);
    } catch (e) { console.warn('[firestore] getStores failed:', e); return null; }
  }, force);
}

// ---- Reviews (real, per product) ----
// The product's rating/reviews fields are DERIVED from these docs only.
// No fake ratings: a product with no reviews has rating 0 and reviews 0.
export async function getReviews(productSlug: string, force = false): Promise<Review[]> {
  const d = guard(); if (!d) return [];
  const list = await cachedFetch(`reviews:${productSlug}`, async () => {
    try {
      const snap = await getDocs(query(collection(d, 'reviews'), where('productSlug', '==', productSlug), orderBy('createdAt', 'desc'), limit(50)));
      return snap.docs.map((s) => ({ id: s.id, ...(s.data() as Omit<Review, 'id'>) }));
    } catch (e) { console.warn('[firestore] getReviews failed:', e); return []; }
  }, force);
  return list || [];
}

export async function addReview(r: Omit<Review, 'id' | 'createdAt'>): Promise<void> {
  const d = guard(); if (!d) throw new Error('Firebase is not configured (.env.local missing).');
  const rating = Math.min(5, Math.max(1, Math.round(r.rating || 5)));
  const review: Omit<Review, 'id'> = { ...r, rating, name: r.name.trim() || 'Customer', comment: r.comment.trim(), createdAt: new Date().toISOString() };
  await addDoc(collection(d, 'reviews'), review);
  // Recompute the product's average rating + count from ALL its reviews.
  const snap = await getDocs(query(collection(d, 'reviews'), where('productSlug', '==', r.productSlug)));
  const ratings = snap.docs.map((s) => Number((s.data() as Review).rating || 0)).filter((n) => n > 0);
  const avg = ratings.length ? Math.round((ratings.reduce((a, b) => a + b, 0) / ratings.length) * 10) / 10 : 0;
  await updateDoc(doc(d, 'products', r.productSlug), { rating: avg, reviews: ratings.length, updatedAt: new Date().toISOString() });
  invalidate(`reviews:${r.productSlug}`);
  invalidate('products');
}

// ---- Newsletter ----
export async function subscribeNewsletter(email: string): Promise<void> {
  const d = guard(); if (!d) throw new Error('Firebase is not configured (.env.local missing).');
  const clean = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) throw new Error('Please enter a valid email address.');
  await addDoc(collection(d, 'newsletter'), { email: clean, createdAt: new Date().toISOString() });
}

// ---- Stock ----
export async function decrementStock(slug: string, qty: number, sizeLabel?: string): Promise<void> {
  const d = guard(); if (!d) return;
  try {
    const ref = doc(d, 'products', slug);
    const snap = await getDoc(ref);
    if (!snap.exists()) return;
    const data = snap.data();
    const updates: Record<string, unknown> = { stock: Math.max(0, Number(data.stock ?? 0) - qty), updatedAt: new Date().toISOString() };
    if (sizeLabel && Array.isArray(data.sizes)) {
      updates.sizes = data.sizes.map((s: string | SizeOption) => {
        const label = typeof s === 'string' ? s : s.label;
        if (label !== sizeLabel || typeof s === 'string') return s;
        return { ...s, stock: Math.max(0, Number(s.stock ?? data.stock ?? 0) - qty) };
      });
    }
    await updateDoc(ref, updates);
    invalidate('products');
  } catch (e) { console.warn('[firestore] decrementStock failed:', e); }
}

// ---- Users & roles ----
// Roles: 'admin' | 'customer'. Default role is 'customer'.
// Admin is NEVER self-assigned from the client: ensureUserDoc only creates a
// doc with role 'customer' when none exists, and never overwrites an existing role.
// An admin is made only manually in Firestore Console (users/{uid}.role = 'admin')
// or from the Admin → Users page (which itself requires an admin).
export type UserRole = 'admin' | 'customer';
export type UserDoc = { uid: string; name: string; email: string; role: UserRole; createdAt: string };

export async function getUserDoc(uid: string): Promise<UserDoc | null> {
  const d = guard(); if (!d) return null;
  try {
    const snap = await getDoc(doc(d, 'users', uid));
    return snap.exists() ? (snap.data() as UserDoc) : null;
  } catch (e) { console.warn('[firestore] getUserDoc failed:', e); return null; }
}

export async function ensureUserDoc(uid: string, email: string, name?: string): Promise<UserDoc | null> {
  const d = guard(); if (!d) return null;
  try {
    const existing = await getUserDoc(uid);
    if (existing) return existing;
    const user: UserDoc = { uid, name: name || email.split('@')[0], email, role: 'customer', createdAt: new Date().toISOString() };
    await setDoc(doc(d, 'users', uid), user);
    return user;
  } catch (e) { console.warn('[firestore] ensureUserDoc failed:', e); return null; }
}

export async function getAllUsers(): Promise<UserDoc[] | null> {
  const d = guard(); if (!d) return null;
  try {
    const snap = await getDocs(query(collection(d, 'users'), orderBy('createdAt', 'desc'), limit(200)));
    return snap.docs.map((s) => s.data() as UserDoc);
  } catch (e) { console.warn('[firestore] getAllUsers failed:', e); return null; }
}

// Admin-only: change a user's role. Callers must check the caller is an admin;
// Firestore Rules enforce it server-side too.
export async function setUserRole(uid: string, role: UserRole): Promise<void> {
  const d = guard(); if (!d) throw new Error('Firebase is not configured (.env.local missing).');
  await updateDoc(doc(d, 'users', uid), { role, updatedAt: new Date().toISOString() });
}

// ---- Customers (derived from orders; also readable if a customers collection exists) ----
export async function getCustomers(): Promise<{ name: string; phone: string; city: string; orders: number; spent: number }[] | null> {
  const d = guard(); if (!d) return null;
  try {
    const snap = await getDocs(collection(d, 'customers'));
    if (snap.empty) return null;
    return snap.docs.map((s) => s.data() as { name: string; phone: string; city: string; orders: number; spent: number });
  } catch (e) { console.warn('[firestore] getCustomers failed:', e); return null; }
}
