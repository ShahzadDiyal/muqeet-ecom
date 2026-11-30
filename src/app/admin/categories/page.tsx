
'use client';
import { useState } from 'react'; import AdminShell from '@/components/AdminShell'; import { useStore } from '@/context/StoreContext';
export default function AdminCategories(){
  const { products, categories, saveCategory } = useStore();
  const cats = categories; const [name,setName]=useState('');
  const add=async ()=>{ if(!name.trim()) return; const c={slug:name.toLowerCase().replace(/[^a-z0-9]+/g,'-'),name:name.trim(),image:categories[0]?.image||'',desc:'Custom category'}; try { await saveCategory(c); } catch(e){ alert('Could not save to Firestore: ' + (e instanceof Error ? e.message : e)); } setName(''); };
  return (<AdminShell title="Categories">
    <div className="flex gap-3 mb-4"><input value={name} onChange={e=>setName(e.target.value)} placeholder="New category name" className="border px-3 py-2 text-sm bg-white flex-1 max-w-sm" /><button onClick={add} className="bg-brand text-white px-5 py-2 text-sm">+ Add Category</button></div>
    <div className="bg-white border divide-y">{cats.map(c=>(<div key={c.slug} className="flex justify-between p-4 text-sm"><span><b>{c.name}</b> <span className="text-gray-400">/{c.slug}</span> — {c.desc}</span><span>{products.filter(p=>p.category===c.slug).length} products</span></div>))}</div>
    <p className="text-xs text-gray-500 mt-3">Categories are saved to Firestore (categories collection) and shown on the homepage.</p>
  </AdminShell>);
}
