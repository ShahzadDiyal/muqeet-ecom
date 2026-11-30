
'use client';
import { Suspense } from 'react'; import { useSearchParams } from 'next/navigation'; import Listing from '@/components/Listing'; import { useStore } from '@/context/StoreContext';
function SearchInner(){
  const q = (useSearchParams().get('q')||'').toLowerCase(); const { products } = useStore();
  const list = products.filter(p=>p.name.toLowerCase().includes(q)||p.category.includes(q)||p.subCategory.toLowerCase().includes(q)||p.fabric.toLowerCase().includes(q));
  return <Listing products={list} title={`Search results for "${q}"`} subtitle={`${list.length} product(s) found`} />;
}
import { ProductGridSkeleton } from '@/components/Skeleton';
export default function SearchPage(){ return <Suspense fallback={<div className="max-w-7xl mx-auto px-4 py-8"><ProductGridSkeleton count={6} /></div>}><SearchInner /></Suspense>; }
