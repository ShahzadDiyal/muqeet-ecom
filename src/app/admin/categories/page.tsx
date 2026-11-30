
'use client';
import { useEffect, useState } from 'react'; import AdminShell from '@/components/AdminShell'; import { CATEGORIES } from '@/data/products'; import { useStore } from '@/context/StoreContext';
export default function AdminCategories(){
  const { products } = useStore();
  const [cats,setCats]=useState(CATEGORIES); const [name,setName]=useState('');
  useEffect(()=>{ try{ const v=localStorage.getItem('js_categories'); if(v) setCats(JSON.parse(v)); }catch{} },[]);
  const add=()=>{ if(!name.trim()) return; const c={slug:name.toLowerCase().replace(/[^a-z0-9]+/g,'-'),name:name.trim(),image:CATEGORIES[0].image,desc:'Custom category'}; const n=[...cats,c]; setCats(n); localStorage.setItem('js_categories',JSON.stringify(n)); setName(''); };
  return (<AdminShell title="Categories">
    <div className="flex gap-3 mb-4"><input value={name} onChange={e=>setName(e.target.value)} placeholder="New category name" className="border px-3 py-2 text-sm bg-white flex-1 max-w-sm" /><button onClick={add} className="bg-black text-white px-5 py-2 text-sm">+ Add Category</button></div>
    <div className="bg-white border divide-y">{cats.map(c=>(<div key={c.slug} className="flex justify-between p-4 text-sm"><span><b>{c.name}</b> <span className="text-gray-400">/{c.slug}</span> — {c.desc}</span><span>{products.filter(p=>p.category===c.slug).length} products</span></div>))}</div>
    <p className="text-xs text-gray-500 mt-3">Note: homepage category tiles use the built-in list; custom categories added here are saved to localStorage and listed here.</p>
  </AdminShell>);
}
