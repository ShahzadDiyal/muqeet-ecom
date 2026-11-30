
import './globals.css'; import type { Metadata } from 'next'; import { Poppins } from 'next/font/google';
const poppins = Poppins({ subsets: ['latin'], weight: ['400','500','600','700','800'], variable: '--font-poppins', display: 'swap' });
import { StoreProvider } from '@/context/StoreContext'; import LayoutShell from '@/components/LayoutShell';
export const metadata: Metadata = { title: 'MuqeetEcom — Men, Women & Kids Fashion | Demo Store', description: 'Demo eastern-wear fashion store: unstitched, ready to wear, kurtas, fragrances & accessories. COD available across Pakistan.' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en" className={poppins.variable}><body className="font-sans"><StoreProvider><LayoutShell>{children}</LayoutShell></StoreProvider></body></html>);
}
