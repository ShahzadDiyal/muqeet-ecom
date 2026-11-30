'use client';
import Link from 'next/link'; import { useState } from 'react'; import { Phone, Mail, MessageCircle, Check, Camera, Share2, Play, Music2 } from 'lucide-react'; import Spinner from './Spinner'; import { useStore } from '@/context/StoreContext';
import { subscribeNewsletter } from '@/lib/firestore';
export default function Footer(){
  const { settings } = useStore(); const [email,setEmail]=useState(''); const [done,setDone]=useState(false); const [joining,setJoining]=useState(false); const [err,setErr]=useState('');
  // Lucide has no brand icons, so socials use generic Lucide icons + labels.
  const socials = [
    { url: settings.instagram || '', label: 'Instagram', Icon: Camera },
    { url: settings.facebook || '', label: 'Facebook', Icon: Share2 },
    { url: settings.tiktok || '', label: 'TikTok', Icon: Music2 },
    { url: settings.youtube || '', label: 'YouTube', Icon: Play },
  ].filter((s) => s.url);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr('');
    if (!email) return;
    setJoining(true);
    try { await subscribeNewsletter(email); setDone(true); }
    catch (e2) { setErr(e2 instanceof Error ? e2.message : 'Could not subscribe. Please try again.'); }
    finally { setJoining(false); }
  };
  return (<footer className="bg-branddark text-white mt-16">
    <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
      <div><h4 className="font-serif text-2xl mb-3">{settings.storeName}</h4><p className="text-sm text-gray-300">{settings.storeName} is a Pakistani fashion store — unstitched fabrics, ready-to-wear kurtas, co-ords, formals, fragrances and accessories for men, women and kids.</p><p className="text-sm text-gray-300 mt-3 space-y-1"><span className="flex items-center gap-2"><Phone className="h-4 w-4 shrink-0" /> {settings.phone}</span><span className="flex items-center gap-2"><Mail className="h-4 w-4 shrink-0" /> {settings.email}</span><span className="flex items-center gap-2"><MessageCircle className="h-4 w-4 shrink-0" /> WhatsApp: {settings.whatsapp}</span></p>
        {socials.length > 0 && <div className="flex gap-3 mt-4">{socials.map(({ url, label, Icon }) => (<a key={label} href={url} target="_blank" rel="noopener noreferrer" aria-label={label} className="hover:text-gold"><Icon className="h-5 w-5" /></a>))}</div>}
      </div>
      <div><h5 className="font-semibold mb-3">Shop</h5><ul className="space-y-2 text-sm text-gray-300">{[['New In','/collections/new-in'],['Men','/collections/men'],['Women','/collections/women'],['Kids','/collections/kids'],['Fragrances','/collections/fragrances'],['Sale','/collections/sale']].map(([l,h])=><li key={l}><Link href={h} className="hover:text-gold">{l}</Link></li>)}</ul></div>
      <div><h5 className="font-semibold mb-3">Help</h5><ul className="space-y-2 text-sm text-gray-300">{[['About Us','/pages/about'],['Shipping Policy','/pages/shipping'],['Returns & Exchanges','/pages/returns'],['FAQs','/pages/faqs'],['Contact Us','/contact'],['Store Locator','/pages/store-locator'],['My Orders','/account']].map(([l,h])=><li key={l}><Link href={h} className="hover:text-gold">{l}</Link></li>)}</ul></div>
      <div><h5 className="font-semibold mb-3">Newsletter</h5><p className="text-sm text-gray-300 mb-3">Get new arrivals &amp; sale alerts.</p>
        {done ? <p className="text-gold text-sm flex items-center gap-1.5"><Check className="h-4 w-4" /> Subscribed — thank you!</p> : <form onSubmit={submit} className="flex"><input value={email} onChange={e=>setEmail(e.target.value)} type="email" required placeholder="Your email" className="flex-1 min-w-0 px-3 py-2 text-sm text-black outline-none" /><button disabled={joining} className="bg-brand text-white px-4 text-sm font-semibold disabled:opacity-60 flex items-center gap-1.5">{joining ? <Spinner className="h-3 w-3" /> : 'Join'}</button></form>}
        {err && <p className="text-red-400 text-xs mt-2">{err}</p>}
        <p className="text-xs text-gray-400 mt-4">We accept: COD • JazzCash • Easypaisa • Bank Transfer • Debit / Credit Cards</p>
        {socials.length > 0 && <p className="text-xs text-gray-400 mt-2">Follow us: {socials.map((s) => s.label).join(' • ')}</p>}
      </div>
    </div>
    <div className="border-t border-white/10 py-4 text-center text-xs text-gray-400 px-4">© 2026 {settings.storeName} — Not affiliated with Junaid Jamshed.</div>
  </footer>);
}
