
'use client';
import Link from 'next/link'; import { useRouter } from 'next/navigation'; import { useState } from 'react';
import { Menu, Heart, ShoppingCart, Search, User, ArrowRight } from 'lucide-react';
import { NAV, formatPKR } from '@/data/products'; import { useStore } from '@/context/StoreContext'; import CartDrawer from './CartDrawer'; import Autocomplete, { type Suggestion } from './Autocomplete';
export default function Header(){
  const { cartCount, wishlist, setCartOpen, currentUser, userRole, admin, products } = useStore(); const router = useRouter();
  const [q,setQ]=useState('');
  const [showSug,setShowSug]=useState(false);
  const suggestions: Suggestion[] = q.trim().length < 2 ? [] : products.filter(p=>p.name.toLowerCase().includes(q.toLowerCase())||p.category.includes(q.toLowerCase())||p.subCategory.toLowerCase().includes(q.toLowerCase())||p.fabric.toLowerCase().includes(q.toLowerCase())).slice(0,6).map(p=>({ key:p.slug, label:p.name, sub:`${formatPKR(p.price)} — ${p.category} / ${p.subCategory}`, image:p.images[0] }));
  const pickSug = (s: Suggestion) => { setQ(''); setShowSug(false); setMobile(false); router.push(`/products/${s.key}`); };
  const goSearch = () => { setShowSug(false); router.push(`/search?q=${encodeURIComponent(q)}`); };
  const isGuest = !currentUser; const isAdmin = admin || userRole === 'admin';
  const [mobile,setMobile]=useState(false); const [openMega,setOpenMega]=useState<string|null>(null);
  return (<>
    <div className="bg-brand text-white text-center text-xs md:text-[13px] py-2 px-2">Winter Sale — Up to 30% Off | Free Shipping on Orders Over Rs. 5,000 Nationwide</div>
    <header className="sticky top-0 z-40 bg-white border-b">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 flex items-center justify-between h-16 gap-2 sm:gap-3">
        <button className="md:hidden p-1" onClick={()=>setMobile(!mobile)} aria-label="menu"><Menu className="h-6 w-6" /></button>
        <Link href="/" className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight whitespace-nowrap">Muqeet<span className="text-gold">Ecom</span></Link>
        <form className="hidden md:flex flex-1 max-w-md mx-6 relative" onSubmit={e=>{e.preventDefault(); goSearch();}}>
          <input value={q} onChange={e=>{setQ(e.target.value); setShowSug(true);}} onFocus={()=>setShowSug(true)} onBlur={()=>setTimeout(()=>setShowSug(false),150)} placeholder="Search unstitched fabrics..." className="flex-1 border border-gray-300 px-3 py-2 text-sm outline-none focus:border-brand" autoComplete="off" />
          <Autocomplete suggestions={suggestions} visible={showSug} onSelect={pickSug} />
          <button className="bg-brand text-white px-4 text-sm flex items-center gap-1.5"><Search className="h-4 w-4" /> Search</button>
        </form>
        <div className="flex items-center gap-2 sm:gap-4 text-sm">
          <Link href="/wishlist" className="hidden sm:flex items-center gap-1.5"><Heart className="h-4 w-4" /> Wishlist ({wishlist.length})</Link>
          {/* Role-based links: guest → Sign In / Sign Up; customer → Account + My Orders;
              admin → all of those PLUS Admin Dashboard. */}
          {isGuest ? (<>
            <Link href="/account?mode=signin" className="hidden sm:block">Sign In</Link>
            <Link href="/account?mode=signup" className="hidden sm:block font-semibold">Sign Up</Link>
          </>) : (<>
            <Link href="/account" className="hidden sm:flex items-center gap-1.5"><User className="h-4 w-4" /> Account</Link>
            <Link href="/account" className="hidden lg:block">My Orders</Link>
            {isAdmin && <Link href="/admin" className="hidden sm:block bg-brand text-white px-3 py-1.5 font-semibold">Admin Dashboard</Link>}
          </>)}
          <button onClick={()=>setCartOpen(true)} className="relative cursor-pointer flex items-center gap-1.5" aria-label="cart"><ShoppingCart className="h-5 w-5" /><span className="hidden xs:inline sm:inline">Cart ({cartCount})</span><span className="sm:hidden">({cartCount})</span></button>
        </div>
      </div>
      <nav className="hidden md:block border-t"><div className="max-w-7xl mx-auto px-4 flex justify-center gap-8 text-[13px] font-medium tracking-wide">
        {NAV.map(n=>(
          <div key={n.label} className="relative py-3" onMouseEnter={()=>setOpenMega(n.label)} onMouseLeave={()=>setOpenMega(null)}>
            <Link href={n.href} className={n.label==='Sale'?'text-red-600 font-bold':'hover:text-gold'}>{n.label}</Link>
            {n.mega && openMega===n.label && <div className="absolute left-1/2 -translate-x-1/2 top-full bg-white shadow-xl border p-6 grid grid-cols-2 gap-x-10 gap-y-2 w-[420px] z-50">
              {n.mega.map(([label,href])=><Link key={label} href={href} className="text-sm hover:text-gold py-1">{label}</Link>)}
              <Link href={n.href} className="col-span-2 text-gold font-semibold mt-2 flex items-center gap-1">View All {n.label} <ArrowRight className="h-4 w-4" /></Link>
            </div>}
          </div>))}
      </div></nav>
      {mobile && <div className="md:hidden border-t p-4 space-y-3 bg-white">
        <form onSubmit={e=>{e.preventDefault(); goSearch(); setMobile(false);}} className="flex relative"><input value={q} onChange={e=>{setQ(e.target.value); setShowSug(true);}} onFocus={()=>setShowSug(true)} onBlur={()=>setTimeout(()=>setShowSug(false),150)} placeholder="Search..." className="flex-1 border px-3 py-2 text-sm" autoComplete="off" /><button className="bg-brand text-white px-3">Go</button><Autocomplete suggestions={suggestions} visible={showSug && mobile} onSelect={pickSug} /></form>
        {NAV.map(n=><Link key={n.label} href={n.href} onClick={()=>setMobile(false)} className="block py-1 font-medium">{n.label}</Link>)}
        <Link href="/wishlist" onClick={()=>setMobile(false)} className="block py-1">Wishlist ({wishlist.length})</Link>
        {isGuest ? (<>
          <Link href="/account?mode=signin" onClick={()=>setMobile(false)} className="block py-1">Sign In</Link>
          <Link href="/account?mode=signup" onClick={()=>setMobile(false)} className="block py-1 font-semibold">Sign Up</Link>
        </>) : (<>
          <Link href="/account" onClick={()=>setMobile(false)} className="block py-1">Account</Link>
          <Link href="/account" onClick={()=>setMobile(false)} className="block py-1">My Orders</Link>
          {isAdmin && <Link href="/admin" onClick={()=>setMobile(false)} className="block py-1 font-semibold text-gold">Admin Dashboard</Link>}
        </>)}
        <Link href="/pages/store-locator" onClick={()=>setMobile(false)} className="block py-1">Store Locator</Link>
      </div>}
    </header>
    <CartDrawer />
  </>);
}
