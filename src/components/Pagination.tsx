// Shared pagination — page numbers + Prev/Next. Used on the storefront listing
// and on admin lists (products, orders, users).
export default function Pagination({ total, pageSize, page, onPage }: { total: number; pageSize: number; page: number; onPage: (p: number) => void }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return null;
  const nums: (number | '…')[] = [];
  for (let i = 1; i <= pages; i++) {
    if (i === 1 || i === pages || Math.abs(i - page) <= 1) nums.push(i);
    else if (nums[nums.length - 1] !== '…') nums.push('…');
  }
  return (
    <div className="flex flex-wrap items-center gap-1.5 mt-6 justify-center">
      <button disabled={page <= 1} onClick={() => onPage(page - 1)} className="border px-3 py-1.5 text-sm disabled:opacity-40">‹ Prev</button>
      {nums.map((n, i) => n === '…' ? <span key={`e${i}`} className="px-1 text-gray-400">…</span> : (
        <button key={n} onClick={() => onPage(n)} className={`border px-3 py-1.5 text-sm ${n === page ? 'bg-brand text-white border-brand' : ''}`}>{n}</button>
      ))}
      <button disabled={page >= pages} onClick={() => onPage(page + 1)} className="border px-3 py-1.5 text-sm disabled:opacity-40">Next ›</button>
      <span className="text-xs text-gray-500 ml-2">Page {page} of {pages} — {total} total</span>
    </div>
  );
}
