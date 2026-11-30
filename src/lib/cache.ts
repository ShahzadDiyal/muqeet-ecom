// Tiny cache to cut Firestore reads (and cost).
// - In-memory Map for the current page session (fast, no serialisation).
// - localStorage backup so a reload / new tab still hits cache first.
// - TTL per key: products 5 min, categories/banners/settings 10 min,
//   orders 2 min (orders change more often, admin only).
// - Stale-while-revalidate: a stale entry is returned immediately and the
//   caller refreshes in the background via refreshFromFirestore().
// - Every Firestore write invalidates the affected key(s) via invalidate().

const TTL: Record<string, number> = {
  products: 5 * 60 * 1000,
  categories: 10 * 60 * 1000,
  banners: 10 * 60 * 1000,
  settings: 10 * 60 * 1000,
  orders: 2 * 60 * 1000,
  users: 2 * 60 * 1000,
  pages: 10 * 60 * 1000,
  stores: 10 * 60 * 1000,
  reviews: 2 * 60 * 1000,
};

type Entry<T> = { value: T; at: number };
const mem = new Map<string, Entry<unknown>>();

function lsKey(key: string) {
  return `muqeet_cache_${key}`;
}

function ttlFor(key: string): number {
  // Exact key, else the prefix before ':' (e.g. 'reviews:slug' -> 'reviews').
  return TTL[key] ?? TTL[key.split(':')[0]] ?? 5 * 60 * 1000;
}
export function getCached<T>(key: string): { value: T; stale: boolean } | null {
  const ttl = ttlFor(key);
  const now = Date.now();
  const m = mem.get(key) as Entry<T> | undefined;
  if (m) return { value: m.value, stale: now - m.at > ttl };
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(lsKey(key));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Entry<T>;
    mem.set(key, parsed);
    return { value: parsed.value, stale: now - parsed.at > ttl };
  } catch {
    return null;
  }
}

export function setCached<T>(key: string, value: T): void {
  const entry: Entry<T> = { value, at: Date.now() };
  mem.set(key, entry);
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(lsKey(key), JSON.stringify(entry));
  } catch {
    // localStorage full / unavailable — in-memory cache still works.
  }
}

export function invalidate(key: string): void {
  mem.delete(key);
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.removeItem(lsKey(key));
  } catch {}
}

export function invalidateAll(): void {
  mem.clear();
  if (typeof localStorage === 'undefined') return;
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith('muqeet_cache_'))
      .forEach((k) => localStorage.removeItem(k));
  } catch {}
}

// Run a Firestore fetch with cache: return cached data when fresh,
// otherwise fetch, cache and return it. `force` skips the cache.
export async function cachedFetch<T>(
  key: string,
  fetcher: () => Promise<T | null>,
  force = false,
): Promise<T | null> {
  if (!force) {
    const hit = getCached<T>(key);
    if (hit && !hit.stale) return hit.value;
  }
  const value = await fetcher();
  if (value !== null && value !== undefined) setCached(key, value);
  return value;
}
