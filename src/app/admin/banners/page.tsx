
'use client';
import { useState } from 'react'; import AdminShell from '@/components/AdminShell'; import { useStore } from '@/context/StoreContext';
export default function AdminBanners(){
  const { banners, setBanners } = useStore(); const [list,setList]=useState(banners);
  return (<AdminShell title="Banners">
    <p className="text-sm text-gray-500 mb-4">Edit the homepage hero banner (first banner is shown on the homepage). Saved to Firestore (banners collection). Paste a Cloudinary / Unsplash image URL, or upload via Admin → Products.</p>
    {list.map((b,i)=>(<div key={i} className="bg-white border p-5 mb-4 grid md:grid-cols-3 gap-3 text-sm">
      <input value={b.title} onChange={e=>{const n=[...list]; n[i]={...n[i],title:e.target.value}; setList(n);}} placeholder="Title" className="border px-3 py-2" />
      <input value={b.subtitle} onChange={e=>{const n=[...list]; n[i]={...n[i],subtitle:e.target.value}; setList(n);}} placeholder="Subtitle" className="border px-3 py-2" />
      <input value={b.image} onChange={e=>{const n=[...list]; n[i]={...n[i],image:e.target.value}; setList(n);}} placeholder="Image URL" className="border px-3 py-2" />
    </div>))}
    <button onClick={()=>{setBanners(list); alert('Banners saved.');}} className="bg-brand text-white px-6 py-2.5 font-semibold">Save Banners</button>
  </AdminShell>);
}
