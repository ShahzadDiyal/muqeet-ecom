'use client';
import { TableSkeleton } from '@/components/Skeleton';
import { useEffect, useMemo, useState } from 'react'; import AdminShell from '@/components/AdminShell';
import Pagination from '@/components/Pagination'; import Autocomplete, { type Suggestion } from '@/components/Autocomplete';
import { getAllUsers, setUserRole, type UserDoc, type UserRole } from '@/lib/firestore';
import { useStore } from '@/context/StoreContext';

// Admin-only page (AdminShell already blocks non-admins).
// Lists users from Firestore (users collection) and lets an admin change
// a user's role customer <-> admin. Roles are never self-assigned by users.
export default function AdminUsers() {
  const { currentUser } = useStore();
  const [users, setUsers] = useState<UserDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [roleF,setRoleF]=useState('All'); const [q,setQ]=useState(''); const [page,setPage]=useState(1); const [showSug,setShowSug]=useState(false);
  const PAGE_SIZE = 10;
  const list = useMemo(()=>users.filter(u=>(roleF==='All'||u.role===roleF)&&(q===''||u.name.toLowerCase().includes(q.toLowerCase())||u.email.toLowerCase().includes(q.toLowerCase()))),[users,roleF,q]);
  const sug: Suggestion[] = q.trim().length < 2 ? [] : users.filter(u=>u.name.toLowerCase().includes(q.toLowerCase())||u.email.toLowerCase().includes(q.toLowerCase())).slice(0,6).map(u=>({ key:u.uid, label:u.name, sub:u.email }));
  const pageList = list.slice((page-1)*PAGE_SIZE, page*PAGE_SIZE);
  const load = async () => { setLoading(true); const list = await getAllUsers(); setUsers(list || []); setLoading(false); };
  useEffect(() => { void load(); }, []);
  const changeRole = async (uid: string, role: UserRole) => {
    if (uid === currentUser?.uid) { alert('You cannot change your own role. Ask another admin.'); return; }
    try { await setUserRole(uid, role); setUsers((prev) => prev.map((u) => (u.uid === uid ? { ...u, role } : u))); }
    catch (e) { alert('Could not change role: ' + (e instanceof Error ? e.message : e)); }
  };
  return (<AdminShell title="Users & Roles">
    <div className="flex flex-wrap gap-3 mb-4"><div className="relative flex-1 min-w-[200px]"><input value={q} onChange={e=>{setQ(e.target.value); setShowSug(true); setPage(1);}} onFocus={()=>setShowSug(true)} onBlur={()=>setTimeout(()=>setShowSug(false),150)} placeholder="Search name or email..." autoComplete="off" className="border px-3 py-2 text-sm w-full bg-white" /><Autocomplete suggestions={sug} visible={showSug} onSelect={(s)=>{ setQ(s.label); setShowSug(false); setPage(1); }} /></div><select value={roleF} onChange={e=>{setRoleF(e.target.value); setPage(1);}} className="border px-3 py-2 text-sm bg-white"><option value="All">All Roles</option><option value="admin">Admin</option><option value="customer">Customer</option></select></div>
    <p className="text-sm text-gray-500 mb-4">Users from Firestore (<code>users</code> collection). New sign-ups are <b>customers</b> by default. Only an admin can promote someone to admin — never from the sign-up form.</p>
    {loading ? <TableSkeleton rows={5} cols={4} />
      : users.length === 0 ? <div className="bg-white border p-6 text-gray-500 text-sm">No users yet. Users appear here after they sign up, or after you create them in Firebase Console → Authentication.</div>
      : <><div className="bg-white border overflow-x-auto"><table className="w-full text-sm min-w-[600px]"><thead><tr className="bg-stone-100 text-left"><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Role</th><th className="p-3">Joined</th><th className="p-3">Change Role</th></tr></thead>
        <tbody>{pageList.map((u) => (<tr key={u.uid} className="border-t"><td className="p-3 font-medium">{u.name}</td><td className="p-3">{u.email}</td>
          <td className="p-3"><span className={`text-xs px-2 py-0.5 font-semibold ${u.role === 'admin' ? 'bg-brand text-white' : 'bg-stone-200'}`}>{u.role.toUpperCase()}</span></td>
          <td className="p-3 text-gray-500">{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}</td>
          <td className="p-3"><select value={u.role} onChange={(e) => void changeRole(u.uid, e.target.value as UserRole)} disabled={u.uid === currentUser?.uid} className="border px-2 py-1.5"><option value="customer">customer</option><option value="admin">admin</option></select></td></tr>))}</tbody></table></div><Pagination total={list.length} pageSize={PAGE_SIZE} page={page} onPage={setPage} /></>}
    <p className="text-xs text-gray-500 mt-3">To make the FIRST admin: create the user in Firebase Console → Authentication, then in Firestore create / edit <code>users/{'{uid}'}</code> and set <code>role</code> to <code>admin</code>. That admin can then promote others here.</p>
  </AdminShell>);
}
