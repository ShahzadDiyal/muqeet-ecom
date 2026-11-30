
'use client';
import { useState } from 'react'; import AdminShell from '@/components/AdminShell'; import { useStore } from '@/context/StoreContext';
export default function AdminSettings(){
  const { settings, setSettings } = useStore(); const [f,setF]=useState(settings);
  return (<AdminShell title="Settings">
    <div className="bg-white border p-6 max-w-xl space-y-3 text-sm">
      {[['storeName','Store Name'],['phone','Phone'],['whatsapp','WhatsApp Number'],['email','Email']].map(([k,l])=>(<label key={k} className="block">{l}<input value={String(f[k as keyof typeof f])} onChange={e=>setF({...f,[k]:e.target.value})} className="w-full border px-3 py-2.5 mt-1" /></label>))}
      <label className="block">Delivery Fee (PKR)<input value={f.deliveryFee} type="number" onChange={e=>setF({...f,deliveryFee:+e.target.value||0})} className="w-full border px-3 py-2.5 mt-1" /></label>
      <label className="block">Free Shipping Above (PKR)<input value={f.freeAbove} type="number" onChange={e=>setF({...f,freeAbove:+e.target.value||0})} className="w-full border px-3 py-2.5 mt-1" /></label>
      <h3 className="font-semibold pt-3">Social Links (shown in the footer only when filled)</h3>
      {[['instagram','Instagram URL'],['facebook','Facebook URL'],['tiktok','TikTok URL'],['youtube','YouTube URL']].map(([k,l])=>(<label key={k} className="block">{l}<input value={String(f[k as keyof typeof f] || '')} onChange={e=>setF({...f,[k]:e.target.value})} placeholder="https://…" className="w-full border px-3 py-2.5 mt-1" /></label>))}
      <button onClick={()=>{setSettings(f); alert('Settings saved — header, footer and checkout now use these values.');}} className="bg-brand text-white px-6 py-2.5 font-semibold">Save Settings</button>
    </div>
  </AdminShell>);
}
