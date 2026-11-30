
'use client';
import AdminShell from '@/components/AdminShell'; import { useStore } from '@/context/StoreContext'; import { formatPKR } from '@/data/products';
export default function AdminCustomers(){
  const { orders } = useStore();
  const map = new Map<string,{name:string;phone:string;city:string;orders:number;spent:number}>();
  orders.forEach(o=>{ const k=o.phone; const e=map.get(k)||{name:o.customer,phone:o.phone,city:o.city,orders:0,spent:0}; e.orders++; e.spent+=o.total; map.set(k,e); });
  const list=Array.from(map.values());
  return (<AdminShell title="Customers">
    {list.length===0 ? <div className="bg-white border p-6 text-gray-500 text-sm">No customers yet — customers are created automatically from checkout orders.</div> :
    <div className="bg-white border overflow-x-auto"><table className="w-full text-sm"><thead><tr className="bg-stone-100 text-left"><th className="p-3">Name</th><th className="p-3">Phone</th><th className="p-3">City</th><th className="p-3">Orders</th><th className="p-3">Total Spent</th></tr></thead>
    <tbody>{list.map(c=>(<tr key={c.phone} className="border-t"><td className="p-3 font-medium">{c.name}</td><td className="p-3">{c.phone}</td><td className="p-3">{c.city}</td><td className="p-3">{c.orders}</td><td className="p-3">{formatPKR(c.spent)}</td></tr>))}</tbody></table></div>}
  </AdminShell>);
}
