
'use client';
import Link from 'next/link'; import Image from 'next/image';
import { Truck, Banknote, RotateCcw, ShieldCheck, ArrowRight } from 'lucide-react';
import { HeroSkeleton, CategorySkeleton, ProductGridSkeleton } from '@/components/Skeleton';
import { IMG } from '@/data/products';
import ProductCard from '@/components/ProductCard'; import { useStore } from '@/context/StoreContext';
export default function Home(){
  const { banners, products, categories, stores, dataLoading } = useStore();
  // All content below is live Firestore data from context — no hardcoded fallback.
  const PRODUCTS = products; const CATEGORIES = categories;
  const trending = PRODUCTS.filter(p=>p.section==='trending');
  const newIn = PRODUCTS.filter(p=>p.section==='new');
  const unstitched = PRODUCTS.filter(p=>p.subCategory==='Unstitched');
  const kidsUnstitched = PRODUCTS.filter(p=>p.category==='kids');
  const kurtas = PRODUCTS.filter(p=>p.category==='men' && p.subCategory==='Unstitched');
  return (<main>
    {/* Hero */}
    {dataLoading ? <HeroSkeleton /> : <section className="relative h-[360px] sm:h-[420px] md:h-[540px]">
      <Image src={banners[0]?.image || IMG.store} alt="Winter Collection 2026" fill className="object-cover" priority />
      <div className="absolute inset-0 bg-black/45 flex flex-col items-center justify-center text-white text-center px-4">
        <p className="tracking-[0.3em] text-xs md:text-sm text-gold font-semibold">WINTER COLLECTION 2026</p>
        <h1 className="font-serif text-3xl sm:text-4xl md:text-6xl mt-3 px-2">{banners[0]?.title || 'Winter Collection 2026'}</h1>
        <p className="mt-3 text-sm md:text-base text-gray-200">{banners[0]?.subtitle || 'Warm fabrics, timeless cuts'}</p>
        <div className="flex flex-wrap justify-center gap-3 mt-6 px-2"><Link href="/collections/men" className="bg-white text-black px-6 py-3 text-sm font-semibold">Shop Men</Link><Link href="/collections/women" className="bg-brand text-white px-6 py-3 text-sm font-semibold">Shop Women</Link></div>
      </div>
    </section>}
    {/* Shop by category */}
    <section className="max-w-7xl mx-auto px-4 py-12">
      {!dataLoading && PRODUCTS.length === 0 && <p className="text-center text-sm text-gray-500 mt-4">No products in the live database yet.</p>}
      <h2 className="font-serif text-2xl md:text-3xl text-center">Shop By Category</h2><p className="text-center text-gray-500 text-sm mt-1">Find your style — unstitched, ready to wear &amp; more</p>
      {dataLoading ? <div className="mt-8"><CategorySkeleton /></div> : <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-4 mt-8">
        {CATEGORIES.slice(0,6).map(c=>(<Link key={c.slug} href={`/collections/${c.slug}`} className="group"><div className="relative aspect-[3/4] overflow-hidden bg-stone-100"><Image src={c.image} alt={c.name} fill className="object-cover group-hover:scale-105 transition" sizes="20vw" /><div className="absolute inset-x-0 bottom-0 bg-black/60 text-white text-center py-2 text-sm font-medium">{c.name}</div></div></Link>))}
      </div>}
    </section>
    {/* Trending */}
    <section className="max-w-7xl mx-auto px-4 pb-12">
      <div className="flex justify-between items-end"><div><h2 className="font-serif text-2xl md:text-3xl">Trending Now</h2><p className="text-gray-500 text-sm">Most loved this week</p></div><Link href="/collections/new-in" className="text-sm underline flex items-center gap-1 shrink-0">View All <ArrowRight className="h-4 w-4" /></Link></div>
      {dataLoading ? <div className="mt-6"><ProductGridSkeleton count={8} /></div> : <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4 md:gap-6 mt-6">{trending.slice(0,8).map(p=><ProductCard key={p.id} p={p} />)}</div>}
    </section>
    {/* Promo banners */}
    <section className="max-w-7xl mx-auto px-4 pb-12 grid md:grid-cols-3 gap-4">
      {[{t:"Men's Unstitched",s:'From Rs. 1,990',img:IMG.kurta1,href:'/collections/men?sub=Unstitched'},{t:'Women\'s Unstitched',s:'2Pc & 3Pc suits',img:IMG.dress1,href:'/collections/women?sub=Unstitched'},{t:'Kids Unstitched',s:'Soft cotton cuts',img:IMG.kid1,href:'/collections/kids'}].map(b=>(
        <Link key={b.t} href={b.href} className="relative h-56 overflow-hidden group block"><Image src={b.img} alt={b.t} fill className="object-cover group-hover:scale-105 transition" sizes="33vw" /><div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center text-white"><span className="font-serif text-2xl">{b.t}</span><span className="text-sm text-gray-200">{b.s}</span><span className="mt-2 bg-white text-black text-xs px-4 py-2 font-semibold">Shop Now</span></div></Link>))}
    </section>
    {/* New In */}
    <section className="bg-brandlight py-12"><div className="max-w-7xl mx-auto px-4">
      <div className="flex justify-between items-end"><div><h2 className="font-serif text-2xl md:text-3xl">New In</h2><p className="text-gray-500 text-sm">Fresh arrivals — just landed</p></div><Link href="/collections/new-in" className="text-sm underline flex items-center gap-1 shrink-0">View All <ArrowRight className="h-4 w-4" /></Link></div>
      {dataLoading ? <div className="mt-6"><ProductGridSkeleton count={8} /></div> : <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4 md:gap-6 mt-6">{newIn.slice(0,8).map(p=><ProductCard key={p.id} p={p} />)}</div>}
    </div></section>
    {/* Unstitched */}
    <section className="max-w-7xl mx-auto px-4 py-12">
      <div className="flex justify-between items-end"><div><h2 className="font-serif text-2xl md:text-3xl">Unstitched Collection</h2><p className="text-gray-500 text-sm">2Pc &amp; 3Pc — stitch it your way</p></div><Link href="/collections/men?sub=Unstitched" className="text-sm underline flex items-center gap-1 shrink-0">View All <ArrowRight className="h-4 w-4" /></Link></div>
      {dataLoading ? <div className="mt-6"><ProductGridSkeleton count={8} /></div> : <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4 md:gap-6 mt-6">{unstitched.slice(0,8).map(p=><ProductCard key={p.id} p={p} />)}</div>}
    </section>
    {/* Trending fits / kurtas + kids unstitched */}
    <section className="max-w-7xl mx-auto px-4 pb-12 grid md:grid-cols-2 gap-8">
      <div><h2 className="font-serif text-2xl mb-4">Trending Fits — Men&apos;s Unstitched</h2>{dataLoading ? <ProductGridSkeleton count={4} /> : <div className="grid grid-cols-2 gap-2 sm:gap-4">{kurtas.slice(0,4).map(p=><ProductCard key={p.id} p={p} />)}</div>}</div>
      <div><h2 className="font-serif text-2xl mb-4">Kids Unstitched</h2>{dataLoading ? <ProductGridSkeleton count={4} /> : <div className="grid grid-cols-2 gap-2 sm:gap-4">{kidsUnstitched.slice(0,4).map(p=><ProductCard key={p.id} p={p} />)}</div>}</div>
    </section>
    {/* Store locator */}
    <section className="bg-brand text-white py-12"><div className="max-w-7xl mx-auto px-4 grid md:grid-cols-2 gap-8 items-center">
      <div><h2 className="font-serif text-3xl">Visit Our Stores</h2><p className="text-gray-300 mt-2 text-sm">Find a MuqeetEcom store near you — Lahore, Karachi, Islamabad &amp; Faisalabad.</p><Link href="/pages/store-locator" className="inline-flex items-center gap-1.5 mt-5 bg-brand text-white px-6 py-3 text-sm font-semibold">Find a Store <ArrowRight className="h-4 w-4" /></Link></div>
      <div className="grid sm:grid-cols-2 gap-3">{stores.map(s=>(<div key={s.city} className="border border-gray-700 p-4"><p className="font-semibold">{s.city}</p><p className="text-sm text-gray-300">{s.name}</p><p className="text-xs text-gray-400 mt-1">{s.address}</p></div>))}</div>
    </div></section>
    {/* Trust strip */}
    <section className="max-w-7xl mx-auto px-3 sm:px-4 py-10 grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4 text-center text-sm">
      {[[Truck,'Nationwide Delivery','3–5 working days'],[Banknote,'Cash on Delivery','Pay at your doorstep'],[RotateCcw,'Easy Returns','7-day exchange'],[ShieldCheck,'Secure Payments','Cards, JazzCash & Easypaisa']].map(([Icon,t,s])=>(<div key={t as string} className="border p-4"><div className="flex justify-center"><Icon className="h-7 w-7" /></div><p className="font-semibold mt-2">{t as string}</p><p className="text-gray-500 text-xs">{s as string}</p></div>))}
    </section>
  </main>);
}
