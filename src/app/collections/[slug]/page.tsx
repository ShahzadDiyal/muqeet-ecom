
'use client';
import { useParams } from 'next/navigation'; import Listing from '@/components/Listing';
import { CATEGORIES as FALLBACK_CATS } from '@/data/products'; import { useStore } from '@/context/StoreContext';
export default function CollectionPage(){
  const { slug } = useParams() as { slug: string }; const { products, categories } = useStore(); const CATEGORIES = categories.length ? categories : FALLBACK_CATS;
  let list = products; let title = slug.replace(/-/g,' '); let subtitle = '';
  if(slug==='sale'){ list = products.filter(p=>p.compareAt); title='Sale'; subtitle='Up to 30% off — while stocks last'; }
  else if(slug==='new-in'){ list = products.filter(p=>p.section==='new'||p.badge==='NEW IN'); title='New In'; subtitle='Latest arrivals'; }
  else { const cat = CATEGORIES.find(c=>c.slug===slug); if(cat){ list = products.filter(p=>p.category===slug); title=cat.name; subtitle=cat.desc; } }
  return <Listing products={list} title={title.charAt(0).toUpperCase()+title.slice(1)} subtitle={subtitle} />;
}
