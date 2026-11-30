'use client';
import { useParams } from 'next/navigation'; import Link from 'next/link'; import { useEffect, useState } from 'react';
import { getPage } from '@/lib/firestore'; import { useStore } from '@/context/StoreContext'; import { Skeleton, TextSkeleton } from '@/components/Skeleton';
// LIVE DB ONLY: page title/body come from Firestore `pages/{slug}`.
// Store Locator lists live Firestore `stores`. No hardcoded page text.
export default function InfoPage(){
  const { slug } = useParams() as { slug: string };
  const { stores } = useStore();
  const [page, setPage] = useState<{ title: string; body: string } | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { let on = true; setLoading(true); void getPage(slug).then((d) => { if (on) { setPage(d); setLoading(false); } }); return () => { on = false; }; }, [slug]);
  if (loading) return <main className="max-w-3xl mx-auto px-4 py-10"><Skeleton className="h-8 w-1/2 mb-5" /><TextSkeleton lines={5} /></main>;
  if (!page) return <main className="max-w-3xl mx-auto px-4 py-20 text-center"><h1 className="font-serif text-3xl">Page not found</h1><p className="text-gray-500 mt-2">This page is not in the live database yet.</p><Link href="/" className="underline">Go home</Link></main>;
  return <main className="max-w-3xl mx-auto px-4 py-10"><h1 className="font-serif text-3xl mb-5">{page.title}</h1><div className="text-gray-700 leading-relaxed text-[15px] whitespace-pre-line">{page.body}</div>{slug === 'store-locator' && (<div className="grid sm:grid-cols-2 gap-3 mt-6">{stores.length === 0 ? <p className="text-gray-500 text-sm">No stores in the live database yet.</p> : stores.map((s) => (<div key={s.city} className="border p-4"><p className="font-semibold">{s.city} — {s.name}</p><p className="text-sm text-gray-600">{s.address}</p><p className="text-sm text-gray-600">{s.phone}</p></div>))}</div>)}</main>;
}
