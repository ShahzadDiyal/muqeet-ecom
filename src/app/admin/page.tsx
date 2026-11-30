'use client';
import { ArrowRight } from 'lucide-react';
import AdminShell from '@/components/AdminShell'; import { useStore } from '@/context/StoreContext'; import { formatPKR } from '@/data/products'; import Link from 'next/link';
export default function AdminDashboard(){
  const { orders, products } = useStore();
  const revenue = orders.reduce((a,o)=>a+o.total,0);
  const customers = new Set(orders.map(o=>o.phone)).size;
  const low = products.filter(p=>p.stock<15);
  return (<AdminShell title="Dashboard">
    <div className="grid grid-cols-1 min-[380px]:grid-cols-2 lg:grid-cols-4 gap-4">
      {[['Total Revenue',formatPKR(revenue)],['Total Orders',String(orders.length)],['Products',String(products.length)],['Customers',String(customers)]].map(([l,v])=>(<div key={l} className="bg-white p-5 border"><p className="text-sm text-gray-500">{l}</p><p className="text-2xl font-bold mt-1">{v}</p></div>))}
    </div>
    <div className="grid md:grid-cols-2 gap-6 mt-6">
      <div className="bg-white border p-5"><h2 className="font-semibold mb-3">Recent Orders</h2>
        {orders.length===0 ? <p className="text-sm text-gray-500">No orders yet — place a test order from the storefront checkout.</p> : orders.slice(0,5).map(o=>(<div key={o.id} className="flex justify-between text-sm border-b py-2"><span>{o.number} — {o.customer}</span><span>{formatPKR(o.total)}</span><span className="bg-brandlight px-2">{o.status}</span></div>))}
        <Link href="/admin/orders" className="text-sm underline mt-3 inline-block">View all orders <ArrowRight className="h-4 w-4 inline" /></Link></div>
      <div className="bg-white border p-5"><h2 className="font-semibold mb-3">Low Stock (under 15)</h2>
        {low.length===0 ? <p className="text-sm text-gray-500">All products well stocked.</p> : low.map(p=>(<div key={p.id} className="flex justify-between text-sm border-b py-2"><span>{p.name}</span><span className="text-red-600 font-semibold">{p.stock} left</span></div>))}
        <Link href="/admin/products" className="text-sm underline mt-3 inline-block">Manage products <ArrowRight className="h-4 w-4 inline" /></Link></div>
    </div>
  </AdminShell>);
}