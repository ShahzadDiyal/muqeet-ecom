'use client';
import { ArrowRight } from 'lucide-react';
import { Suspense, useEffect, useState } from 'react'; import { useSearchParams } from 'next/navigation'; import Link from 'next/link';
import { useStore } from '@/context/StoreContext'; import { formatPKR } from '@/data/products'; import { Skeleton, TextSkeleton } from '@/components/Skeleton'; import Spinner from '@/components/Spinner';

type Address = { label: string; address: string; city: string };

function AccountInner() {
  const { orders, currentUser, userRole, authLoading, signUp, signIn, signOutUser, wishlist, products, firebaseOn } = useStore();
  const modeParam = useSearchParams().get('mode');
  const denied = useSearchParams().get('denied');
  const [mode, setMode] = useState<'signin' | 'signup'>(modeParam === 'signup' ? 'signup' : 'signin');
  const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [pass, setPass] = useState('');
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [newAddr, setNewAddr] = useState<Address>({ label: 'Home', address: '', city: 'Lahore' });

  useEffect(() => { try { const v = localStorage.getItem('js_addresses'); if (v) setAddresses(JSON.parse(v)); } catch {} }, []);
  const saveAddresses = (list: Address[]) => { setAddresses(list); localStorage.setItem('js_addresses', JSON.stringify(list)); };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(''); setBusy(true);
    const error = mode === 'signup' ? await signUp(name, email, pass) : await signIn(email, pass);
    setBusy(false);
    if (error) setErr(error);
  };

  if (authLoading) return <main className="max-w-md mx-auto px-4 py-14"><Skeleton className="h-8 w-1/2 mx-auto" /><div className="border p-6 mt-6"><TextSkeleton lines={4} /><Skeleton className="h-11 w-full mt-4" /></div></main>;

  // Guest — sign in / sign up (Firebase Auth; new accounts get role 'customer').
  if (!currentUser) return (<main className="max-w-md mx-auto px-4 py-14"><h1 className="font-serif text-3xl text-center">My Account</h1>
    {denied === 'admin' && <p className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 mt-4 text-center">Access denied — admin only. Sign in with an admin account to open the Admin Dashboard.</p>}
    <form onSubmit={submit} className="border p-6 mt-6 space-y-3">
      <h2 className="font-semibold">{mode === 'signup' ? 'Create Account' : 'Sign In'}</h2>
      {!firebaseOn && <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 p-2">Firebase Auth is not configured yet — add your Firebase keys to .env.local to enable real sign-up / sign-in.</p>}
      {mode === 'signup' && <input value={name} onChange={e => setName(e.target.value)} placeholder="Full Name" className="w-full border px-3 py-2.5 text-sm" required />}
      <input value={email} onChange={e => setEmail(e.target.value)} type="email" placeholder="Email" className="w-full border px-3 py-2.5 text-sm" required />
      <input value={pass} onChange={e => setPass(e.target.value)} type="password" placeholder="Password (min 6 characters)" className="w-full border px-3 py-2.5 text-sm" required minLength={6} />
      {err && <p className="text-red-600 text-sm">{err}</p>}
      <button disabled={busy} className="w-full bg-brand text-white py-3 font-semibold disabled:opacity-50 flex items-center justify-center gap-2">{busy ? <><Spinner /> Please wait…</> : mode === 'signup' ? 'Create Account' : 'Sign In'}</button>
      <p className="text-sm text-center">{mode === 'signup' ? 'Already have an account? ' : "Don't have an account? "}
        <button type="button" onClick={() => setMode(mode === 'signup' ? 'signin' : 'signup')} className="underline font-semibold">{mode === 'signup' ? 'Sign In' : 'Sign Up'}</button></p>
      <p className="text-xs text-gray-500 text-center">New accounts are created with the <b>customer</b> role. Admin is assigned only by an existing admin.</p>
    </form></main>);

  const isAdmin = userRole === 'admin';
  const wishProducts = products.filter((p) => wishlist.includes(p.slug));
  return (<main className="max-w-4xl mx-auto px-4 py-10">
    {denied === 'admin' && <p className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 mb-4">Access denied — admin only. Your account is a customer account.</p>}
    <div className="flex flex-wrap justify-between gap-3 items-start">
      <div><h1 className="font-serif text-3xl">Welcome, {currentUser.name}</h1>
        <p className="text-sm text-gray-500 mt-1">{currentUser.email}</p>
        <p className="mt-2"><span className={`text-xs px-2 py-1 font-semibold ${isAdmin ? 'bg-brand text-white' : 'bg-stone-200'}`}>{isAdmin ? 'ADMIN' : 'CUSTOMER'}</span></p></div>
      <button onClick={() => void signOutUser()} className="border px-4 py-2 text-sm">Sign Out</button>
    </div>

    {isAdmin && <div className="border border-brand bg-brandlight p-5 mt-6 flex flex-wrap justify-between gap-3 items-center">
      <div><h2 className="font-semibold">Admin Dashboard</h2><p className="text-sm text-gray-600">Manage products, orders, users and settings.</p></div>
      <Link href="/admin" className="bg-brand text-white px-5 py-2.5 text-sm font-semibold">Open Admin Dashboard <ArrowRight className="h-4 w-4 inline" /></Link>
    </div>}

    <h2 className="font-semibold mt-8 mb-3">Profile</h2>
    <div className="border p-4 text-sm space-y-1"><p><b>Name:</b> {currentUser.name}</p><p><b>Email:</b> {currentUser.email}</p><p><b>Role:</b> {userRole || 'customer'}</p></div>

    <h2 className="font-semibold mt-8 mb-3">My Orders ({orders.length})</h2>
    {orders.length === 0 ? <p className="text-gray-500">You have no orders yet.</p> : <div className="space-y-3">{orders.map((o) => (<div key={o.id} className="border p-4 flex flex-wrap justify-between gap-2 text-sm"><span><b>{o.number}</b> — {new Date(o.date).toLocaleDateString()}</span><span>{o.items.length} item(s)</span><span className="font-semibold">{formatPKR(o.total)}</span><span className="bg-brandlight px-2 py-0.5">{o.status}</span><span>{o.payment}</span></div>))}</div>}

    <h2 className="font-semibold mt-8 mb-3">My Wishlist ({wishProducts.length})</h2>
    {wishProducts.length === 0 ? <p className="text-gray-500">Your wishlist is empty. <Link href="/collections/new-in" className="underline">Browse new arrivals <ArrowRight className="h-4 w-4 inline" /></Link></p>
      : <div className="grid grid-cols-2 md:grid-cols-4 gap-3">{wishProducts.map((p) => (<Link key={p.slug} href={`/products/${p.slug}`} className="border p-3 text-sm"><b>{p.name}</b><br /><span className="text-gray-500">{formatPKR(p.price)}</span></Link>))}</div>}

    <h2 className="font-semibold mt-8 mb-3">My Addresses</h2>
    {addresses.map((a, i) => (<div key={i} className="border p-3 text-sm mb-2 flex justify-between"><span><b>{a.label}:</b> {a.address}, {a.city}</span><button onClick={() => saveAddresses(addresses.filter((_, j) => j !== i))} className="text-red-600 underline">Remove</button></div>))}
    <form onSubmit={(e) => { e.preventDefault(); if (newAddr.address) { saveAddresses([...addresses, newAddr]); setNewAddr({ label: 'Home', address: '', city: 'Lahore' }); } }} className="flex flex-wrap gap-2 mt-2">
      <input value={newAddr.label} onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })} placeholder="Label (Home / Office)" className="border px-3 py-2 text-sm" />
      <input value={newAddr.address} onChange={(e) => setNewAddr({ ...newAddr, address: e.target.value })} placeholder="Full address" className="border px-3 py-2 text-sm flex-1" required />
      <input value={newAddr.city} onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })} placeholder="City" className="border px-3 py-2 text-sm" />
      <button className="bg-brand text-white px-4 py-2 text-sm">+ Add Address</button>
    </form>
  </main>);
}
export default function Account() { return <Suspense fallback={<main className="max-w-md mx-auto px-4 py-14"><Skeleton className="h-8 w-1/2 mx-auto" /><div className="mt-6"><TextSkeleton lines={4} /></div></main>}><AccountInner /></Suspense>; }