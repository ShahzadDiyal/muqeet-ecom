
'use client';
import AdminShell from '@/components/AdminShell'; import { useStore } from '@/context/StoreContext'; import { formatPKR } from '@/data/products';
const STATUSES = ['Pending','Confirmed','Shipped','Delivered','Cancelled'];
export default function AdminOrders(){
  const { orders, updateOrderStatus } = useStore();
  return (<AdminShell title="Orders">
    {orders.length===0 ? <div className="bg-white border p-6 text-gray-500 text-sm">No orders yet. Place a test order via the storefront checkout — it will appear here and persist in localStorage.</div> :
    <div className="bg-white border overflow-x-auto"><table className="w-full text-sm min-w-[800px]"><thead><tr className="bg-stone-100 text-left"><th className="p-3">Order</th><th className="p-3">Customer</th><th className="p-3">Items</th><th className="p-3">Total</th><th className="p-3">Payment</th><th className="p-3">Status</th></tr></thead>
    <tbody>{orders.map(o=>(<tr key={o.id} className="border-t align-top"><td className="p-3 font-semibold">{o.number}<br/><span className="text-xs text-gray-400">{new Date(o.date).toLocaleString()}</span></td><td className="p-3">{o.customer}<br/><span className="text-xs text-gray-500">{o.phone} — {o.city}</span><br/><span className="text-xs text-gray-400">{o.address}</span></td><td className="p-3">{o.items.map(i=>(<div key={i.product.slug+i.size}>{i.product.name} × {i.qty}</div>))}</td><td className="p-3 font-semibold">{formatPKR(o.total)}</td><td className="p-3">{o.payment}</td><td className="p-3"><select value={o.status} onChange={e=>updateOrderStatus(o.id,e.target.value)} className="border px-2 py-1.5">{STATUSES.map(s=><option key={s}>{s}</option>)}</select></td></tr>))}</tbody></table></div>}
  </AdminShell>);
}
