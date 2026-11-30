'use client';
import { useMemo, useState } from 'react'; import AdminShell from '@/components/AdminShell';
import Pagination from '@/components/Pagination'; import Autocomplete, { type Suggestion } from '@/components/Autocomplete'; import { useStore } from '@/context/StoreContext'; import { Product, Colour, SizeOption, formatPKR, toSizeOptions } from '@/data/products'; import Spinner from '@/components/Spinner';
// All product fields are editable here and saved to Firestore — colours,
// sizes (with a price + stock per size), fabric, length, width, season and
// features. Rating/reviews are NOT editable: they come only from real reviews.
const EMPTY: Product = { id:'', slug:'', name:'', category:'men', subCategory:'Kurtas', price:4990, rating:0, reviews:0, colours:[{name:'Black',hex:'#111111'}], sizes:[{label:'S',price:4990,stock:10},{label:'M',price:4990,stock:10},{label:'L',price:4990,stock:10},{label:'XL',price:4990,stock:10}], fabric:'', length:'', width:'', season:'', description:'', features:[], shippingInfo:'', returnInfo:'', images:['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=900&auto=format&fit=crop'], stock:10, section:'new' };
const toOptions = (p: Product): SizeOption[] => toSizeOptions(p.sizes, p.price, p.stock);
const toOptionsFrom = (sizes: (string | SizeOption)[], price: number, stock: number): SizeOption[] => toSizeOptions(sizes, price, stock);
export default function AdminProducts(){
  const { products, saveProduct, deleteProduct } = useStore();
  const [uploading, setUploading] = useState(false); const [uploadErr, setUploadErr] = useState('');
  const [form,setForm]=useState<Product|null>(null); const [search,setSearch]=useState(''); const [saving,setSaving]=useState(false);
  const [catF,setCatF]=useState('All'); const [stockF,setStockF]=useState('All'); const [page,setPage]=useState(1); const [showSug,setShowSug]=useState(false);
  const list = useMemo(()=>products.filter(p=>(search===''||p.name.toLowerCase().includes(search.toLowerCase()))&&(catF==='All'||p.category===catF)&&(stockF==='All'||(stockF==='In Stock'&&p.stock>5)||(stockF==='Low Stock'&&p.stock>0&&p.stock<=5)||(stockF==='Out of Stock'&&p.stock<=0))),[products,search,catF,stockF]);
  const sug: Suggestion[] = search.trim().length < 2 ? [] : products.filter(p=>p.name.toLowerCase().includes(search.toLowerCase())).slice(0,6).map(p=>({ key:p.slug, label:p.name, sub:`${formatPKR(p.price)} — ${p.category}`, image:p.images[0] }));
  const PAGE_SIZE = 10; const pageList = list.slice((page-1)*PAGE_SIZE, page*PAGE_SIZE);
  const openForm = (p: Product) => setForm({ ...p, sizes: toOptions(p), colours: [...p.colours] });
  const save = async () => { if(!form) return;
    if(!form.name || !form.price){ alert('Name and price are required.'); return; }
    if(!form.id && !form.description.trim()){ alert('Add a description for this product — every product needs its own separate description.'); return; }
    if(!form.sizes.length){ alert('Add at least one size.'); return; }
    setSaving(true);
    try {
      const slug = form.id ? form.slug : form.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'') + '-' + Date.now().toString().slice(-4);
      // Base price = first size's price; stock = sum of per-size stock.
      const sizes = toOptionsFrom(form.sizes, form.price, form.stock);
      await saveProduct({...form, id: form.id || 'p'+Date.now(), slug, sizes, price: sizes[0]?.price ?? form.price, stock: sizes.reduce((a,s)=>a+(s.stock ?? 0),0) || form.stock});
      setForm(null);
    } catch(e){ alert('Could not save to Firestore: ' + (e instanceof Error ? e.message : e)); } finally { setSaving(false); } };
  const onFile = async (file: File) => { setUploading(true); setUploadErr('');
    try { const fd = new FormData(); fd.append('file', file);
      const res = await fetch('/api/upload', { method:'POST', body: fd }); const data = await res.json();
      if(!res.ok) throw new Error(data.error || 'Upload failed');
      setForm(f => f ? {...f, images:[data.url, ...f.images.slice(1)]} : f);
    } catch(e){ setUploadErr(e instanceof Error ? e.message : 'Upload failed'); } finally { setUploading(false); } };
  const sizes = form ? toOptionsFrom(form.sizes, form.price, form.stock) : [];
  const setSizes = (next: SizeOption[]) => setForm(f => f ? { ...f, sizes: next } : f);
  const setColours = (next: Colour[]) => setForm(f => f ? { ...f, colours: next } : f);
  return (<AdminShell title="Products">
    <div className="flex flex-wrap gap-3 mb-4"><div className="relative flex-1 min-w-[200px]"><input value={search} onChange={e=>{setSearch(e.target.value); setShowSug(true); setPage(1);}} onFocus={()=>setShowSug(true)} onBlur={()=>setTimeout(()=>setShowSug(false),150)} placeholder="Search products..." autoComplete="off" className="border px-3 py-2 text-sm w-full bg-white" /><Autocomplete suggestions={sug} visible={showSug} onSelect={(s)=>{ const found = products.find(p=>p.slug===s.key); setSearch(''); setShowSug(false); if(found) openForm(found); }} /></div><select value={catF} onChange={e=>{setCatF(e.target.value); setPage(1);}} className="border px-3 py-2 text-sm bg-white"><option value="All">All Categories</option><option value="men">Men</option><option value="women">Women</option><option value="kids">Kids</option></select><select value={stockF} onChange={e=>{setStockF(e.target.value); setPage(1);}} className="border px-3 py-2 text-sm bg-white"><option value="All">All Stock</option><option value="In Stock">In Stock</option><option value="Low Stock">Low Stock (≤5)</option><option value="Out of Stock">Out of Stock</option></select><button onClick={()=>setForm({...EMPTY, sizes:[...EMPTY.sizes]})} className="bg-brand text-white px-5 py-2 text-sm font-semibold">+ Add Product</button></div>
    {!form && <p className="text-sm text-gray-500 mb-3">{list.length} product(s)</p>}
    {form && <div className="bg-white border p-5 mb-5 grid md:grid-cols-2 gap-3 text-sm">
      <h2 className="font-semibold md:col-span-2">{form.id?'Edit Product':'Add Product'}</h2>
      <input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Product Name *" className="border px-3 py-2" />
      <input value={form.price} onChange={e=>setForm({...form,price:+e.target.value||0})} type="number" placeholder="Base Price (PKR) * — also the first size's price" className="border px-3 py-2" />
      <select value={form.category} onChange={e=>setForm({...form,category:e.target.value})} className="border px-3 py-2"><option value="men">Men</option><option value="women">Women</option><option value="kids">Kids</option></select>
      <input value={form.subCategory} onChange={e=>setForm({...form,subCategory:e.target.value})} placeholder="Type (e.g. Kurtas, Unstitched)" className="border px-3 py-2" />
      <input value={form.fabric} onChange={e=>setForm({...form,fabric:e.target.value})} placeholder="Fabric" className="border px-3 py-2" />
      <input value={form.stock} onChange={e=>setForm({...form,stock:+e.target.value||0})} type="number" placeholder="Total Stock" className="border px-3 py-2" />
      <input value={form.length} onChange={e=>setForm({...form,length:e.target.value})} placeholder="Length (e.g. 4.5 Meters)" className="border px-3 py-2" />
      <input value={form.width} onChange={e=>setForm({...form,width:e.target.value})} placeholder="Width (e.g. 54 Inches)" className="border px-3 py-2" />
      <input value={form.season} onChange={e=>setForm({...form,season:e.target.value})} placeholder="Season (e.g. Winter)" className="border px-3 py-2" />
      <input value={form.compareAt||''} onChange={e=>setForm({...form,compareAt:+e.target.value||undefined})} type="number" placeholder="Compare-at price (optional)" className="border px-3 py-2" />
      <input value={form.images[0]} onChange={e=>setForm({...form,images:[e.target.value,...form.images.slice(1)]})} placeholder="Image URL (Unsplash / Cloudinary)" className="border px-3 py-2" />
      <label className="border px-3 py-2 bg-stone-50 cursor-pointer">Upload image to Cloudinary<input type="file" accept="image/*" className="hidden" onChange={e=>{const f=e.target.files?.[0]; if(f) void onFile(f);}} /></label>
      {uploading && <p className="text-xs text-gray-500 flex items-center gap-1.5"><Spinner className="h-3 w-3" /> Uploading…</p>}{uploadErr && <p className="text-xs text-red-600 md:col-span-2">{uploadErr}</p>}
      <textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Description — separate for THIS product only *" className="border px-3 py-2 md:col-span-2" rows={3} />
      <textarea value={form.features.join(', ')} onChange={e=>setForm({...form,features:e.target.value.split(',').map(s=>s.trim()).filter(Boolean)})} placeholder="Features (comma-separated, e.g. Soft cotton, Straight fit)" className="border px-3 py-2 md:col-span-2" rows={2} />
      <div className="md:col-span-2 border p-3">
        <p className="font-semibold mb-1">Delivery &amp; Returns — per product</p>
        <p className="text-xs text-gray-500 mb-2">Leave empty to show the standard store shipping &amp; returns text. Fill it in only when THIS product is different.</p>
        <textarea value={form.shippingInfo || ''} onChange={e=>setForm({...form,shippingInfo:e.target.value})} placeholder="Shipping for this product (optional)" className="border px-3 py-2 w-full mb-2" rows={2} />
        <textarea value={form.returnInfo || ''} onChange={e=>setForm({...form,returnInfo:e.target.value})} placeholder="Returns for this product (optional)" className="border px-3 py-2 w-full" rows={2} />
      </div>
      <div className="md:col-span-2 border p-3">
        <p className="font-semibold mb-2">Colours</p>
        {form.colours.map((c,i)=>(<div key={i} className="flex gap-2 mb-2"><input value={c.name} onChange={e=>setColours(form.colours.map((x,j)=>j===i?{...x,name:e.target.value}:x))} placeholder="Colour name" className="border px-2 py-1.5 flex-1" /><input type="color" value={c.hex} onChange={e=>setColours(form.colours.map((x,j)=>j===i?{...x,hex:e.target.value}:x))} className="w-10 h-9 border" /><input value={c.hex} onChange={e=>setColours(form.colours.map((x,j)=>j===i?{...x,hex:e.target.value}:x))} placeholder="#111111" className="border px-2 py-1.5 w-24" /><button type="button" onClick={()=>setColours(form.colours.filter((_,j)=>j!==i))} className="text-red-600 underline text-xs">Remove</button></div>))}
        <button type="button" onClick={()=>setColours([...form.colours,{name:'',hex:'#111111'}])} className="border px-3 py-1.5 text-xs">+ Add Colour</button>
      </div>
      <div className="md:col-span-2 border p-3">
        <p className="font-semibold mb-2">Sizes — price per size</p>
        {sizes.map((s,i)=>(<div key={i} className="flex flex-wrap gap-2 mb-2"><input value={s.label} onChange={e=>setSizes(sizes.map((x,j)=>j===i?{...x,label:e.target.value}:x))} placeholder="Size (e.g. M, 5M)" className="border px-2 py-1.5 w-28" /><input value={s.price} type="number" onChange={e=>setSizes(sizes.map((x,j)=>j===i?{...x,price:+e.target.value||0}:x))} placeholder="Price (PKR)" className="border px-2 py-1.5 w-28" /><input value={s.stock ?? ''} type="number" onChange={e=>setSizes(sizes.map((x,j)=>j===i?{...x,stock:+e.target.value||0}:x))} placeholder="Stock" className="border px-2 py-1.5 w-24" /><button type="button" onClick={()=>setSizes(sizes.filter((_,j)=>j!==i))} className="text-red-600 underline text-xs">Remove</button></div>))}
        <button type="button" onClick={()=>setSizes([...sizes,{label:'',price:form.price,stock:form.stock}])} className="border px-3 py-1.5 text-xs">+ Add Size</button>
        <p className="text-xs text-gray-500 mt-2">Each size can have its own price — it is shown on the product page and charged in the cart. Total stock is the sum of the per-size stock.</p>
      </div>
      <div className="md:col-span-2 flex gap-3"><button disabled={saving} onClick={save} className="bg-brand text-white px-6 py-2.5 font-semibold disabled:opacity-60 flex items-center gap-2">{saving ? <><Spinner /> Saving…</> : 'Save Product'}</button><button onClick={()=>setForm(null)} className="border px-5 py-2.5">Cancel</button></div>
    </div>}
    {!form && <div className="bg-white border overflow-x-auto"><table className="w-full text-sm min-w-[700px]"><thead><tr className="bg-stone-100 text-left"><th className="p-3">Product</th><th className="p-3">Category</th><th className="p-3">Price</th><th className="p-3">Stock</th><th className="p-3">Rating</th><th className="p-3">Actions</th></tr></thead>
    <tbody>{pageList.map(p=>(<tr key={p.id} className="border-t"><td className="p-3 font-medium">{p.name}<br/><span className="text-xs text-gray-400">{p.slug}</span></td><td className="p-3 capitalize">{p.category} / {p.subCategory}</td><td className="p-3">{formatPKR(p.price)}</td><td className="p-3">{p.stock}</td><td className="p-3">{p.reviews > 0 ? `${p.rating} (${p.reviews})` : 'No reviews'}</td><td className="p-3 space-x-2"><button onClick={()=>openForm(p)} className="underline">Edit</button><button onClick={()=>{if(confirm('Delete '+p.name+'?')) void deleteProduct(p.slug).catch(e=>alert('Could not delete from Firestore: ' + (e instanceof Error ? e.message : e)));}} className="text-red-600 underline">Delete</button></td></tr>))}</tbody></table>
    {list.length===0 && <p className="p-5 text-gray-500">No products found.</p>}</div>}
    {!form && <Pagination total={list.length} pageSize={PAGE_SIZE} page={page} onPage={setPage} />}
  </AdminShell>);
}
