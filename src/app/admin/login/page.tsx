
'use client';
import { useRouter } from 'next/navigation'; import { useState } from 'react'; import { useStore } from '@/context/StoreContext'; import Spinner from '@/components/Spinner';
export default function AdminLogin(){
  const { loginAdmin } = useStore(); const router = useRouter();
  const [email,setEmail]=useState('admin@store.com'); const [pass,setPass]=useState('admin123'); const [err,setErr]=useState(''); const [busy,setBusy]=useState(false);
  return (<main className="min-h-screen bg-stone-100 flex items-center justify-center px-4">
    <form onSubmit={async e=>{e.preventDefault(); setErr(''); setBusy(true); const ok = await loginAdmin(email,pass); setBusy(false); if(ok) router.push('/admin'); else setErr('Wrong email or password.');}} className="bg-white p-8 w-full max-w-sm shadow">
      <h1 className="font-serif text-3xl text-center">Muqeet<span className="text-gold">Ecom</span> Admin</h1><p className="text-center text-sm text-gray-500 mt-1">Firebase login — or demo login below</p>
      <input value={email} onChange={e=>setEmail(e.target.value)} className="w-full border px-3 py-2.5 mt-6 text-sm" placeholder="Email" />
      <input value={pass} onChange={e=>setPass(e.target.value)} type="password" className="w-full border px-3 py-2.5 mt-3 text-sm" placeholder="Password" />
      {err && <p className="text-red-600 text-sm mt-2">{err}</p>}
      <button disabled={busy} className="w-full bg-brand text-white py-3 font-semibold mt-4 disabled:opacity-60 flex items-center justify-center gap-2">{busy ? <><Spinner /> Logging in…</> : 'Login'}</button>
      <p className="text-xs text-gray-500 text-center mt-3">Demo: admin@store.com / admin123</p>
    </form></main>);
}
