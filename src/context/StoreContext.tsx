'use client';
import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { auth, isFirebaseConfigured } from '@/lib/firebase';
import {
  getProducts, getCategories, getBanners, getSettings, getOrders, getStores,
  saveProduct as saveProductDb, deleteProduct as deleteProductDb,
  saveCategory as saveCategoryDb, saveBanners as saveBannersDb,
  saveSettings as saveSettingsDb, createOrder as createOrderDb,
  updateOrderStatus as updateOrderStatusDb,
  ensureUserDoc, getUserDoc, decrementStock,
  type Banner, type CategoryDoc, type SettingsDoc, type StoreDoc, type UserRole,
} from '@/lib/firestore';
import { NAV, type Product } from '@/data/products';

export type CartItem = { product: Product; size: string; colour: string; qty: number };
export type Order = {
  id: string; firestoreId?: string; number: string; date: string; customer: string;
  phone: string; city: string; items: CartItem[]; total: number; payment: string;
  status: string; address: string;
};
export type Settings = SettingsDoc;
export type { Banner, CategoryDoc };

const DEFAULT_SETTINGS: Settings = { storeName: 'MuqeetEcom', phone: '042 111 000 111', whatsapp: '0300 1234567', email: 'hello@muqeetecom.pk', deliveryFee: 250, freeAbove: 5000, instagram: '', facebook: '', tiktok: '', youtube: '' };
// LIVE DB ONLY: shop content (products, categories, banners, settings,
// stores, pages) comes ONLY from Firestore. src/data/products.ts is the
// SEED SOURCE ONLY (scripts/seed-firestore.mjs reads it) — it is never
// rendered at runtime. If Firestore is empty, the shop shows empty /
// loading, never fake hardcoded products.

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
  stores: StoreDoc[];
  dataLoading: boolean; firebaseOn: boolean; refreshFromFirestore: (force?: boolean) => Promise<void>;
};
const StoreCtx = createContext<Ctx | null>(null);
function load<T>(k: string, fallback: T): T { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fallback; } catch { return fallback; } }

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [products, setProductsState] = useState<Product[]>([]);
  const [categories, setCategoriesState] = useState<CategoryDoc[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [settings, setSettingsState] = useState<Settings>(DEFAULT_SETTINGS);
  const [cartOpen, setCartOpen] = useState(false);
  const [admin, setAdmin] = useState(false);
  const [currentUser, setCurrentUser] = useState<{ uid: string; email: string; name: string } | null>(null);
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [banners, setBannersState] = useState<Banner[]>([]);
  const [stores, setStoresState] = useState<StoreDoc[]>([]);
  const [ready, setReady] = useState(false);
  const [dataLoading, setDataLoading] = useState(true);

  // Live load from Firestore ONLY. Empty DB => empty shop, never hardcoded data.
  const refreshFromFirestore = useCallback(async (force = false) => {
    if (!isFirebaseConfigured) { setDataLoading(false); return; }
    setDataLoading(true);
    const [liveProducts, liveCats, liveBanners, liveSettings, liveOrders, liveStores] = await Promise.all([
      getProducts(force), getCategories(force), getBanners(force), getSettings(force), getOrders(force), getStores(force),
    ]);
    setProductsState(liveProducts || []);
    setCategoriesState(liveCats || []);
    setBannersState(liveBanners || []);
    if (liveSettings) setSettingsState(liveSettings);
    setStoresState(liveStores || []);
    if (liveOrders) {
      setOrders(liveOrders.map((o) => ({
        id: o.firestoreId || o.number, firestoreId: o.firestoreId, number: o.number, date: o.date,
        customer: o.customer, phone: o.phone, city: o.city, address: o.address,
        items: o.items.map((it) => ({ product: (liveProducts || []).find((p) => p.slug === it.slug)!, size: it.size, colour: it.colour, qty: it.qty })),
        total: o.total, payment: o.payment, status: o.status,
      })).filter((o) => o.items.every((i) => i.product)));
    }
    setDataLoading(false);
  }, []);

  useEffect(() => {
    setCart(load('js_cart', [])); setWishlist(load('js_wishlist', []));
    setOrders(load('js_orders', [])); setAdmin(localStorage.getItem('js_admin') === '1'); setReady(true);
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

  const setProducts = (p: Product[]) => { setProductsState(p); };
  const saveProduct = async (p: Product) => {
    setProductsState((prev) => (prev.some((x) => x.slug === p.slug) ? prev.map((x) => (x.slug === p.slug ? p : x)) : [...prev, p]));
    if (isFirebaseConfigured) await saveProductDb(p); // throws if rules deny — caller shows the error
  };
  const deleteProduct = async (slug: string) => {
    setProductsState((prev) => prev.filter((x) => x.slug !== slug));
    if (isFirebaseConfigured) await deleteProductDb(slug);
  };
  const saveCategory = async (c: CategoryDoc) => {
    setCategoriesState((prev) => (prev.some((x) => x.slug === c.slug) ? prev.map((x) => (x.slug === c.slug ? c : x)) : [...prev, c]));
    if (isFirebaseConfigured) await saveCategoryDb(c);
  };
  const setSettings = (s: Settings) => {
    setSettingsState(s);
    if (isFirebaseConfigured) void saveSettingsDb(s).catch((e) => console.warn('[firestore] saveSettings failed:', e));
  };
  const setBanners = (b: Banner[]) => {
    setBannersState(b);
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
    // Live stock: decrement the ordered size's stock in Firestore + locally.
    if (isFirebaseConfigured) {
      for (const it of o.items) void decrementStock(it.product.slug, it.qty, it.size);
      setProductsState((prev) => prev.map((p) => {
        const qty = o.items.filter((it) => it.product.slug === p.slug).reduce((a, it) => a + it.qty, 0);
        if (!qty) return p;
        return { ...p, stock: Math.max(0, p.stock - qty) };
      }));
    }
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
  return <StoreCtx.Provider value={{ products, setProducts, saveProduct, deleteProduct, categories, saveCategory, cart, addToCart, updateQty, removeFromCart, clearCart, cartCount, cartTotal, wishlist, toggleWishlist, orders, placeOrder, updateOrderStatus, settings, setSettings, cartOpen, setCartOpen, admin, loginAdmin, logoutAdmin, currentUser, userRole, authLoading, signUp, signIn, signOutUser, banners, setBanners, stores, dataLoading, firebaseOn: isFirebaseConfigured, refreshFromFirestore }}>{children}</StoreCtx.Provider>;
}
export function useStore() { const c = useContext(StoreCtx); if (!c) throw new Error('useStore outside provider'); return c; }
export { NAV };
