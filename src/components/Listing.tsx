
'use client';
import { useEffect, useMemo, useState } from 'react'; import { useSearchParams } from 'next/navigation';
import Pagination from './Pagination';
import { Product, formatPKR } from '@/data/products'; import ProductCard from './ProductCard'; import { ProductGridSkeleton } from './Skeleton'; import { useStore } from '@/context/StoreContext';
export default function Listing({ products, title, subtitle }: { products: Product[]; title: string; subtitle?: string }) {
  const { dataLoading } = useStore();
  const sp = useSearchParams(); const sub = sp.get('sub') || '';
  const [cat,setCat]=useState('All'); const [fabric,setFabric]=useState('All'); const [maxPrice,setMaxPrice]=useState(22000);
  const [sort,setSort]=useState('featured'); const [subF,setSubF]=useState(sub);
  const [page,setPage]=useState(1); const PAGE_SIZE = 12;
  useEffect(()=>{ setPage(1); },[cat,fabric,subF,maxPrice,sort,products]);
  const fabrics = useMemo(()=>['All',...Array.from(new Set(products.map(p=>p.fabric)))],[products]);
  const subs = useMemo(()=>['All',...Array.from(new Set(products.map(p=>p.subCategory)))],[products]);
  const filtered = useMemo(()=>{
    let list = products.filter(p=>(cat==='All'||p.category===cat)&&(fabric==='All'||p.fabric===fabric)&&(subF==='All'||!subF||p.subCategory===subF)&&p.price<=maxPrice);
    if(sort==='low') list=[...list].sort((a,b)=>a.price-b.price);
    if(sort==='high') list=[...list].sort((a,b)=>b.price-a.price);
    if(sort==='new') list=[...list].sort((a,b)=>(b.badge==='NEW IN'?1:0)-(a.badge==='NEW IN'?1:0));
    return list;
  },[products,cat,fabric,subF,maxPrice,sort]);
  return (<div className="max-w-7xl mx-auto px-3 sm:px-4 py-8">
    <h1 className="font-serif text-3xl">{title}</h1>{subtitle && <p className="text-gray-500 text-sm mt-1">{subtitle}</p>}
    <p className="text-sm text-gray-500 mt-2">{filtered.length} products</p>
    <div className="grid md:grid-cols-[220px_1fr] gap-6 mt-6">
      <aside className="space-y-5 text-sm h-fit md:sticky md:top-32">
        <div><p className="font-semibold mb-2">Category</p>{['All','men','women','kids'].map(c=><button key={c} onClick={()=>setCat(c)} className={`block py-1 capitalize ${cat===c?'text-gold font-semibold':'text-gray-600'}`}>{c}</button>)}</div>
        <div><p className="font-semibold mb-2">Type</p><select value={subF} onChange={e=>setSubF(e.target.value)} className="w-full border px-2 py-2">{subs.map(s=><option key={s} value={s==='All'?'':s}>{s}</option>)}</select></div>
        <div><p className="font-semibold mb-2">Fabric</p>{fabrics.map(f=><button key={f} onClick={()=>setFabric(f)} className={`block py-1 ${fabric===f?'text-gold font-semibold':'text-gray-600'}`}>{f}</button>)}</div>
        <div><p className="font-semibold mb-2">Max Price: {formatPKR(maxPrice)}</p><input type="range" min={1950} max={22000} step={500} value={maxPrice} onChange={e=>setMaxPrice(+e.target.value)} className="w-full accent-[#b9975b]" /></div>
        <button onClick={()=>{setCat('All');setFabric('All');setSubF('');setMaxPrice(22000);}} className="border px-3 py-2 text-xs">Clear Filters</button>
      </aside>
      <div>
        <div className="flex justify-end mb-4"><label className="text-sm mr-2">Sort:</label><select value={sort} onChange={e=>setSort(e.target.value)} className="border px-2 py-2 text-sm"><option value="featured">Featured</option><option value="low">Price: Low to High</option><option value="high">Price: High to Low</option><option value="new">Newest</option></select></div>
        {dataLoading && products.length===0 ? <ProductGridSkeleton count={6} /> : filtered.length===0 ? <p className="text-gray-500 py-10 text-center">No products match these filters.</p> : <><div className="grid grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-4 md:gap-6">{filtered.slice((page-1)*PAGE_SIZE, page*PAGE_SIZE).map(p=><ProductCard key={p.id} p={p} />)}</div><Pagination total={filtered.length} pageSize={PAGE_SIZE} page={Math.min(page, Math.max(1, Math.ceil(filtered.length/PAGE_SIZE)))} onPage={setPage} /></>}
      </div>
    </div>
  </div>);
}
