
'use client';
import { useRouter } from 'next/navigation'; import { useState } from 'react'; import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import Spinner from '@/components/Spinner';
import { useStore } from '@/context/StoreContext'; import { formatPKR } from '@/data/products';
const PAYMENTS = [
  { id:'COD', label:'Cash on Delivery (COD)', desc:'Pay in cash when your order arrives.' },
  { id:'JazzCash', label:'JazzCash (Manual)', desc:'Send to our JazzCash number, enter Transaction ID below.' },
  { id:'Easypaisa', label:'Easypaisa (Manual)', desc:'Send to our Easypaisa number, enter Transaction ID below.' },
  { id:'Bank Transfer', label:'Bank Transfer', desc:'Transfer to our bank account, enter Transaction ID below.' },
  { id:'Card', label:'Debit / Credit Card', desc:'Pay online via secure gateway (demo — no real charge in this demo).' },
];
export default function Checkout(){
  const { cart, cartTotal, settings, placeOrder } = useStore(); const router = useRouter();
  const [step,setStep]=useState(1);
  const [f,setF]=useState({name:'',email:'',phone:'',address:'',city:'Lahore',notes:''});
  const [pay,setPay]=useState('COD'); const [tid,setTid]=useState(''); const [placing,setPlacing]=useState(false);
  const shipping = cartTotal>=settings.freeAbove||cartTotal===0?0:settings.deliveryFee;
  const total = cartTotal+shipping;
  if(cart.length===0) return <main className="max-w-3xl mx-auto px-4 py-20 text-center"><h1 className="font-serif text-3xl">Nothing to checkout</h1><Link href="/collections/new-in" className="inline-block mt-5 bg-brand text-white px-6 py-3">Shop Now</Link></main>;
  const valid1 = f.name && f.phone.length>=10 && f.address && f.city;
  const submit = () => {
    if(pay!=='COD' && pay!=='Card' && !tid){ alert('Please enter your Transaction ID for '+pay); return; }
    setPlacing(true);
    const o = placeOrder({ customer:f.name, phone:f.phone, city:f.city, address:f.address, items:cart, total, payment: pay + (tid?` (TID: ${tid})`:'' ) });
    router.push(`/order-success?order=${o.number}`);
  };
  const input = (k: 'name'|'email'|'phone'|'address'|'city'|'notes') => ({ value: f[k], onChange:(e: React.ChangeEvent<HTMLInputElement>)=>setF({...f,[k]:e.target.value}), className:'w-full border px-3 py-2.5 text-sm outline-none focus:border-brand', required:true });
  return (<main className="max-w-7xl mx-auto px-4 py-8 grid md:grid-cols-[1fr_360px] gap-8">
    <div>
      <h1 className="font-serif text-3xl mb-2">Checkout</h1>
      <div className="flex gap-2 text-xs mb-6">{[1,2,3].map(s=>(<span key={s} className={`px-3 py-1 border ${step===s?'bg-brand text-white':'bg-white'}`}>{s}. {['Contact & Shipping','Payment','Review'][s-1]}</span>))}</div>
      {step===1 && <div className="space-y-3 bg-white border p-5">
        <h2 className="font-semibold">Contact &amp; Shipping Address</h2>
        <input {...input('name')} placeholder="Full Name *" />
        <div className="grid sm:grid-cols-2 gap-3"><input {...input('email')} type="email" placeholder="Email" /><input {...input('phone')} placeholder="Phone (03XX-XXXXXXX) *" /></div>
        <input {...input('address')} placeholder="Full Address (House, Street, Area) *" />
        <div className="grid sm:grid-cols-2 gap-3"><select value={f.city} onChange={e=>setF({...f,city:e.target.value})} className="w-full border px-3 py-2.5 text-sm"><option>Lahore</option><option>Karachi</option><option>Islamabad</option><option>Rawalpindi</option><option>Faisalabad</option><option>Multan</option><option>Other</option></select><input value={f.notes} onChange={e=>setF({...f,notes:e.target.value})} placeholder="Order notes (optional)" className="w-full border px-3 py-2.5 text-sm" /></div>
        <button disabled={!valid1} onClick={()=>setStep(2)} className="bg-brand text-white px-6 py-3 font-semibold disabled:opacity-40">Continue to Payment <ArrowRight className="h-4 w-4 inline" /></button>
      </div>}
      {step===2 && <div className="space-y-3 bg-white border p-5">
        <h2 className="font-semibold">Payment Method</h2>
        {PAYMENTS.map(p=>(<label key={p.id} className={`flex gap-3 border p-4 cursor-pointer ${pay===p.id?'border-brand bg-brandlight':''}`}><input type="radio" checked={pay===p.id} onChange={()=>setPay(p.id)} /><span><b className="text-sm">{p.label}</b><br/><span className="text-xs text-gray-500">{p.desc}</span></span></label>))}
        {(pay==='JazzCash'||pay==='Easypaisa') && <div className="bg-brandlight p-4 text-sm"><p>Send {formatPKR(total)} to <b>{pay} — {settings.whatsapp}</b> (Account: {settings.storeName}). Then enter the Transaction ID:</p><input value={tid} onChange={e=>setTid(e.target.value)} placeholder="Transaction ID (e.g. 1234567890)" className="w-full border px-3 py-2.5 text-sm mt-2 bg-white" /></div>}
        {pay==='Bank Transfer' && <div className="bg-brandlight p-4 text-sm"><p>Bank: Meezan Bank — Title: {settings.storeName} — IBAN: PK00MEZN0000000000000000. Send {formatPKR(total)}.</p><input value={tid} onChange={e=>setTid(e.target.value)} placeholder="Transaction ID / Reference" className="w-full border px-3 py-2.5 text-sm mt-2 bg-white" /></div>}
        {pay==='Card' && <p className="text-xs text-gray-500 bg-yellow-50 border border-yellow-200 p-3">Demo gateway placeholder — in production connect Safepay / JazzCash Gateway here. No card is charged in this demo.</p>}
        <div className="flex flex-wrap gap-3"><button onClick={()=>setStep(1)} className="border px-5 py-3 flex items-center gap-1.5"><ArrowLeft className="h-4 w-4" /> Back</button><button onClick={()=>setStep(3)} className="bg-brand text-white px-6 py-3 font-semibold">Review Order <ArrowRight className="h-4 w-4 inline" /></button></div>
      </div>}
      {step===3 && <div className="space-y-3 bg-white border p-5">
        <h2 className="font-semibold">Review Your Order</h2>
        <p className="text-sm"><b>{f.name}</b> — {f.phone}<br/>{f.address}, {f.city}<br/>Payment: {pay}{tid?` (TID: ${tid})`:''}</p>
        {cart.map(it=>(<div key={it.product.slug+it.size} className="flex justify-between text-sm border-b py-2"><span>{it.product.name} × {it.qty} ({it.colour}/{it.size})</span><span>{formatPKR(it.product.price*it.qty)}</span></div>))}
        <p className="text-sm text-gray-500">Delivery in 3–5 working days. We will call to confirm your order.</p>
        <div className="flex flex-wrap gap-3"><button onClick={()=>setStep(2)} className="border px-5 py-3 flex items-center gap-1.5"><ArrowLeft className="h-4 w-4" /> Back</button><button disabled={placing} onClick={submit} className="bg-brand text-white px-6 py-3 font-semibold disabled:opacity-60 flex items-center gap-2">{placing ? <><Spinner /> Placing order…</> : <>Place Order — {formatPKR(total)}</>}</button></div>
      </div>}
    </div>
    <div className="border p-5 h-fit md:sticky md:top-32"><h2 className="font-serif text-xl mb-4">Order Summary</h2>
      {cart.map(it=>(<div key={it.product.slug+it.size} className="flex justify-between text-sm py-1"><span>{it.product.name} × {it.qty}</span><span>{formatPKR(it.product.price*it.qty)}</span></div>))}
      <div className="flex justify-between text-sm py-1 border-t mt-2 pt-2"><span>Subtotal</span><span>{formatPKR(cartTotal)}</span></div>
      <div className="flex justify-between text-sm py-1"><span>Shipping</span><span>{shipping===0?'FREE':formatPKR(shipping)}</span></div>
      <div className="flex justify-between font-bold border-t pt-3 mt-2"><span>Total</span><span>{formatPKR(total)}</span></div></div>
  </main>);
}
