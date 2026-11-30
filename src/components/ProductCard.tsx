
'use client';
import Link from 'next/link'; import Image from 'next/image';
import { Heart, Star } from 'lucide-react';
import { Product, formatPKR, getSizeLabel, getSizePrice } from '@/data/products'; import { useStore } from '@/context/StoreContext';
export default function ProductCard({ p }: { p: Product }) {
  const { toggleWishlist, wishlist, addToCart } = useStore();
  const wished = wishlist.includes(p.slug);
  return (
    <div className="group bg-white min-w-0">
      <div className="relative overflow-hidden bg-stone-100 aspect-[3/4]">
        <Link href={`/products/${p.slug}`}><Image src={p.images[0]} alt={p.name} fill className="object-cover group-hover:scale-105 transition duration-500" sizes="(max-width:768px) 50vw, 25vw" /></Link>
        {p.badge && <span className={`absolute top-2 left-2 text-[11px] font-semibold px-2 py-1 ${p.badge==='SALE'?'bg-red-600 text-white':'bg-brand text-white'}`}>{p.badge}</span>}
        <button onClick={()=>toggleWishlist(p.slug)} aria-label="wishlist" className="absolute top-2 right-2 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow"><Heart className="h-4 w-4" fill={wished ? 'currentColor' : 'none'} /></button>
        <button onClick={()=>addToCart({ ...p, price: getSizePrice(p, getSizeLabel(p.sizes[0])) }, getSizeLabel(p.sizes[0]), p.colours[0].name)} className="absolute bottom-0 left-0 right-0 bg-black/90 text-white text-sm py-2.5 opacity-0 group-hover:opacity-100 transition">Add to Cart</button>
      </div>
      <div className="pt-3 text-center">
        <Link href={`/products/${p.slug}`} className="text-xs sm:text-[13px] md:text-sm font-medium leading-snug hover:text-gold line-clamp-2 break-words">{p.name}</Link>
        {p.reviews > 0 ? <div className="text-xs text-gray-500 mt-0.5 flex items-center justify-center gap-1">{p.fabric} • <Star className="h-3 w-3" fill="currentColor" /> {p.rating} ({p.reviews})</div> : <div className="text-xs text-gray-500 mt-0.5">{p.fabric} • No reviews yet</div>}
        <div className="mt-1 text-sm font-semibold">{formatPKR(p.price)} {p.compareAt && <span className="text-gray-400 line-through font-normal ml-1">{formatPKR(p.compareAt)}</span>}</div>
        <div className="flex justify-center gap-1.5 mt-2">{p.colours.slice(0,5).map(c=><span key={c.name} title={c.name} className="w-4 h-4 rounded-full border border-gray-300" style={{background:c.hex}} />)}</div>
      </div>
    </div>
  );
}
