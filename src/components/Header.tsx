
'use client';
import Link from 'next/link'; import { useRouter } from 'next/navigation'; import { useState } from 'react';
import { NAV } from '@/data/products'; import { useStore } from '@/context/StoreContext'; import CartDrawer from './CartDrawer';
export default function Header(){
  const { cartCount, wishlist, setCartOpen } = useStore(); const router = useRouter();
  const [q,setQ]=useState(''); const [mobile,setMobile]=useState(false); const [openMega,setOpenMega]=useState<string|null>(null);
  return (<>
    <div className="bg-black text-white text-center text-xs md:text-[13px] py-2 px-2">Winter Sale — Up to 30% Off | Free Shipping on Orders Over Rs. 5,000 Nationwide</div>
    <header className="sticky top-0 z-40 bg-white border-b">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16 gap-3">
        <button className="md:hidden text-2xl" onClick={()=>setMobile(!mobile)} aria-label="menu">☰</button>
        <Link href="/" className="font-serif text-3xl md:text-4xl font-bold tracking-tight">J<span className="text-gold">-</span>Style<span className="text-[10px] align-top text-gray-400 font-sans font-normal ml-1">DEMO</span></Link>
        <form className="hidden md:flex flex-1 max-w-md mx-6" onSubmit={e=>{e.preventDefault(); router.push(`/search?q=${encodeURIComponent(q)}`);}}>
          <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search kurtas, unstitched, fragrances..." className="flex-1 border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gold" />
          <button className="bg-black text-white px-4 text-sm">Search</button>
        </form>
        <div className="flex items-center gap-4 text-sm">
          <Link href="/wishlist" className="hidden sm:block">♡ Wishlist ({wishlist.length})</Link>
          <Link href="/account" className="hidden sm:block">Account</Link>
          <button onClick={()=>setCartOpen(true)} className="relative cursor-pointer" aria-label="cart">🛒 Cart ({cartCount})</button>
        </div>
      </div>
      <nav className="hidden md:block border-t"><div className="max-w-7xl mx-auto px-4 flex justify-center gap-8 text-[13px] font-medium tracking-wide">
        {NAV.map(n=>(
          <div key={n.label} className="relative py-3" onMouseEnter={()=>setOpenMega(n.label)} onMouseLeave={()=>setOpenMega(null)}>
            <Link href={n.href} className={n.label==='Sale'?'text-red-600 font-bold':'hover:text-gold'}>{n.label}</Link>
            {n.mega && openMega===n.label && <div className="absolute left-1/2 -translate-x-1/2 top-full bg-white shadow-xl border p-6 grid grid-cols-2 gap-x-10 gap-y-2 w-[420px] z-50">
              {n.mega.map(([label,href])=><Link key={label} href={href} className="text-sm hover:text-gold py-1">{label}</Link>)}
              <Link href={n.href} className="col-span-2 text-gold font-semibold mt-2">View All {n.label} →</Link>
            </div>}
          </div>))}
      </div></nav>
      {mobile && <div className="md:hidden border-t p-4 space-y-3 bg-white">
        <form onSubmit={e=>{e.preventDefault(); router.push(`/search?q=${encodeURIComponent(q)}`); setMobile(false);}} className="flex"><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search..." className="flex-1 border px-3 py-2 text-sm" /><button className="bg-black text-white px-3">Go</button></form>
        {NAV.map(n=><Link key={n.label} href={n.href} onClick={()=>setMobile(false)} className="block py-1 font-medium">{n.label}</Link>)}
        <Link href="/wishlist" onClick={()=>setMobile(false)} className="block py-1">Wishlist ({wishlist.length})</Link>
        <Link href="/account" onClick={()=>setMobile(false)} className="block py-1">Account</Link>
        <Link href="/pages/store-locator" onClick={()=>setMobile(false)} className="block py-1">Store Locator</Link>
      </div>}
    </header>
    <CartDrawer />
  </>);
}
