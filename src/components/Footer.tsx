
'use client';
import Link from 'next/link'; import { useState } from 'react'; import { Phone, Mail, MessageCircle, Check } from 'lucide-react'; import Spinner from './Spinner'; import { useStore } from '@/context/StoreContext';
export default function Footer(){
  const { settings } = useStore(); const [email,setEmail]=useState(''); const [done,setDone]=useState(false); const [joining,setJoining]=useState(false);
  return (<footer className="bg-black text-white mt-16">
    <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
      <div><h4 className="font-serif text-2xl mb-3">Muqeet<span className="text-gold">Ecom</span></h4><p className="text-sm text-gray-300">Demo fashion store inspired by a Pakistani eastern-wear layout. Men, women &amp; kids — unstitched, ready to wear, fragrances &amp; accessories.</p><p className="text-sm text-gray-300 mt-3 space-y-1"><span className="flex items-center gap-2"><Phone className="h-4 w-4 shrink-0" /> {settings.phone}</span><span className="flex items-center gap-2"><Mail className="h-4 w-4 shrink-0" /> {settings.email}</span><span className="flex items-center gap-2"><MessageCircle className="h-4 w-4 shrink-0" /> WhatsApp: {settings.whatsapp}</span></p></div>
      <div><h5 className="font-semibold mb-3">Shop</h5><ul className="space-y-2 text-sm text-gray-300">{[['New In','/collections/new-in'],['Men','/collections/men'],['Women','/collections/women'],['Kids','/collections/kids'],['Fragrances','/collections/fragrances'],['Sale','/collections/sale']].map(([l,h])=><li key={l}><Link href={h} className="hover:text-gold">{l}</Link></li>)}</ul></div>
      <div><h5 className="font-semibold mb-3">Help</h5><ul className="space-y-2 text-sm text-gray-300">{[['Shipping Policy','/pages/shipping'],['Returns & Exchanges','/pages/returns'],['FAQs','/pages/faqs'],['Contact Us','/pages/contact'],['Store Locator','/pages/store-locator'],['Track Order','/account']].map(([l,h])=><li key={l}><Link href={h} className="hover:text-gold">{l}</Link></li>)}</ul></div>
      <div><h5 className="font-semibold mb-3">Newsletter</h5><p className="text-sm text-gray-300 mb-3">Get new arrivals &amp; sale alerts.</p>
        {done ? <p className="text-gold text-sm flex items-center gap-1.5"><Check className="h-4 w-4" /> Subscribed — thank you!</p> : <form onSubmit={e=>{e.preventDefault(); if(!email) return; setJoining(true); setTimeout(()=>{ setDone(true); setJoining(false); }, 600);}} className="flex"><input value={email} onChange={e=>setEmail(e.target.value)} type="email" required placeholder="Your email" className="flex-1 px-3 py-2 text-sm text-black outline-none" /><button disabled={joining} className="bg-gold px-4 text-sm font-semibold disabled:opacity-60 flex items-center gap-1.5">{joining ? <Spinner className="h-3 w-3" /> : 'Join'}</button></form>}
        <p className="text-xs text-gray-400 mt-4">We accept: COD • JazzCash • Easypaisa • Bank Transfer • Debit / Credit Cards</p>
        <p className="text-xs text-gray-400 mt-2">Follow: Instagram • Facebook • TikTok • YouTube</p></div>
    </div>
    <div className="border-t border-gray-800 py-4 text-center text-xs text-gray-400 px-4">© 2026 {settings.storeName} — Demo Store. Not affiliated with Junaid Jamshed. All products &amp; images are sample/demo content.</div>
  </footer>);
}
