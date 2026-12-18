import Link from 'next/link';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';
import { CHARS, resolveChars, assignAll } from '@/lib/characters';

export const dynamic = 'force-dynamic';

// Reads every row of a table, 300 at a time (Supabase caps one request).
async function allRows(make) {
  const out = [];
  for (let from = 0; from < 20000; from += 300) {
    const { data, error } = await make().range(from, from + 299);
    if (error) throw new Error('read');
    out.push(...(data || []));
    if (!data || data.length < 300) break;
  }
  return out;
}

async function assignUnique(formData) {
  'use server';
  const sb = supabaseServer();
  const { data: isAdmin } = await sb.rpc('is_admin');
  if (!isAdmin) redirect('/login');
  const mode = String(formData.get('mode')) === 'all' ? 'all' : 'new';
  let msg = 'error=1';
  try {
    const players = await allRows(() => sb.from('players').select('player_code').order('player_code'));
    const careers = await allRows(() => sb.from('player_career').select('player_code,stats,other,archive,card').order('player_code'));
    const cMap = Object.fromEntries(careers.map((c) => [c.player_code, c]));
    const have = mode === 'all' ? [] : await allRows(() => sb.from('gz_player_chars').select('player_code,chars').order('player_code'));
    const done = new Map(have.map((r) => [r.player_code, r.chars]));
    const todo = players.filter((p) => !done.has(p.player_code)).map((p) => ({ code: p.player_code, career: cMap[p.player_code] }));
    // admin hand-picks of players that are NOT being re-assigned stay reserved too
    const fixed = new Map(done);
    if (mode === 'new') for (const c of careers) if (done.has(c.player_code) && Array.isArray(c.card?.chars)) fixed.set(c.player_code + ':m', c.card.chars);
    const res = assignAll(todo, fixed);
    const rows = [...res.entries()].map(([player_code, chars]) => ({ player_code, chars, updated_at: new Date().toISOString() }));
    for (let i = 0; i < rows.length; i += 200) {
      const { error } = await sb.from('gz_player_chars').upsert(rows.slice(i, i + 200), { onConflict: 'player_code' });
      if (error) throw new Error('write');
    }
    const used = new Map();
    for (const ids of [...done.values(), ...res.values()]) ids.forEach((id) => used.set(id, (used.get(id) || 0) + 1));
    const dup = [...used.values()].filter((v) => v > 1).length;
    msg = `done=${rows.length}&dup=${dup}&pool=${CHARS.length}`;
  } catch { msg = 'error=1'; }
  revalidatePath('/admin/characters');
  redirect(`/admin/characters?${msg}`);
}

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
  const { data: as } = codes.length ? await sb.from('gz_player_chars').select('player_code,chars').in('player_code', codes) : { data: [] };
  const by = Object.fromEntries((cr || []).map((c) => [c.player_code, c]));
  const asg = Object.fromEntries((as || []).map((c) => [c.player_code, c.chars]));
  return (
    <main className="wrap">
      <p><Link href="/admin">← Admin</Link></p>
      <h1>🎭 Player Characters</h1>
      <p><Link className="btn" href="/admin/char-claims">🎁 Character Pack claims</Link></p>
      {searchParams?.done && <p className="panel">✅ {searchParams.done} players ko characters mil gaye. Total {searchParams.pool} characters hain{Number(searchParams.dup) > 0 ? `, ${searchParams.dup} characters ek se zyada players ko dene pade (players ke hisaab se characters kam pad gaye)` : ', sab unique hain'}.</p>}
      {searchParams?.error && <p className="err">Nahi ho paya. Pehle `2_characters.sql` Supabase me run kiya? Fir dobara try karo.</p>}
      <div className="panel">
        <p style={{ marginTop: 0 }}>Sabko alag-alag characters (koi repeat nahi, jab tak {CHARS.length} characters ka pool chale). Sabse strong players pehle chunte hain, to bade heroes unhe milte hain.</p>
        <form action={assignUnique} style={{ display: 'flex', gap: '.6rem', flexWrap: 'wrap' }}>
          <button type="submit" name="mode" value="new">🎲 Sirf naye players ko do</button>
          <button type="submit" name="mode" value="all" className="ghost">♻️ Sabko dobara shuffle karo</button>
        </form>
        <p className="muted" style={{ marginBottom: 0 }}>Pehli baar: "Sabko dobara shuffle karo" dabao. Baad me naye player aaye to "Sirf naye". ★ wale (aapke chune hue) kabhi nahi badalte.</p>
      </div>
      <form style={{ margin: '.8rem 0' }}><input name="q" defaultValue={q} placeholder="Player ka naam dhundo" /> <button type="submit">Search</button></form>
      <p className="muted">{(ps || []).length} players dikh rahe (max 150, search se dhundo)</p>
      {(ps || []).map((p) => {
        const r = resolveChars(p.player_code, by[p.player_code], asg[p.player_code]);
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
