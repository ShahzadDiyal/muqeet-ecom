// Small spinner for buttons when clicked — Lucide Loader2, spinning.
// Usage: <button disabled={busy}>{busy ? <Spinner /> : 'Save'}</button>
import { Loader2 } from 'lucide-react';
export default function Spinner({ className = 'h-4 w-4' }: { className?: string }) {
  return <Loader2 className={`${className} animate-spin inline`} aria-label="Loading" />;
}
