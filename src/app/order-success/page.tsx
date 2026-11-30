
'use client';
import { Suspense } from 'react'; import { useSearchParams } from 'next/navigation'; import Link from 'next/link'; import { CheckCircle2 } from 'lucide-react'; import { Skeleton, TextSkeleton } from '@/components/Skeleton';
function Inner(){ const n = useSearchParams().get('order')||'JS-1001';
  return (<main className="max-w-2xl mx-auto px-4 py-20 text-center"><CheckCircle2 className="h-16 w-16 text-green-600 mx-auto" /><h1 className="font-serif text-3xl mt-4">Thank You! Order Placed</h1>
  <p className="text-gray-600 mt-2">Your order number is <b className="text-black">{n}</b>.<br/>We will call you shortly to confirm. Delivery in 3–5 working days.</p>
  <p className="text-sm text-gray-500 mt-3">Your order is saved in Firestore (and in your browser as a backup).</p>
  <div className="flex justify-center gap-3 mt-6"><Link href="/collections/new-in" className="bg-brand text-white px-6 py-3">Continue Shopping</Link><Link href="/account" className="border px-6 py-3">View My Orders</Link></div></main>); }
export default function Success(){ return <Suspense fallback={<main className="max-w-2xl mx-auto px-4 py-20"><Skeleton className="h-16 w-16 rounded-full mx-auto" /><Skeleton className="h-8 w-1/2 mx-auto mt-4" /><div className="mt-4"><TextSkeleton lines={3} /></div></main>}><Inner /></Suspense>; }
