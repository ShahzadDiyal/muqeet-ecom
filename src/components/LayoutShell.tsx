'use client';
import { usePathname } from 'next/navigation';
import Header from './Header';
import Footer from './Footer';

// Separate layouts:
// - Storefront (everything except /admin/*): store Header + Footer.
// - Admin (/admin/* incl. /admin/login): NO store Header/Footer —
//   AdminShell (sidebar) is the admin layout, rendered by admin pages.
export default function LayoutShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname === '/admin' || pathname.startsWith('/admin/');
  if (isAdmin) return <>{children}</>;
  return (
    <>
      <Header />
      {children}
      <Footer />
    </>
  );
}
