
'use client';
import { useState } from 'react'; import AdminShell from '@/components/AdminShell'; import { useStore } from '@/context/StoreContext'; import { Product, formatPKR } from '@/data/products'; import Spinner from '@/components/Spinner';
const EMPTY: Product = { id:'', slug:'', name:'', category:'men', subCategory:'Kurtas', price:4990, rating:4.5, reviews:0, colours:[{name:'Black',hex:'#111111'}], sizes:['S','M','L','XL'], fabric:'Cotton', length:'4.5 Meters', width:'54 Inches', season:'All Season', description:'', features:[], images:['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=900&auto=format&fit=crop'], stock:10, section:'new' };
export default function AdminProducts(){
  const { products, saveProduct, deleteProduct } = useStore();
  const [uploading, setUploading] = useState(false); const [uploadErr, setUploadErr] = useState('');
  const [form,setForm]=useState<Product|null>(null); const [search,setSearch]=useState(''); const [saving,setSaving]=useState(false);
  const list = products.filter(p=>p.name.toLowerCase().includes(search.toLowerCase()));
  const save = async () => { if(!form) return;
    if(!form.name || !form.price){ alert('Name and price are required.'); return; }
    setSaving(true);
    try {
      const slug = form.id ? form.slug : form.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'') + '-' + Date.now().toString().slice(-4);
      await saveProduct({...form, id: form.id || 'p'+Date.now(), slug});
      setForm(null);
    } catch(e){ alert('Could not save to Firestore: ' + (e instanceof Error ? e.message : e)); } finally { setSaving(false); } };
  const onFile = async (file: File) => { setUploading(true); setUploadErr('');
    try { const fd = new FormData(); fd.append('file', file);
      const res = await fetch('/api/upload', { method:'POST', body: fd }); const data = await res.json();
      if(!res.ok) throw new Error(data.error || 'Upload failed');
      setForm(f => f ? {...f, images:[data.url, ...f.images.slice(1)]} : f);
    } catch(e){ setUploadErr(e instanceof Error ? e.message : 'Upload failed'); } finally { setUploading(false); } };
  return (<AdminShell title="Products">
    <div className="flex flex-wrap gap-3 mb-4"><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search products..." className="border px-3 py-2 text-sm flex-1 min-w-[200px] bg-white" /><button onClick={()=>setForm({...EMPTY})} className="bg-black text-white px-5 py-2 text-sm font-semibold">+ Add Product</button></div>
    {form && <div className="bg-white border p-5 mb-5 grid md:grid-cols-2 gap-3 text-sm">
      <h2 className="font-semibold md:col-span-2">{form.id?'Edit Product':'Add Product'}</h2>
      <input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Product Name *" className="border px-3 py-2" />
      <input value={form.price} onChange={e=>setForm({...form,price:+e.target.value||0})} type="number" placeholder="Price (PKR) *" className="border px-3 py-2" />
      <select value={form.category} onChange={e=>setForm({...form,category:e.target.value})} className="border px-3 py-2"><option value="men">Men</option><option value="women">Women</option><option value="kids">Kids</option><option value="fragrances">Fragrances</option><option value="accessories">Accessories</option></select>
      <input value={form.subCategory} onChange={e=>setForm({...form,subCategory:e.target.value})} placeholder="Type (e.g. Kurtas, Unstitched)" className="border px-3 py-2" />
      <input value={form.fabric} onChange={e=>setForm({...form,fabric:e.target.value})} placeholder="Fabric" className="border px-3 py-2" />
      <input value={form.stock} onChange={e=>setForm({...form,stock:+e.target.value||0})} type="number" placeholder="Stock" className="border px-3 py-2" />
      <input value={form.compareAt||''} onChange={e=>setForm({...form,compareAt:+e.target.value||undefined})} type="number" placeholder="Compare-at price (optional)" className="border px-3 py-2" />
      <input value={form.images[0]} onChange={e=>setForm({...form,images:[e.target.value,...form.images.slice(1)]})} placeholder="Image URL (Unsplash / Cloudinary)" className="border px-3 py-2" />
      <label className="border px-3 py-2 bg-stone-50 cursor-pointer">Upload image to Cloudinary<input type="file" accept="image/*" className="hidden" onChange={e=>{const f=e.target.files?.[0]; if(f) void onFile(f);}} /></label>
      {uploading && <p className="text-xs text-gray-500 flex items-center gap-1.5"><Spinner className="h-3 w-3" /> Uploading…</p>}{uploadErr && <p className="text-xs text-red-600 md:col-span-2">{uploadErr}</p>}
      <textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Description" className="border px-3 py-2 md:col-span-2" rows={3} />
      <div className="md:col-span-2 flex gap-3"><button disabled={saving} onClick={save} className="bg-gold text-white px-6 py-2.5 font-semibold disabled:opacity-60 flex items-center gap-2">{saving ? <><Spinner /> Saving…</> : 'Save Product'}</button><button onClick={()=>setForm(null)} className="border px-5 py-2.5">Cancel</button></div>
    </div>}
    <div className="bg-white border overflow-x-auto"><table className="w-full text-sm min-w-[700px]"><thead><tr className="bg-stone-100 text-left"><th className="p-3">Product</th><th className="p-3">Category</th><th className="p-3">Price</th><th className="p-3">Stock</th><th className="p-3">Actions</th></tr></thead>
    <tbody>{list.map(p=>(<tr key={p.id} className="border-t"><td className="p-3 font-medium">{p.name}<br/><span className="text-xs text-gray-400">{p.slug}</span></td><td className="p-3 capitalize">{p.category} / {p.subCategory}</td><td className="p-3">{formatPKR(p.price)}</td><td className="p-3">{p.stock}</td><td className="p-3 space-x-2"><button onClick={()=>setForm({...p})} className="underline">Edit</button><button onClick={()=>{if(confirm('Delete '+p.name+'?')) void deleteProduct(p.slug).catch(e=>alert('Could not delete from Firestore: ' + (e instanceof Error ? e.message : e)));}} className="text-red-600 underline">Delete</button></td></tr>))}</tbody></table>
    {list.length===0 && <p className="p-5 text-gray-500">No products found.</p>}</div>
  </AdminShell>);
}
