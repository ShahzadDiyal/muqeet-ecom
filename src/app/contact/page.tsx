'use client';
import { useState } from 'react';
import { Phone, Mail, MessageCircle, MapPin, CheckCircle2 } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { db } from '@/lib/firebase';
import { collection, addDoc } from 'firebase/firestore';
import Spinner from '@/components/Spinner';
import { Skeleton } from '@/components/Skeleton';

const MAP_SRC = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d26611.59083626406!2d73.1343203108398!3d33.51571380000001!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x38dff36458d83fc9%3A0xc04ccd2fe8947bf4!2sNuva%20Hotel!5e0!3m2!1sen!2s!4v1796052803809!5m2!1sen!2s';

export default function ContactPage() {
  const { settings, stores, dataLoading } = useStore();
  const [name, setName] = useState(''); const [email, setEmail] = useState('');
  const [phone, setPhone] = useState(''); const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false); const [sent, setSent] = useState(false);
  const [err, setErr] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(''); setSending(true);
    try {
      if (!db) throw new Error('Firebase is not configured yet.');
      await addDoc(collection(db, 'messages'), {
        name, email, phone, subject, message,
        createdAt: new Date().toISOString(), read: false,
      });
      setSent(true);
      setName(''); setEmail(''); setPhone(''); setSubject(''); setMessage('');
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : 'Could not send your message. Please try again.');
    } finally { setSending(false); }
  };

  return (<main>
    <section className="max-w-7xl mx-auto px-4 py-10">
      <h1 className="font-serif text-3xl md:text-4xl text-center">Contact Us</h1>
      <p className="text-center text-gray-500 text-sm mt-2">Questions about an order, a product, or a store visit? Reach out — we reply as soon as we can.</p>

      {/* All details — from live settings / stores, never hardcoded */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
        {dataLoading ? (
          <><Skeleton className="h-24 w-full" /><Skeleton className="h-24 w-full" /><Skeleton className="h-24 w-full" /><Skeleton className="h-24 w-full" /></>
        ) : (<>
          <a href={`tel:${settings.phone}`} className="border p-5 block hover:border-brand"><Phone className="h-6 w-6" /><p className="font-semibold mt-2">Call Us</p><p className="text-sm text-gray-600 mt-1">{settings.phone}</p></a>
          <a href={`https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer" className="border p-5 block hover:border-brand"><MessageCircle className="h-6 w-6" /><p className="font-semibold mt-2">WhatsApp</p><p className="text-sm text-gray-600 mt-1">{settings.whatsapp}</p></a>
          <a href={`mailto:${settings.email}`} className="border p-5 block hover:border-brand"><Mail className="h-6 w-6" /><p className="font-semibold mt-2">Email</p><p className="text-sm text-gray-600 mt-1 break-words">{settings.email}</p></a>
          <div className="border p-5"><MapPin className="h-6 w-6" /><p className="font-semibold mt-2">Visit a Store</p><p className="text-sm text-gray-600 mt-1">{stores[0] ? `${stores[0].name}, ${stores[0].address}, ${stores[0].city}` : 'See our stores below'}</p></div>
        </>)}
      </div>

      {/* Stores */}
      {!dataLoading && stores.length > 0 && (
        <div className="mt-8">
          <h2 className="font-serif text-2xl mb-3">Our Stores</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {stores.map(s => (
              <div key={s.city} className="border p-4">
                <p className="font-semibold">{s.city} — {s.name}</p>
                <p className="text-sm text-gray-600 mt-1">{s.address}</p>
                {s.phone && <p className="text-sm text-gray-600 mt-1">{s.phone}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Contact form — saves to Firestore `messages` */}
      <div className="mt-10 grid md:grid-cols-5 gap-8">
        <div className="md:col-span-2">
          <h2 className="font-serif text-2xl">Send Us a Message</h2>
          <p className="text-sm text-gray-600 mt-2">Fill in the form and we will get back to you by email or phone. For order questions, please include your order number in the message.</p>
          <p className="text-sm text-gray-600 mt-4"><b>Store:</b> {settings.storeName}</p>
          <p className="text-sm text-gray-600"><b>Phone:</b> {settings.phone}</p>
          <p className="text-sm text-gray-600"><b>Email:</b> {settings.email}</p>
        </div>
        <div className="md:col-span-3">
          {sent ? (
            <p className="border border-green-200 bg-green-50 text-green-800 p-5 flex items-center gap-2"><CheckCircle2 className="h-5 w-5 shrink-0" /> Thank you — your message has been sent. We will reply soon.</p>
          ) : (
            <form onSubmit={submit} className="border p-5 space-y-3">
              <div className="grid sm:grid-cols-2 gap-3">
                <input value={name} onChange={e => setName(e.target.value)} placeholder="Your Name *" className="border px-3 py-2.5 text-sm w-full" required />
                <input value={email} onChange={e => setEmail(e.target.value)} type="email" placeholder="Email *" className="border px-3 py-2.5 text-sm w-full" required />
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <input value={phone} onChange={e => setPhone(e.target.value)} type="tel" placeholder="Phone" className="border px-3 py-2.5 text-sm w-full" />
                <input value={subject} onChange={e => setSubject(e.target.value)} placeholder="Subject" className="border px-3 py-2.5 text-sm w-full" />
              </div>
              <textarea value={message} onChange={e => setMessage(e.target.value)} placeholder="Your message * (include your order number for order questions)" rows={5} className="border px-3 py-2.5 text-sm w-full" required />
              {err && <p className="text-red-600 text-sm">{err}</p>}
              <button disabled={sending} className="bg-brand text-white px-6 py-3 font-semibold text-sm disabled:opacity-60 flex items-center gap-2">
                {sending ? <><Spinner /> Sending…</> : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>

    {/* Full-width map */}
    <section className="w-full">
      <iframe
        src={MAP_SRC}
        className="w-full h-[450px] block"
        style={{ border: 0 }}
        allowFullScreen
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        title="MuqeetEcom store location map"
      />
    </section>
  </main>);
}
