
'use client';
import { Suspense } from 'react'; import { useSearchParams } from 'next/navigation'; import Link from 'next/link';
function Inner(){ const n = useSearchParams().get('order')||'JS-1001';
  return (<main className="max-w-2xl mx-auto px-4 py-20 text-center"><div className="text-6xl">✓</div><h1 className="font-serif text-3xl mt-4">Thank You! Order Placed</h1>
  <p className="text-gray-600 mt-2">Your order number is <b className="text-black">{n}</b>.<br/>We will call you shortly to confirm. Delivery in 3–5 working days.</p>
  <p className="text-sm text-gray-500 mt-3">A confirmation has been saved in your browser (demo — orders are stored in localStorage).</p>
  <div className="flex justify-center gap-3 mt-6"><Link href="/collections/new-in" className="bg-black text-white px-6 py-3">Continue Shopping</Link><Link href="/account" className="border px-6 py-3">View My Orders</Link></div></main>); }
export default function Success(){ return <Suspense fallback={<div className="p-10 text-center">Loading...</div>}><Inner /></Suspense>; }
