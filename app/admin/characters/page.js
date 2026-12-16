import Link from 'next/link';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { resolveChars } from '@/lib/characters';

export const dynamic = 'force-dynamic';

export default async function CharList({ searchParams }) {
  const sb = supabaseServer();
  const { data: isAdmin } = await sb.rpc('is_admin');
  if (!isAdmin) redirect('/login');
  const q = String(searchParams?.q || '').trim().replace(/[%,()]/g, '').slice(0, 40);
  let qb = sb.from('players').select('player_code,full_name').order('full_name').limit(150);
  if (q) qb = qb.ilike('full_name', `%${q}%`);
  const { data: ps } = await qb;
  const codes = (ps || []).map((p) => p.player_code);
  const { data: cr } = codes.length ? await sb.from('player_career').select('player_code,stats,other,archive,card').in('player_code', codes) : { data: [] };
  const by = Object.fromEntries((cr || []).map((c) => [c.player_code, c]));
  return (
    <main className="wrap">
      <p><Link href="/admin">← Admin</Link></p>
      <h1>🎭 Player Characters</h1>
      <form style={{ margin: '.8rem 0' }}><input name="q" defaultValue={q} placeholder="Player ka naam dhundo" /> <button type="submit">Search</button></form>
      <p className="muted">{(ps || []).length} players (max 150, search se dhundo)</p>
      {(ps || []).map((p) => {
        const r = resolveChars(p.player_code, by[p.player_code]);
        return (
          <div key={p.player_code} className="panel" style={{ display: 'flex', justifyContent: 'space-between', gap: '.8rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <span><b>{p.full_name}</b> <small className="muted">{p.player_code}</small><br />{r.chars.map((c) => `${c.e} ${c.name}${c.manual ? '★' : ''}`).join(' · ')}</span>
            <Link className="btn" href={`/admin/players/${p.player_code}/characters`}>Edit</Link>
          </div>
        );
      })}
    </main>
  );
}
