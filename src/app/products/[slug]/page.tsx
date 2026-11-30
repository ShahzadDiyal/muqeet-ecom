
'use client';
import { useParams, useRouter } from 'next/navigation'; import Image from 'next/image'; import { useState } from 'react';
import { Star, Heart, Minus, Plus } from 'lucide-react';
import { Skeleton, TextSkeleton } from '@/components/Skeleton'; import Spinner from '@/components/Spinner';
import { formatPKR } from '@/data/products'; import ProductCard from '@/components/ProductCard'; import { useStore } from '@/context/StoreContext';
export default function ProductPage(){
  const { slug } = useParams() as { slug: string }; const router = useRouter();
  const { products, addToCart, toggleWishlist, wishlist, setCartOpen, dataLoading } = useStore();
  const [adding, setAdding] = useState(false);
  const p = products.find(x=>x.slug===slug);
  const [img,setImg]=useState(0); const [size,setSize]=useState(''); const [colour,setColour]=useState(''); const [qty,setQty]=useState(1); const [tab,setTab]=useState('desc');
  if(!p && dataLoading) return <main className="max-w-7xl mx-auto px-4 py-8 grid md:grid-cols-2 gap-8"><Skeleton className="aspect-[3/4] w-full" /><div><Skeleton className="h-8 w-3/4" /><div className="mt-4"><TextSkeleton lines={4} /></div><Skeleton className="h-11 w-full mt-6" /><Skeleton className="h-11 w-full mt-3" /></div></main>;
  if(!p) return <main className="max-w-7xl mx-auto px-4 py-20 text-center"><h1 className="font-serif text-3xl">Product not found</h1><p className="text-gray-500 mt-2">This product may have been removed.</p></main>;
  const selSize = size || p.sizes[0]; const selColour = colour || p.colours[0].name;
  const related = products.filter(x=>x.category===p.category && x.slug!==p.slug).slice(0,4);
  return (<main className="max-w-7xl mx-auto px-4 py-8">
    <p className="text-xs text-gray-500 mb-4">Home / {p.category} / {p.subCategory} / {p.name}</p>
    <div className="grid md:grid-cols-2 gap-8">
      <div><div className="relative aspect-[3/4] bg-stone-100 overflow-hidden"><Image src={p.images[img]} alt={p.name} fill className="object-cover" priority /></div>
        <div className="flex gap-2 mt-2 overflow-x-auto">{p.images.map((im,i)=>(<button key={i} onClick={()=>setImg(i)} className={`relative w-20 h-24 border ${img===i?'border-gold':'border-gray-200'}`}><Image src={im} alt="" fill className="object-cover" /></button>))}</div></div>
      <div>
        <h1 className="font-serif text-2xl md:text-3xl">{p.name}</h1>
        <p className="text-sm text-gray-500 mt-1 flex items-center gap-1 flex-wrap"><Star className="h-4 w-4" fill="currentColor" /> {p.rating} ({p.reviews} reviews) • {p.stock>0?`In Stock (${p.stock} left)`:'Out of Stock'}</p>
        <p className="text-2xl font-bold mt-3">{formatPKR(p.price)} {p.compareAt && <span className="text-gray-400 line-through text-lg font-normal">{formatPKR(p.compareAt)}</span>} {p.compareAt && <span className="text-red-600 text-sm ml-2">Save {formatPKR(p.compareAt-p.price)}</span>}</p>
        <p className="text-xs text-gray-500 mt-1">Tax included. Shipping calculated at checkout.</p>
        <div className="mt-5"><p className="text-sm font-semibold mb-2">Colour: {selColour}</p><div className="flex gap-2">{p.colours.map(c=>(<button key={c.name} onClick={()=>setColour(c.name)} title={c.name} className={`w-8 h-8 rounded-full border-2 ${selColour===c.name?'border-black':'border-gray-300'}`} style={{background:c.hex}} />))}</div></div>
        <div className="mt-5"><p className="text-sm font-semibold mb-2">Size: {selSize}</p><div className="flex flex-wrap gap-2">{p.sizes.map(s=>(<button key={s} onClick={()=>setSize(s)} className={`border px-4 py-2 text-sm ${selSize===s?'bg-black text-white':'hover:border-black'}`}>{s}</button>))}</div></div>
        <div className="flex flex-wrap items-center gap-3 mt-6">
          <div className="flex border"><button onClick={()=>setQty(Math.max(1,qty-1))} className="px-3 py-2 flex items-center" aria-label="Decrease quantity"><Minus className="h-4 w-4" /></button><span className="px-3 py-2">{qty}</span><button onClick={()=>setQty(qty+1)} className="px-3 py-2 flex items-center" aria-label="Increase quantity"><Plus className="h-4 w-4" /></button></div>
          <button disabled={adding} onClick={()=>{setAdding(true); addToCart(p, selSize, selColour, qty); setTimeout(()=>setAdding(false), 600);}} className="flex-1 bg-black text-white py-3 font-semibold disabled:opacity-60 flex items-center justify-center gap-2">{adding ? <><Spinner /> Adding…</> : 'Add to Cart'}</button>
          <button onClick={()=>toggleWishlist(p.slug)} className="border px-4 py-3 flex items-center justify-center" aria-label="wishlist"><Heart className="h-5 w-5" fill={wishlist.includes(p.slug) ? 'currentColor' : 'none'} /></button>
        </div>
        <button disabled={adding} onClick={()=>{setAdding(true); addToCart(p, selSize, selColour, qty); setCartOpen(false); router.push('/checkout');}} className="w-full bg-gold text-white py-3 font-semibold mt-3 disabled:opacity-60 flex items-center justify-center gap-2">{adding ? <><Spinner /> Please wait…</> : 'Buy Now'}</button>
        <div className="border-t mt-6">
          {[['desc','Description'],['details','Fabric Details'],['delivery','Delivery & Returns']].map(([k,l])=>(<button key={k} onClick={()=>setTab(k)} className={`py-3 px-3 text-sm font-semibold border-b-2 ${tab===k?'border-gold text-black':'border-transparent text-gray-500'}`}>{l}</button>))}
          <div className="py-4 text-sm text-gray-700 leading-relaxed">
            {tab==='desc' && <><p>{p.description}</p><ul className="list-disc pl-5 mt-3 space-y-1">{p.features.map(f=><li key={f}>{f}</li>)}</ul></>}
            {tab==='details' && <ul className="space-y-2"><li><b>Fabric:</b> {p.fabric}</li><li><b>Length:</b> {p.length}</li><li><b>Width:</b> {p.width}</li><li><b>Season:</b> {p.season}</li><li><b>Category:</b> {p.category} / {p.subCategory}</li></ul>}
            {tab==='delivery' && <p>Delivery in 3–5 working days across Pakistan. Free shipping over Rs. 5,000. Cash on Delivery available. 7-day exchange on unused items with tags — see Returns policy.</p>}
          </div>
        </div>
      </div>
    </div>
    <section className="mt-14"><h2 className="font-serif text-2xl mb-5">You May Also Like</h2><div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">{related.map(x=><ProductCard key={x.id} p={x} />)}</div></section>
  </main>);
}
