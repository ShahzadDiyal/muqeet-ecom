
'use client';
import { useStore } from '@/context/StoreContext'; import ProductCard from '@/components/ProductCard'; import Link from 'next/link';
export default function Wishlist(){
  const { wishlist, products } = useStore(); const list = products.filter(p=>wishlist.includes(p.slug));
  return (<main className="max-w-7xl mx-auto px-4 py-8"><h1 className="font-serif text-3xl mb-6">My Wishlist ({list.length})</h1>
  {list.length===0 ? <p className="text-gray-500">No items saved yet. <Link href="/collections/new-in" className="underline text-gold">Browse products</Link></p> : <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">{list.map(p=><ProductCard key={p.id} p={p} />)}</div>}</main>);
}
