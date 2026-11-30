
'use client';
import { useParams } from 'next/navigation'; import Listing from '@/components/Listing'; import { useStore } from '@/context/StoreContext';
export default function ShopPage(){
  const { category } = useParams() as { category: string }; const { products } = useStore();
  const list = category==='all' ? products : products.filter(p=>p.category===category);
  return <Listing products={list} title={category==='all'?'Shop All':category.charAt(0).toUpperCase()+category.slice(1)} subtitle="Browse the full collection" />;
}
