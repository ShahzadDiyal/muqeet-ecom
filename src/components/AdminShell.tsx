'use client';
import Link from 'next/link'; import { useRouter, usePathname } from 'next/navigation'; import { useEffect, useState } from 'react'; import { ArrowLeft } from 'lucide-react'; import { Skeleton, TextSkeleton } from '@/components/Skeleton'; import { useStore } from '@/context/StoreContext';
const LINKS = [['Dashboard','/admin'],['Products','/admin/products'],['Orders','/admin/orders'],['Categories','/admin/categories'],['Banners','/admin/banners'],['Customers','/admin/customers'],['Users','/admin/users'],['Settings','/admin/settings']];
// Admin protection: only role 'admin' may use /admin/*.
// - Guests are redirected to /admin/login.
// - Signed-in non-admins (role 'customer') are redirected to /account with
//   "Access denied — admin only".
export default function AdminShell({ children, title }: { children: React.ReactNode; title: string }) {
  const router = useRouter(); const path = usePathname(); const { logoutAdmin, admin, currentUser, userRole, authLoading, firebaseOn } = useStore(); const [ok,setOk]=useState(false);
  useEffect(()=>{
    if (authLoading) return;
    if (admin) { setOk(true); return; }
    if (firebaseOn && currentUser) router.push('/account?denied=admin');
    else if (!firebaseOn && localStorage.getItem('js_admin') === '1') setOk(true);
    else router.push('/admin/login');
  },[router, admin, currentUser, authLoading, firebaseOn]);
  if(!ok) return <div className="p-10 max-w-3xl mx-auto"><Skeleton className="h-8 w-1/3 mb-6" /><TextSkeleton lines={5} /></div>;
  return (<div className="min-h-screen bg-stone-100 flex">
    <aside className="w-56 bg-branddark text-white p-4 hidden md:block shrink-0">
      <Link href="/" className="font-serif text-2xl">Muqeet<span className="text-gold">Ecom</span> <span className="text-xs text-gray-400">ADMIN</span></Link>
      <div className="mt-4 text-xs">
        <span className="bg-brand text-white px-2 py-0.5 font-semibold">ADMIN</span>
        {currentUser && <p className="text-gray-300 mt-2 break-all">{currentUser.email}</p>}
        {userRole && <p className="text-gray-400">Role: {userRole}</p>}
      </div>
      <nav className="mt-6 space-y-1 text-sm">{LINKS.map(([l,h])=>(<Link key={h} href={h} className={`block px-3 py-2.5 rounded ${path===h?'bg-brand text-white':'hover:bg-white/10'}`}>{l}</Link>))}</nav>
      <button onClick={()=>{logoutAdmin(); router.push('/admin/login');}} className="mt-8 text-sm text-gray-300 underline">Logout</button>
      <Link href="/" className="mt-2 text-sm text-gray-300 underline flex items-center gap-1"><ArrowLeft className="h-4 w-4" /> View Store</Link>
    </aside>
    <div className="flex-1 p-4 md:p-8 overflow-x-auto">
      <div className="md:hidden flex gap-2 flex-wrap mb-4">{LINKS.map(([l,h])=>(<Link key={h} href={h} className="border bg-white px-3 py-1.5 text-xs">{l}</Link>))}</div>
      <h1 className="font-serif text-2xl md:text-3xl mb-6">{title}</h1>{children}
    </div>
  </div>);
}
