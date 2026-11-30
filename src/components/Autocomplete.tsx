// Shared autocomplete dropdown — shows matching items under an input.
// Suggestions: {key, label, sub?, image?}. Parent owns the input value.
import Image from 'next/image';

export type Suggestion = { key: string; label: string; sub?: string; image?: string };

export default function Autocomplete({ suggestions, onSelect, visible }: { suggestions: Suggestion[]; onSelect: (s: Suggestion) => void; visible: boolean }) {
  if (!visible || suggestions.length === 0) return null;
  return (
    <ul className="absolute left-0 right-0 top-full mt-1 bg-white border shadow-xl z-50 max-h-80 overflow-y-auto text-left">
      {suggestions.map((s) => (
        <li key={s.key}>
          <button type="button" onMouseDown={(e) => { e.preventDefault(); onSelect(s); }} className="w-full flex items-center gap-3 px-3 py-2 hover:bg-brandlight text-sm">
            {s.image ? <span className="relative w-9 h-11 shrink-0 bg-stone-100 overflow-hidden"><Image src={s.image} alt="" fill className="object-cover" sizes="36px" /></span> : null}
            <span className="min-w-0"><span className="block font-medium truncate">{s.label}</span>{s.sub && <span className="block text-xs text-gray-500 truncate">{s.sub}</span>}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
