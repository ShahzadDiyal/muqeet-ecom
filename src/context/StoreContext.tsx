'use client';
import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { auth, isFirebaseConfigured } from '@/lib/firebase';
import {
  getProducts, getCategories, getBanners, getSettings, getOrders,
  saveProduct as saveProductDb, deleteProduct as deleteProductDb,
  saveCategory as saveCategoryDb, saveBanners as saveBannersDb,
  saveSettings as saveSettingsDb, createOrder as createOrderDb,
  updateOrderStatus as updateOrderStatusDb,
  ensureUserDoc, getUserDoc,
  type Banner, type CategoryDoc, type SettingsDoc, type UserRole,
} from '@/lib/firestore';
import { PRODUCTS, CATEGORIES, NAV, type Product } from '@/data/products';

export type CartItem = { product: Product; size: string; colour: string; qty: number };
export type Order = {
  id: string; firestoreId?: string; number: string; date: string; customer: string;
  phone: string; city: string; items: CartItem[]; total: number; payment: string;
  status: string; address: string;
};
export type Settings = SettingsDoc;
export type { Banner, CategoryDoc };

const DEFAULT_SETTINGS: Settings = { storeName: 'MuqeetEcom', phone: '042 111 000 111', whatsapp: '0300 1234567', email: 'hello@muqeetecom.pk', deliveryFee: 250, freeAbove: 5000 };
const DEFAULT_BANNERS: Banner[] = [
  { title: 'Winter Collection 2026', subtitle: 'Warm fabrics, timeless cuts — up to 30% off', image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=1600&auto=format&fit=crop' },
  { title: 'New In — Kurtas & Co-Ords', subtitle: 'Fresh arrivals for men, women & kids', image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=1600&auto=format&fit=crop' },
];
// FALLBACK DATA: hardcoded products/categories in src/data/products.ts are used
// ONLY when Firestore is empty or unreachable (e.g. before seeding / rules deny).
// Once seeded, Firestore is the source of truth.

type Ctx = {
  products: Product[]; setProducts: (p: Product[]) => void;
  saveProduct: (p: Product) => Promise<void>; deleteProduct: (slug: string) => Promise<void>;
  categories: CategoryDoc[]; saveCategory: (c: CategoryDoc) => Promise<void>;
  cart: CartItem[]; addToCart: (p: Product, size: string, colour: string, qty?: number) => void;
  updateQty: (slug: string, size: string, delta: number) => void; removeFromCart: (slug: string, size: string) => void; clearCart: () => void;
  cartCount: number; cartTotal: number;
  wishlist: string[]; toggleWishlist: (slug: string) => void;
  orders: Order[]; placeOrder: (o: Omit<Order, 'id' | 'number' | 'date' | 'status'>) => Order; updateOrderStatus: (id: string, s: string) => void;
  settings: Settings; setSettings: (s: Settings) => void;
  cartOpen: boolean; setCartOpen: (b: boolean) => void;
  admin: boolean; loginAdmin: (e: string, p: string) => Promise<boolean>; logoutAdmin: () => void;
  // Roles: 'guest' (not signed in) | 'customer' (default) | 'admin'.
  currentUser: { uid: string; email: string; name: string } | null;
  userRole: UserRole | null; authLoading: boolean;
  signUp: (name: string, e: string, p: string) => Promise<string | null>;
  signIn: (e: string, p: string) => Promise<string | null>;
  signOutUser: () => Promise<void>;
  banners: Banner[]; setBanners: (b: Banner[]) => void;
  dataLoading: boolean; firebaseOn: boolean; refreshFromFirestore: () => Promise<void>;
};
const StoreCtx = createContext<Ctx | null>(null);
function load<T>(k: string, fallback: T): T { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fallback; } catch { return fallback; } }

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [products, setProductsState] = useState<Product[]>(PRODUCTS);
  const [categories, setCategoriesState] = useState<CategoryDoc[]>(CATEGORIES);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [settings, setSettingsState] = useState<Settings>(DEFAULT_SETTINGS);
  const [cartOpen, setCartOpen] = useState(false);
  const [admin, setAdmin] = useState(false);
  const [currentUser, setCurrentUser] = useState<{ uid: string; email: string; name: string } | null>(null);
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [banners, setBannersState] = useState<Banner[]>(DEFAULT_BANNERS);
  const [ready, setReady] = useState(false);
  const [dataLoading, setDataLoading] = useState(true);

  // Live load from Firestore (falls back to hardcoded data on empty/error).
  const refreshFromFirestore = useCallback(async () => {
    if (!isFirebaseConfigured) { setDataLoading(false); return; }
    setDataLoading(true);
    const [liveProducts, liveCats, liveBanners, liveSettings, liveOrders] = await Promise.all([
      getProducts(), getCategories(), getBanners(), getSettings(), getOrders(),
    ]);
    if (liveProducts) { setProductsState(liveProducts); try { localStorage.setItem('js_products', JSON.stringify(liveProducts)); } catch {} }
    if (liveCats) setCategoriesState(liveCats);
    if (liveBanners) { setBannersState(liveBanners); try { localStorage.setItem('js_banners', JSON.stringify(liveBanners)); } catch {} }
    if (liveSettings) { setSettingsState(liveSettings); try { localStorage.setItem('js_settings', JSON.stringify(liveSettings)); } catch {} }
    if (liveOrders) {
      setOrders(liveOrders.map((o) => ({
        id: o.firestoreId || o.number, firestoreId: o.firestoreId, number: o.number, date: o.date,
        customer: o.customer, phone: o.phone, city: o.city, address: o.address,
        items: o.items.map((it) => ({ product: liveProducts?.find((p) => p.slug === it.slug) || PRODUCTS.find((p) => p.slug === it.slug)!, size: it.size, colour: it.colour, qty: it.qty })),
        total: o.total, payment: o.payment, status: o.status,
      })).filter((o) => o.items.every((i) => i.product)));
    }
    setDataLoading(false);
  }, []);

  useEffect(() => {
    setProductsState(load('js_products', PRODUCTS)); setCart(load('js_cart', [])); setWishlist(load('js_wishlist', []));
    setOrders(load('js_orders', [])); setSettingsState(load('js_settings', DEFAULT_SETTINGS));
    setBannersState(load('js_banners', DEFAULT_BANNERS)); setAdmin(localStorage.getItem('js_admin') === '1'); setReady(true);
    void refreshFromFirestore();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Firebase Auth state listener: loads the signed-in user's role from users/{uid}.
  // On first sign-in a users doc is created with role 'customer' (never 'admin').
  useEffect(() => {
    if (!isFirebaseConfigured || !auth) { setAuthLoading(false); return; }
    const unsub = onAuthStateChanged(auth, async (u: FirebaseUser | null) => {
      if (!u) { setCurrentUser(null); setUserRole(null); setAdmin(false); localStorage.removeItem('js_admin'); setAuthLoading(false); return; }
      try {
        const docUser = await ensureUserDoc(u.uid, u.email || '', u.displayName || undefined);
        const role: UserRole = docUser?.role || 'customer';
        setCurrentUser({ uid: u.uid, email: u.email || '', name: docUser?.name || u.displayName || (u.email || '').split('@')[0] });
        setUserRole(role);
        if (role === 'admin') { setAdmin(true); localStorage.setItem('js_admin', '1'); }
        else { setAdmin(false); localStorage.removeItem('js_admin'); }
      } catch { setCurrentUser({ uid: u.uid, email: u.email || '', name: (u.email || '').split('@')[0] }); setUserRole('customer'); }
      setAuthLoading(false);
    });
    return unsub;
  }, []);
  useEffect(() => { if (ready) localStorage.setItem('js_cart', JSON.stringify(cart)); }, [cart, ready]);
  useEffect(() => { if (ready) localStorage.setItem('js_wishlist', JSON.stringify(wishlist)); }, [wishlist, ready]);
  useEffect(() => { if (ready) localStorage.setItem('js_orders', JSON.stringify(orders)); }, [orders, ready]);

  const setProducts = (p: Product[]) => { setProductsState(p); localStorage.setItem('js_products', JSON.stringify(p)); };
  const saveProduct = async (p: Product) => {
    setProductsState((prev) => { const next = prev.some((x) => x.slug === p.slug) ? prev.map((x) => (x.slug === p.slug ? p : x)) : [...prev, p]; try { localStorage.setItem('js_products', JSON.stringify(next)); } catch {} return next; });
    if (isFirebaseConfigured) await saveProductDb(p); // throws if rules deny — caller shows the error
  };
  const deleteProduct = async (slug: string) => {
    setProductsState((prev) => { const next = prev.filter((x) => x.slug !== slug); try { localStorage.setItem('js_products', JSON.stringify(next)); } catch {} return next; });
    if (isFirebaseConfigured) await deleteProductDb(slug);
  };
  const saveCategory = async (c: CategoryDoc) => {
    setCategoriesState((prev) => (prev.some((x) => x.slug === c.slug) ? prev.map((x) => (x.slug === c.slug ? c : x)) : [...prev, c]));
    if (isFirebaseConfigured) await saveCategoryDb(c);
  };
  const setSettings = (s: Settings) => {
    setSettingsState(s); localStorage.setItem('js_settings', JSON.stringify(s));
    if (isFirebaseConfigured) void saveSettingsDb(s).catch((e) => console.warn('[firestore] saveSettings failed:', e));
  };
  const setBanners = (b: Banner[]) => {
    setBannersState(b); localStorage.setItem('js_banners', JSON.stringify(b));
    if (isFirebaseConfigured) void saveBannersDb(b).catch((e) => console.warn('[firestore] saveBanners failed:', e));
  };
  const addToCart = (p: Product, size: string, colour: string, qty = 1) => {
    setCart((prev) => { const i = prev.findIndex((x) => x.product.slug === p.slug && x.size === size && x.colour === colour);
      if (i >= 0) { const c = [...prev]; c[i] = { ...c[i], qty: c[i].qty + qty }; return c; } return [...prev, { product: p, size, colour, qty }]; });
    setCartOpen(true);
  };
  const updateQty = (slug: string, size: string, delta: number) => setCart((prev) => prev.map((x) => (x.product.slug === slug && x.size === size) ? { ...x, qty: Math.max(1, x.qty + delta) } : x));
  const removeFromCart = (slug: string, size: string) => setCart((prev) => prev.filter((x) => !(x.product.slug === slug && x.size === size)));
  const clearCart = () => setCart([]);
  const toggleWishlist = (slug: string) => setWishlist((prev) => prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]);

  const placeOrder = (o: Omit<Order, 'id' | 'number' | 'date' | 'status'>) => {
    const order: Order = { ...o, id: 'ord_' + Date.now(), number: 'JS-' + String(1000 + orders.length + 1), date: new Date().toISOString(), status: 'Pending' };
    setOrders((prev) => [order, ...prev]); clearCart();
    // Real Firestore order (fire-and-forget; localStorage keeps the order regardless).
    if (isFirebaseConfigured) {
      void createOrderDb({
        number: order.number, date: order.date, customer: order.customer, phone: order.phone,
        city: order.city, address: order.address,
        items: order.items.map((it) => ({ slug: it.product.slug, name: it.product.name, size: it.size, colour: it.colour, qty: it.qty, price: it.product.price })),
        total: order.total, payment: order.payment, status: 'Pending',
      }).then((fid) => { if (fid) setOrders((prev) => prev.map((x) => (x.id === order.id ? { ...x, firestoreId: fid } : x))); });
    }
    return order;
  };
  const updateOrderStatus = (id: string, s: string) => {
    const target = orders.find((o) => o.id === id);
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status: s } : o)));
    if (isFirebaseConfigured && target?.firestoreId) void updateOrderStatusDb(target.firestoreId, s).catch((e) => console.warn('[firestore] updateOrderStatus failed:', e));
  };

  // Customer auth: sign-up creates a Firebase Auth user + users doc (role 'customer').
  // Returns an error message string on failure, or null on success.
  const signUp = async (name: string, e: string, p: string): Promise<string | null> => {
    if (!isFirebaseConfigured || !auth) return 'Firebase Auth is not configured yet. Add your Firebase keys to .env.local.';
    try {
      const cred = await createUserWithEmailAndPassword(auth, e, p);
      await ensureUserDoc(cred.user.uid, e, name);
      return null;
    } catch (err) { return err instanceof Error ? err.message : 'Sign-up failed.'; }
  };
  const signIn = async (e: string, p: string): Promise<string | null> => {
    if (!isFirebaseConfigured || !auth) return 'Firebase Auth is not configured yet. Add your Firebase keys to .env.local.';
    try { await signInWithEmailAndPassword(auth, e, p); return null; }
    catch (err) { return err instanceof Error ? err.message : 'Sign-in failed.'; }
  };
  const signOutUser = async () => {
    setCurrentUser(null); setUserRole(null); setAdmin(false); localStorage.removeItem('js_admin');
    if (auth) { try { await signOut(auth); } catch {} }
  };
  // Admin login: Firebase Auth sign-in, then role check — only role 'admin' passes.
  // A signed-in 'customer' is NOT an admin and is refused here (they stay signed in
  // as a customer and can use /account). Demo fallback below works ONLY when
  // Firebase Auth is not configured at all, and is clearly marked demo in code.
  const loginAdmin = async (e: string, p: string) => {
    if (isFirebaseConfigured && auth) {
      try {
        const cred = await signInWithEmailAndPassword(auth, e, p);
        const docUser = await getUserDoc(cred.user.uid);
        if (docUser?.role === 'admin') { setAdmin(true); localStorage.setItem('js_admin', '1'); return true; }
        console.warn('[admin] signed-in user is not an admin (role: ' + (docUser?.role || 'customer') + ')');
        return false;
      } catch (err) { console.warn('[firebase auth] admin sign-in failed:', err); return false; }
    }
    // DEMO FALLBACK ONLY — Firebase not configured. Never used in production.
    if (e === 'admin@store.com' && p === 'admin123') { setAdmin(true); localStorage.setItem('js_admin', '1'); return true; }
    return false;
  };
  const logoutAdmin = () => { void signOutUser(); };

  const cartCount = useMemo(() => cart.reduce((a, x) => a + x.qty, 0), [cart]);
  const cartTotal = useMemo(() => cart.reduce((a, x) => a + x.product.price * x.qty, 0), [cart]);
  return <StoreCtx.Provider value={{ products, setProducts, saveProduct, deleteProduct, categories, saveCategory, cart, addToCart, updateQty, removeFromCart, clearCart, cartCount, cartTotal, wishlist, toggleWishlist, orders, placeOrder, updateOrderStatus, settings, setSettings, cartOpen, setCartOpen, admin, loginAdmin, logoutAdmin, currentUser, userRole, authLoading, signUp, signIn, signOutUser, banners, setBanners, dataLoading, firebaseOn: isFirebaseConfigured, refreshFromFirestore }}>{children}</StoreCtx.Provider>;
}
export function useStore() { const c = useContext(StoreCtx); if (!c) throw new Error('useStore outside provider'); return c; }
export { NAV };
