'use client';
import { useParams, useRouter } from 'next/navigation'; import Image from 'next/image'; import { useEffect, useState } from 'react';
import { Star, Heart, Minus, Plus } from 'lucide-react';
import { Skeleton, TextSkeleton } from '@/components/Skeleton'; import Spinner from '@/components/Spinner';
import { formatPKR, getSizeLabel, getSizePrice, getSizeStock } from '@/data/products'; import ProductCard from '@/components/ProductCard'; import { useStore } from '@/context/StoreContext';
import { getReviews, addReview, getPage, type Review } from '@/lib/firestore';

export default function ProductPage(){
  const { slug } = useParams() as { slug: string }; const router = useRouter();
  const { products, addToCart, toggleWishlist, wishlist, setCartOpen, dataLoading, settings, refreshFromFirestore } = useStore();
  const [adding, setAdding] = useState(false);
  const p = products.find(x=>x.slug===slug);
  const [img,setImg]=useState(0); const [size,setSize]=useState(''); const [colour,setColour]=useState(''); const [qty,setQty]=useState(1); const [tab,setTab]=useState('desc');
  const [reviews,setReviews]=useState<Review[]>([]); const [reviewsLoading,setReviewsLoading]=useState(true);
  const [shipPage,setShipPage]=useState<{title:string;body:string}|null>(null); const [retPage,setRetPage]=useState<{title:string;body:string}|null>(null); const [deliveryLoading,setDeliveryLoading]=useState(false);
  const [revName,setRevName]=useState(''); const [revRating,setRevRating]=useState(5); const [revComment,setRevComment]=useState(''); const [revBusy,setRevBusy]=useState(false); const [revErr,setRevErr]=useState(''); const [revDone,setRevDone]=useState(false);

  useEffect(() => {
    if (!slug) return;
    let on = true;
    setReviewsLoading(true);
    void getReviews(slug).then((r) => { if (on) { setReviews(r); setReviewsLoading(false); } });
    return () => { on = false; };
  }, [slug]);

  useEffect(() => {
    if (tab !== 'delivery') return;
    let on = true; setDeliveryLoading(true);
    void Promise.all([getPage('shipping'), getPage('returns')]).then(([s, r]) => { if (on) { setShipPage(s); setRetPage(r); setDeliveryLoading(false); } });
    return () => { on = false; };
  }, [tab]);

  if(!p && dataLoading) return <main className="max-w-7xl mx-auto px-4 py-8 grid md:grid-cols-2 gap-8"><Skeleton className="aspect-[3/4] w-full" /><div><Skeleton className="h-8 w-3/4" /><div className="mt-4"><TextSkeleton lines={4} /></div><Skeleton className="h-11 w-full mt-6" /><Skeleton className="h-11 w-full mt-3" /></div></main>;
  if(!p) return <main className="max-w-7xl mx-auto px-4 py-20 text-center"><h1 className="font-serif text-3xl">Product not found</h1><p className="text-gray-500 mt-2">This product may have been removed.</p></main>;

  const sizeOptions = p.sizes.map(getSizeLabel);
  const selSize = size || sizeOptions[0];
  const selColour = colour || p.colours[0]?.name || '';
  // Live price + stock for the SELECTED size (DB per-size price, base price if none).
  const selPrice = getSizePrice(p, selSize);
  const selStock = getSizeStock(p, selSize) ?? p.stock;
  const outOfStock = selStock <= 0;
  // Real rating: computed live from the reviews collection, never the seeded value.
  const reviewCount = reviews.length;
  const avgRating = reviewCount ? Math.round((reviews.reduce((a, r) => a + (r.rating || 0), 0) / reviewCount) * 10) / 10 : 0;
  const pricedProduct = { ...p, price: selPrice };
  const related = products.filter(x=>x.category===p.category && x.slug!==p.slug).slice(0,4);

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault(); setRevErr(''); setRevDone(false);
    if (!revName.trim() || !revComment.trim()) { setRevErr('Please enter your name and a comment.'); return; }
    setRevBusy(true);
    try {
      await addReview({ productSlug: p.slug, name: revName.trim(), rating: revRating, comment: revComment.trim() });
      const fresh = await getReviews(p.slug, true);
      setReviews(fresh); setRevComment(''); setRevDone(true);
      void refreshFromFirestore(true);
    } catch (err) { setRevErr(err instanceof Error ? err.message : 'Could not save your review.'); }
    finally { setRevBusy(false); }
  };

  return (<main className="max-w-7xl mx-auto px-4 py-8">
    <p className="text-xs text-gray-500 mb-4">Home / {p.category} / {p.subCategory} / {p.name}</p>
    <div className="grid md:grid-cols-2 gap-8">
      <div><div className="relative aspect-[3/4] bg-stone-100 overflow-hidden">{p.images[img] ? <Image src={p.images[img]} alt={p.name} fill className="object-cover" priority /> : <p className="absolute inset-0 flex items-center justify-center text-gray-400 text-sm">No image yet</p>}</div>
        <div className="flex gap-2 mt-2 overflow-x-auto">{p.images.map((im,i)=>(<button key={i} onClick={()=>setImg(i)} className={`relative w-20 h-24 border shrink-0 ${img===i?'border-brand':'border-gray-200'}`}><Image src={im} alt="" fill className="object-cover" /></button>))}</div></div>
      <div>
        <h1 className="font-serif text-2xl md:text-3xl">{p.name}</h1>
        <p className="text-sm text-gray-500 mt-1 flex items-center gap-1 flex-wrap">
          {reviewsLoading ? <span className="text-gray-400">Loading reviews…</span>
            : reviewCount > 0 ? <><Star className="h-4 w-4" fill="currentColor" /> {avgRating} ({reviewCount} review{reviewCount === 1 ? '' : 's'})</>
            : <span>No reviews yet</span>}
          <span>•</span>
          {outOfStock ? <span className="text-red-600 font-semibold">Out of Stock</span> : <span>In Stock ({selStock} left)</span>}
        </p>
        <p className="text-2xl font-bold mt-3">{formatPKR(selPrice)} {p.compareAt && selPrice < p.compareAt && <span className="text-gray-400 line-through text-lg font-normal">{formatPKR(p.compareAt)}</span>} {p.compareAt && selPrice < p.compareAt && <span className="text-red-600 text-sm ml-2">Save {formatPKR(p.compareAt-selPrice)}</span>}</p>
        <p className="text-xs text-gray-500 mt-1">Tax included. Shipping calculated at checkout.</p>
        <div className="mt-5"><p className="text-sm font-semibold mb-2">Colour: {selColour}</p><div className="flex gap-2">{p.colours.map(c=>(<button key={c.name} onClick={()=>setColour(c.name)} title={c.name} aria-label={c.name} className={`w-8 h-8 rounded-full border-2 ${selColour===c.name?'border-black':'border-gray-300'}`} style={{background:c.hex}} />))}</div></div>
        <div className="mt-5"><p className="text-sm font-semibold mb-2">Size: {selSize}</p><div className="flex flex-wrap gap-2">{sizeOptions.map((s)=>(<button key={s} onClick={()=>setSize(s)} className={`border px-4 py-2 text-sm ${selSize===s?'bg-brand text-white':'hover:border-black'}`}>{s}<span className="block text-xs opacity-70">{formatPKR(getSizePrice(p, s))}</span></button>))}</div></div>
        <div className="flex flex-wrap items-center gap-3 mt-6">
          <div className="flex border"><button onClick={()=>setQty(Math.max(1,qty-1))} className="px-3 py-2 flex items-center" aria-label="Decrease quantity"><Minus className="h-4 w-4" /></button><span className="px-3 py-2">{qty}</span><button onClick={()=>setQty(Math.min(selStock || 99, qty+1))} className="px-3 py-2 flex items-center" aria-label="Increase quantity"><Plus className="h-4 w-4" /></button></div>
          <button disabled={adding || outOfStock} onClick={()=>{setAdding(true); addToCart(pricedProduct, selSize, selColour, qty); setTimeout(()=>setAdding(false), 600);}} className="flex-1 bg-brand text-white py-3 font-semibold disabled:opacity-60 flex items-center justify-center gap-2">{adding ? <><Spinner /> Adding…</> : outOfStock ? 'Out of Stock' : 'Add to Cart'}</button>
          <button onClick={()=>toggleWishlist(p.slug)} className="border px-4 py-3 flex items-center justify-center" aria-label="wishlist"><Heart className="h-5 w-5" fill={wishlist.includes(p.slug) ? 'currentColor' : 'none'} /></button>
        </div>
        <button disabled={adding || outOfStock} onClick={()=>{setAdding(true); addToCart(pricedProduct, selSize, selColour, qty); setCartOpen(false); router.push('/checkout');}} className="w-full bg-brand text-white py-3 font-semibold mt-3 disabled:opacity-60 flex items-center justify-center gap-2">{adding ? <><Spinner /> Please wait…</> : outOfStock ? 'Out of Stock' : 'Buy Now'}</button>
        <div className="border-t mt-6">
          {[['desc','Description'],['details','Fabric Details'],['delivery','Delivery & Returns']].map(([k,l])=>(<button key={k} onClick={()=>setTab(k)} className={`py-3 px-3 text-sm font-semibold border-b-2 ${tab===k?'border-brand text-black':'border-transparent text-gray-500'}`}>{l}</button>))}
          <div className="py-4 text-sm text-gray-700 leading-relaxed">
            {tab==='desc' && <>{p.description ? <p>{p.description}</p> : <p className="text-gray-500">No description for this product yet — add one in Admin → Products.</p>}{p.features.length > 0 && <ul className="list-disc pl-5 mt-3 space-y-1">{p.features.map(f=><li key={f}>{f}</li>)}</ul>}</>}
            {tab==='details' && (<ul className="space-y-2">{p.fabric && <li><b>Fabric:</b> {p.fabric}</li>}{p.length && <li><b>Length:</b> {p.length}</li>}{p.width && <li><b>Width:</b> {p.width}</li>}{p.season && <li><b>Season:</b> {p.season}</li>}<li><b>Category:</b> {p.category} / {p.subCategory}</li>{!p.fabric && !p.length && !p.width && !p.season && <li className="text-gray-500">No fabric details added for this product yet — add them in Admin → Products.</li>}</ul>)}
            {tab==='delivery' && (deliveryLoading ? <TextSkeleton lines={4} /> : <div className="space-y-4">
              {p.shippingInfo ? <div><h3 className="font-semibold text-black">Shipping — this product</h3><p className="whitespace-pre-line mt-1">{p.shippingInfo}</p></div> : <><p>Delivery fee: <b>{formatPKR(settings.deliveryFee)}</b>{settings.freeAbove > 0 ? <> — free shipping on orders over <b>{formatPKR(settings.freeAbove)}</b></> : null}. Cash on Delivery available across Pakistan.</p>
              {shipPage && <div><h3 className="font-semibold text-black">{shipPage.title}</h3><p className="whitespace-pre-line mt-1">{shipPage.body}</p></div>}</>}
              {p.returnInfo ? <div><h3 className="font-semibold text-black">Returns — this product</h3><p className="whitespace-pre-line mt-1">{p.returnInfo}</p></div> : retPage && <div><h3 className="font-semibold text-black">{retPage.title}</h3><p className="whitespace-pre-line mt-1">{retPage.body}</p></div>}
              {!shipPage && !retPage && <p className="text-gray-500">Delivery and returns details are not in the database yet.</p>}
            </div>)}
          </div>
        </div>
      </div>
    </div>
    <section className="mt-14"><h2 className="font-serif text-2xl mb-5">You May Also Like</h2><div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">{related.map(x=><ProductCard key={x.id} p={x} />)}</div></section>
    <section className="mt-14 max-w-3xl">
      <h2 className="font-serif text-2xl mb-1">Customer Reviews</h2>
      {reviewsLoading ? <div className="mt-4"><TextSkeleton lines={3} /></div>
        : reviewCount === 0 ? <p className="text-gray-500 text-sm mt-2">No reviews yet — be the first to review this product.</p>
        : <div className="mt-4 space-y-4">{reviews.map((r) => (<div key={r.id || r.createdAt} className="border p-4">
            <div className="flex items-center gap-1 flex-wrap"><span className="flex">{[1,2,3,4,5].map((n) => (<Star key={n} className="h-4 w-4" fill={n <= r.rating ? 'currentColor' : 'none'} />))}</span><b className="text-sm ml-1">{r.name}</b><span className="text-xs text-gray-400">{new Date(r.createdAt).toLocaleDateString()}</span></div>
            <p className="text-sm text-gray-700 mt-2 whitespace-pre-line">{r.comment}</p>
          </div>))}</div>}
      <form onSubmit={submitReview} className="border p-5 mt-6 space-y-3">
        <h3 className="font-semibold">Write a review</h3>
        <input value={revName} onChange={(e) => setRevName(e.target.value)} placeholder="Your name" className="w-full border px-3 py-2.5 text-sm" required />
        <div className="flex items-center gap-1"><span className="text-sm mr-1">Rating:</span>{[1,2,3,4,5].map((n) => (<button key={n} type="button" onClick={() => setRevRating(n)} aria-label={`${n} star${n > 1 ? 's' : ''}`}><Star className="h-6 w-6" fill={n <= revRating ? 'currentColor' : 'none'} /></button>))}<span className="text-sm text-gray-500 ml-1">{revRating} / 5</span></div>
        <textarea value={revComment} onChange={(e) => setRevComment(e.target.value)} placeholder="Share your experience with this product…" className="w-full border px-3 py-2.5 text-sm" rows={3} required />
        {revErr && <p className="text-red-600 text-sm">{revErr}</p>}
        {revDone && <p className="text-green-700 text-sm">Thank you — your review was saved.</p>}
        <button disabled={revBusy} className="bg-brand text-white px-6 py-2.5 font-semibold text-sm disabled:opacity-60 flex items-center gap-2">{revBusy ? <><Spinner /> Saving…</> : 'Submit Review'}</button>
      </form>
    </section>
  </main>);
}
