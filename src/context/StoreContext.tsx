
'use client';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { PRODUCTS, Product } from '@/data/products';
export type CartItem = { product: Product; size: string; colour: string; qty: number };
export type Order = { id: string; number: string; date: string; customer: string; phone: string; city: string; items: CartItem[]; total: number; payment: string; status: string; address: string };
export type Settings = { storeName: string; phone: string; whatsapp: string; email: string; deliveryFee: number; freeAbove: number };
const DEFAULT_SETTINGS: Settings = { storeName: 'MuqeetEcom', phone: '042 111 000 111', whatsapp: '0300 1234567', email: 'hello@muqeetecom.pk', deliveryFee: 250, freeAbove: 5000 };
type Ctx = {
  products: Product[]; setProducts: (p: Product[]) => void;
  cart: CartItem[]; addToCart: (p: Product, size: string, colour: string, qty?: number) => void;
  updateQty: (slug: string, size: string, delta: number) => void; removeFromCart: (slug: string, size: string) => void; clearCart: () => void;
  cartCount: number; cartTotal: number;
  wishlist: string[]; toggleWishlist: (slug: string) => void;
  orders: Order[]; placeOrder: (o: Omit<Order,'id'|'number'|'date'|'status'>) => Order; updateOrderStatus: (id: string, s: string) => void;
  settings: Settings; setSettings: (s: Settings) => void;
  cartOpen: boolean; setCartOpen: (b: boolean) => void;
  admin: boolean; loginAdmin: (e: string, p: string) => boolean; logoutAdmin: () => void;
  banners: {title:string;subtitle:string;image:string}[]; setBanners: (b:{title:string;subtitle:string;image:string}[])=>void;
};
const StoreCtx = createContext<Ctx | null>(null);
function load<T>(k: string, fallback: T): T { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fallback; } catch { return fallback; } }
export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [products, setProductsState] = useState<Product[]>(PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [settings, setSettingsState] = useState<Settings>(DEFAULT_SETTINGS);
  const [cartOpen, setCartOpen] = useState(false);
  const [admin, setAdmin] = useState(false);
  const [banners, setBannersState] = useState([{title:'Winter Collection 2026',subtitle:'Warm fabrics, timeless cuts — up to 30% off',image:'https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=1600&auto=format&fit=crop'},{title:'New In — Kurtas & Co-Ords',subtitle:'Fresh arrivals for men, women & kids',image:'https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=1600&auto=format&fit=crop'}]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setProductsState(load('js_products', PRODUCTS)); setCart(load('js_cart', [])); setWishlist(load('js_wishlist', []));
    setOrders(load('js_orders', [])); setSettingsState(load('js_settings', DEFAULT_SETTINGS));
    setBannersState(load('js_banners', banners)); setAdmin(localStorage.getItem('js_admin') === '1'); setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { if (ready) localStorage.setItem('js_cart', JSON.stringify(cart)); }, [cart, ready]);
  useEffect(() => { if (ready) localStorage.setItem('js_wishlist', JSON.stringify(wishlist)); }, [wishlist, ready]);
  useEffect(() => { if (ready) localStorage.setItem('js_orders', JSON.stringify(orders)); }, [orders, ready]);
  const setProducts = (p: Product[]) => { setProductsState(p); localStorage.setItem('js_products', JSON.stringify(p)); };
  const setSettings = (s: Settings) => { setSettingsState(s); localStorage.setItem('js_settings', JSON.stringify(s)); };
  const setBanners = (b:{title:string;subtitle:string;image:string}[]) => { setBannersState(b); localStorage.setItem('js_banners', JSON.stringify(b)); };
  const addToCart = (p: Product, size: string, colour: string, qty = 1) => {
    setCart(prev => { const i = prev.findIndex(x => x.product.slug === p.slug && x.size === size && x.colour === colour);
      if (i >= 0) { const c = [...prev]; c[i] = { ...c[i], qty: c[i].qty + qty }; return c; } return [...prev, { product: p, size, colour, qty }]; });
    setCartOpen(true);
  };
  const updateQty = (slug: string, size: string, delta: number) => setCart(prev => prev.map(x => (x.product.slug === slug && x.size === size) ? { ...x, qty: Math.max(1, x.qty + delta) } : x));
  const removeFromCart = (slug: string, size: string) => setCart(prev => prev.filter(x => !(x.product.slug === slug && x.size === size)));
  const clearCart = () => setCart([]);
  const toggleWishlist = (slug: string) => setWishlist(prev => prev.includes(slug) ? prev.filter(s => s !== slug) : [...prev, slug]);
  const placeOrder = (o: Omit<Order,'id'|'number'|'date'|'status'>) => {
    const order: Order = { ...o, id: 'ord_' + Date.now(), number: 'JS-' + String(1000 + orders.length + 1), date: new Date().toISOString(), status: 'Pending' };
    setOrders(prev => [order, ...prev]); clearCart(); return order;
  };
  const updateOrderStatus = (id: string, s: string) => setOrders(prev => prev.map(o => o.id === id ? { ...o, status: s } : o));
  const loginAdmin = (e: string, p: string) => { if (e === 'admin@store.com' && p === 'admin123') { setAdmin(true); localStorage.setItem('js_admin', '1'); return true; } return false; };
  const logoutAdmin = () => { setAdmin(false); localStorage.removeItem('js_admin'); };
  const cartCount = useMemo(() => cart.reduce((a, x) => a + x.qty, 0), [cart]);
  const cartTotal = useMemo(() => cart.reduce((a, x) => a + x.product.price * x.qty, 0), [cart]);
  return <StoreCtx.Provider value={{ products, setProducts, cart, addToCart, updateQty, removeFromCart, clearCart, cartCount, cartTotal, wishlist, toggleWishlist, orders, placeOrder, updateOrderStatus, settings, setSettings, cartOpen, setCartOpen, admin, loginAdmin, logoutAdmin, banners, setBanners }}>{children}</StoreCtx.Provider>;
}
export function useStore() { const c = useContext(StoreCtx); if (!c) throw new Error('useStore outside provider'); return c; }
