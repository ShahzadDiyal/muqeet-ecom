
'use client';
import { useState } from 'react'; import { useStore } from '@/context/StoreContext'; import { formatPKR } from '@/data/products';
export default function Account(){
  const { orders } = useStore(); const [user,setUser]=useState<string|null>(null); const [email,setEmail]=useState(''); const [name,setName]=useState('');
  if(!user) return (<main className="max-w-md mx-auto px-4 py-14"><h1 className="font-serif text-3xl text-center">My Account</h1>
    <form onSubmit={e=>{e.preventDefault(); setUser(name||email);}} className="border p-6 mt-6 space-y-3"><h2 className="font-semibold">Login / Register (Demo)</h2>
    <input value={name} onChange={e=>setName(e.target.value)} placeholder="Full Name" className="w-full border px-3 py-2.5 text-sm" required />
    <input value={email} onChange={e=>setEmail(e.target.value)} type="email" placeholder="Email" className="w-full border px-3 py-2.5 text-sm" required />
    <input type="password" placeholder="Password" className="w-full border px-3 py-2.5 text-sm" required />
    <button className="w-full bg-black text-white py-3 font-semibold">Login</button>
    <p className="text-xs text-gray-500 text-center">Demo only — no real account is created. Customer login will connect to Firebase later.</p></form></main>);
  return (<main className="max-w-4xl mx-auto px-4 py-10"><div className="flex justify-between"><h1 className="font-serif text-3xl">Welcome, {user}</h1><button onClick={()=>setUser(null)} className="border px-4 py-2 text-sm">Logout</button></div>
  <h2 className="font-semibold mt-8 mb-3">My Orders ({orders.length})</h2>
  {orders.length===0 ? <p className="text-gray-500">You have no orders yet.</p> : <div className="space-y-3">{orders.map(o=>(<div key={o.id} className="border p-4 flex flex-wrap justify-between gap-2 text-sm"><span><b>{o.number}</b> — {new Date(o.date).toLocaleDateString()}</span><span>{o.items.length} item(s)</span><span className="font-semibold">{formatPKR(o.total)}</span><span className="bg-beige px-2 py-0.5">{o.status}</span><span>{o.payment}</span></div>))}</div>}</main>);
}
