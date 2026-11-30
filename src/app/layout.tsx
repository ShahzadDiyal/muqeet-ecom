
import './globals.css'; import type { Metadata } from 'next';
import { StoreProvider } from '@/context/StoreContext'; import Header from '@/components/Header'; import Footer from '@/components/Footer';
export const metadata: Metadata = { title: 'MuqeetEcom — Men, Women & Kids Fashion | Demo Store', description: 'Demo eastern-wear fashion store: unstitched, ready to wear, kurtas, fragrances & accessories. COD available across Pakistan.' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body><StoreProvider><Header />{children}<Footer /></StoreProvider></body></html>);
}
