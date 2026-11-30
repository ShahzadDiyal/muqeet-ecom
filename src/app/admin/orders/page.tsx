
'use client';
import { useMemo, useState } from 'react'; import AdminShell from '@/components/AdminShell'; import { useStore } from '@/context/StoreContext'; import { formatPKR } from '@/data/products'; import Pagination from '@/components/Pagination'; import Autocomplete, { type Suggestion } from '@/components/Autocomplete';
const STATUSES = ['Pending','Confirmed','Shipped','Delivered','Cancelled'];
export default function AdminOrders(){
  const { orders, updateOrderStatus } = useStore();
  const [statusF,setStatusF]=useState('All'); const [q,setQ]=useState(''); const [page,setPage]=useState(1); const [showSug,setShowSug]=useState(false);
  const PAGE_SIZE = 10;
  const list = useMemo(()=>orders.filter(o=>(statusF==='All'||o.status===statusF)&&(q===''||o.number.toLowerCase().includes(q.toLowerCase())||o.customer.toLowerCase().includes(q.toLowerCase())||(o.phone||'').includes(q))),[orders,statusF,q]);
  const sug: Suggestion[] = q.trim().length < 2 ? [] : orders.filter(o=>o.number.toLowerCase().includes(q.toLowerCase())||o.customer.toLowerCase().includes(q.toLowerCase())).slice(0,6).map(o=>({ key:o.id, label:o.number, sub:`${o.customer} — ${formatPKR(o.total)}` }));
  const pageList = list.slice((page-1)*PAGE_SIZE, page*PAGE_SIZE);
  return (<AdminShell title="Orders">
    <div className="flex flex-wrap gap-3 mb-4"><div className="relative flex-1 min-w-[200px]"><input value={q} onChange={e=>{setQ(e.target.value); setShowSug(true); setPage(1);}} onFocus={()=>setShowSug(true)} onBlur={()=>setTimeout(()=>setShowSug(false),150)} placeholder="Search order no. or customer..." autoComplete="off" className="border px-3 py-2 text-sm w-full bg-white" /><Autocomplete suggestions={sug} visible={showSug} onSelect={(s)=>{ setQ(s.label); setShowSug(false); setPage(1); }} /></div><select value={statusF} onChange={e=>{setStatusF(e.target.value); setPage(1);}} className="border px-3 py-2 text-sm bg-white"><option value="All">All Statuses</option>{STATUSES.map(s=><option key={s}>{s}</option>)}</select></div>
    <p className="text-sm text-gray-500 mb-3">{list.length} order(s)</p>
    {orders.length===0 ? <div className="bg-white border p-6 text-gray-500 text-sm">No orders yet. Place a test order via the storefront checkout — it will appear here and persist in localStorage.</div> :
    <div className="bg-white border overflow-x-auto"><table className="w-full text-sm min-w-[800px]"><thead><tr className="bg-stone-100 text-left"><th className="p-3">Order</th><th className="p-3">Customer</th><th className="p-3">Items</th><th className="p-3">Total</th><th className="p-3">Payment</th><th className="p-3">Status</th></tr></thead>
    <tbody>{pageList.map(o=>(<tr key={o.id} className="border-t align-top"><td className="p-3 font-semibold">{o.number}<br/><span className="text-xs text-gray-400">{new Date(o.date).toLocaleString()}</span></td><td className="p-3">{o.customer}<br/><span className="text-xs text-gray-500">{o.phone} — {o.city}</span><br/><span className="text-xs text-gray-400">{o.address}</span></td><td className="p-3">{o.items.map(i=>(<div key={i.product.slug+i.size}>{i.product.name} × {i.qty}</div>))}</td><td className="p-3 font-semibold">{formatPKR(o.total)}</td><td className="p-3">{o.payment}</td><td className="p-3"><select value={o.status} onChange={e=>updateOrderStatus(o.id,e.target.value)} className="border px-2 py-1.5">{STATUSES.map(s=><option key={s}>{s}</option>)}</select></td></tr>))}</tbody></table></div>}
    {orders.length>0 && <Pagination total={list.length} pageSize={PAGE_SIZE} page={page} onPage={setPage} />}
  </AdminShell>);
}
