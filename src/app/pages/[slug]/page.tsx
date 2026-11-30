
'use client';
import { useParams } from 'next/navigation'; import Link from 'next/link'; import { STORES } from '@/data/products';
const PAGES: Record<string,{title:string; body:React.ReactNode}> = {
  about:{title:'About Us',body:<><p>MuqeetEcom is a demo fashion store inspired by Pakistani eastern-wear brands. We bring together unstitched fabrics, ready-to-wear kurtas, co-ords, formals, fragrances and accessories for men, women and kids — in one clean, easy-to-shop store.</p><p className="mt-3">This is a demonstration build with sample products and images. No real orders are processed.</p></>},
  shipping:{title:'Shipping Policy',body:<><ul className="list-disc pl-5 space-y-2"><li>Delivery across Pakistan in 3–5 working days.</li><li>Orders are processed in 1–2 working days after confirmation.</li><li>Free shipping on orders over Rs. 5,000, otherwise Rs. 250.</li><li>Tracking details are shared once your order is dispatched.</li><li>Please provide an accurate address and an active phone number.</li></ul></>},
  returns:{title:'Returns & Exchanges',body:<><ul className="list-disc pl-5 space-y-2"><li>7-day easy exchange on unused items with original tags and packaging.</li><li>Sale items can be exchanged for size only, subject to stock.</li><li>Fragrances, caps and jewelry are non-returnable for hygiene reasons.</li><li>Refund (where applicable) is issued to the original payment method within 7 working days.</li><li>Contact us on WhatsApp to start a return.</li></ul></>},
  faqs:{title:'FAQs',body:<><div className="space-y-4"><p><b>What payment methods do you accept?</b><br/>Cash on Delivery, JazzCash, Easypaisa, Bank Transfer and Debit/Credit Cards.</p><p><b>How long is delivery?</b><br/>3–5 working days across Pakistan.</p><p><b>How much fabric do I need?</b><br/>A standard shalwar kameez needs about 4.5 metres; tall sizes may need 5–5.5 metres.</p><p><b>Can I exchange my size?</b><br/>Yes, within 7 days — see Returns &amp; Exchanges.</p></div></>},
  contact:{title:'Contact Us',body:<><p>Phone: 042 111 000 111<br/>WhatsApp: 0300 1234567<br/>Email: hello@muqeetecom.pk<br/>Hours: Mon–Sat, 10am–8pm PKT</p><p className="mt-3">You can also message us on Instagram and Facebook, or visit any store listed on the Store Locator page.</p></>},
  'store-locator':{title:'Store Locator',body:<><p>Visit us in store — try fabrics, check sizes and shop in person.</p><div className="grid sm:grid-cols-2 gap-3 mt-4">{STORES.map(s=>(<div key={s.city} className="border p-4"><p className="font-semibold">{s.city} — {s.name}</p><p className="text-sm text-gray-600">{s.address}</p><p className="text-sm text-gray-600">{s.phone}</p></div>))}</div></>},
};
export default function InfoPage(){
  const { slug } = useParams() as { slug: string }; const p = PAGES[slug];
  if(!p) return <main className="max-w-3xl mx-auto px-4 py-20 text-center"><h1 className="font-serif text-3xl">Page not found</h1><Link href="/" className="underline">Go home</Link></main>;
  return <main className="max-w-3xl mx-auto px-4 py-10"><h1 className="font-serif text-3xl mb-5">{p.title}</h1><div className="text-gray-700 leading-relaxed text-[15px]">{p.body}</div></main>;
}
