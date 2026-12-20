import Link from 'next/link';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

async function guard() {
  const sb = supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) redirect('/login');
  return sb;
}
const back = (q) => { revalidatePath('/awards/night'); redirect('/admin/awards-night' + (q ? '?' + q : '')); };

const STANDARD = [
  ['Player of the Season', '👑', '#F5C542'],
  ['Best Batter', '🏏', '#22D3EE'],
  ['Best Bowler', '🎯', '#F472B6'],
  ['Best Fielder', '🧤', '#34D399'],
  ['Emerging Star', '🌟', '#A78BFA'],
  ['Fans Choice', '❤️', '#FB7185'],
];

async function createCat(fd) {
  'use server';
  const sb = await guard();
  const title = String(fd.get('title') || '').trim().slice(0, 60);
  if (!title) back('error=1');
  const { data: last } = await sb.from('gz_night_cats').select('sort').order('sort', { ascending: false }).limit(1);
  await sb.from('gz_night_cats').insert({
    title,
    icon: String(fd.get('icon') || '🏆').trim().slice(0, 4) || '🏆',
    color: /^#[0-9a-fA-F]{6}$/.test(String(fd.get('color'))) ? String(fd.get('color')) : '#F5C542',
    season: String(fd.get('season') || '2026').slice(0, 20),
    sort: (last?.[0]?.sort ?? 0) + 1,
  });
  back('saved=1');
}
async function seedStd() {
  'use server';
  const sb = await guard();
  const { count } = await sb.from('gz_night_cats').select('*', { count: 'exact', head: true });
  if ((count || 0) === 0) {
    await sb.from('gz_night_cats').insert(STANDARD.map(([title, icon, color], i) => ({ title, icon, color, sort: i + 1 })));
  }
  back('saved=1');
}
async function setStatus(fd) {
  'use server';
  const sb = await guard();
  const id = Number(fd.get('id'));
  const status = String(fd.get('status'));
  if (!['draft', 'voting', 'closed', 'revealed'].includes(status)) back('error=1');
  const patch = { status };
  if (status === 'revealed') {
    const { data: c } = await sb.from('gz_night_cats').select('winner_code').eq('id', id).maybeSingle();
    if (!c?.winner_code) {
      const { data: r } = await sb.rpc('night_results', { p_cat: id });
      if (!r || !r.length) back('error=nonom');
      patch.winner_code = r[0].pcode;
    }
  }
  await sb.from('gz_night_cats').update(patch).eq('id', id);
  back('saved=1');
}
async function addNom(fd) {
  'use server';
  const sb = await guard();
  const code = String(fd.get('code') || '');
  if (!code) back('error=1');
  await sb.from('gz_night_noms').upsert(
    { cat_id: Number(fd.get('cat')), player_code: code, note: String(fd.get('note') || '').trim().slice(0, 60) || null },
    { onConflict: 'cat_id,player_code' }
  );
  back('saved=1');
}
async function delNom(fd) {
  'use server';
  const sb = await guard();
  await sb.from('gz_night_noms').delete().eq('id', Number(fd.get('id')));
  back('saved=1');
}
async function setWinner(fd) {
  'use server';
  const sb = await guard();
  const id = Number(fd.get('id'));
  let code = String(fd.get('code') || '');
  if (!code) {
    const { data: r } = await sb.rpc('night_results', { p_cat: id });
    code = r?.[0]?.pcode || '';
  }
  if (!code) back('error=nonom');
  await sb.from('gz_night_cats').update({ winner_code: code }).eq('id', id);
  back('saved=1');
}
async function delCat(fd) {
  'use server';
  const sb = await guard();
  await sb.from('gz_night_cats').delete().eq('id', Number(fd.get('id')));
  back('saved=1');
}

const ST = [['draft', 'Draft (chhupa)'], ['voting', 'Voting ON'], ['closed', 'Voting band'], ['revealed', 'Winner reveal']];

export default async function AdminNight({ searchParams }) {
  const sb = await guard();
  const [{ data: cats }, { data: noms }, { data: players }] = await Promise.all([
    sb.from('gz_night_cats').select('*').order('sort').order('id'),
    sb.from('gz_night_noms').select('*'),
    sb.from('players').select('player_code,full_name').eq('status', 'active').order('full_name'),
  ]);
  const name = new Map((players || []).map((p) => [p.player_code, p.full_name]));
  const counts = new Map();
  for (const c of cats || []) {
    const { data: r } = await sb.rpc('night_results', { p_cat: c.id });
    counts.set(c.id, new Map((r || []).map((x) => [x.pcode, Number(x.nvotes)])));
  }
  return (
    <main className="wrap" style={{ maxWidth: 820 }}>
      <Link href="/admin" className="muted">← Admin</Link>
      <h1>GZ Awards Night</h1>
      <p><Link href="/awards/night">Public page dekho →</Link></p>
      {searchParams?.saved && <p className="panel" style={{ borderColor: '#22C55E' }}>Saved.</p>}
      {searchParams?.error === 'nonom' && <p className="err">Pehle nominees add karo aur kuch votes aane do (ya winner khud chuno).</p>}
      {searchParams?.error === '1' && <p className="err">Kuch galat gaya, dobara try karo.</p>}

      <form action={createCat} className="panel">
        <h2>Nayi category</h2>
        <div className="grid">
          <label>Naam<input name="title" placeholder="Best Batter" required /></label>
          <label>Emoji<input name="icon" defaultValue="🏆" /></label>
          <label>Colour<input type="color" name="color" defaultValue="#F5C542" /></label>
          <label>Season<input name="season" defaultValue="2026" /></label>
        </div>
        <button className="btn" type="submit">Category banao</button>
      </form>
      {(cats || []).length === 0 && (
        <form action={seedStd} className="panel">
          <p>Ya ek click me 6 standard categories bana lo: Player of the Season, Best Batter, Best Bowler, Best Fielder, Emerging Star, Fans Choice.</p>
          <button className="btn" type="submit">6 standard categories add karo</button>
        </form>
      )}

      {(cats || []).map((c) => {
        const cn = (noms || []).filter((n) => n.cat_id === c.id);
        const cc = counts.get(c.id) || new Map();
        const total = [...cc.values()].reduce((a, b) => a + b, 0);
        return (
          <section key={c.id} className="panel" style={{ borderLeft: `6px solid ${c.color}` }}>
            <h2>{c.icon} {c.title} <span className="muted" style={{ fontSize: '.8rem' }}>· {c.season} · {total} votes</span></h2>
            <div style={{ display: 'flex', gap: '.4rem', flexWrap: 'wrap', margin: '.4rem 0' }}>
              {ST.map(([s, l]) => (
                <form key={s} action={setStatus}>
                  <input type="hidden" name="id" value={c.id} />
                  <input type="hidden" name="status" value={s} />
                  <button className={c.status === s ? 'btn' : 'btn btn-line'} type="submit">{l}</button>
                </form>
              ))}
            </div>
            <p className="muted" style={{ margin: '.3rem 0' }}>Abhi: <b>{c.status}</b>{c.winner_code ? ` · winner: ${name.get(c.winner_code) || c.winner_code}` : ''}</p>

            {cn.length === 0 && <p className="muted">Koi nominee nahi.</p>}
            {cn.sort((a, b) => (cc.get(b.player_code) || 0) - (cc.get(a.player_code) || 0)).map((n) => (
              <form key={n.id} action={delNom} style={{ display: 'flex', gap: '.6rem', alignItems: 'center', justifyContent: 'space-between', padding: '.3rem 0' }}>
                <input type="hidden" name="id" value={n.id} />
                <span><b>{name.get(n.player_code) || n.player_code}</b>{n.note ? <span className="muted"> · {n.note}</span> : null} · <b>{cc.get(n.player_code) || 0}</b> vote</span>
                <button className="btn btn-line" type="submit">Hatao</button>
              </form>
            ))}

            <form action={addNom} style={{ marginTop: '.6rem' }}>
              <input type="hidden" name="cat" value={c.id} />
              <div className="grid">
                <label>Nominee jodo
                  <select name="code" defaultValue="" required>
                    <option value="" disabled>Player chuno</option>
                    {(players || []).map((p) => <option key={p.player_code} value={p.player_code}>{p.full_name}</option>)}
                  </select>
                </label>
                <label>Note (jaise 412 runs)<input name="note" /></label>
              </div>
              <button className="btn" type="submit">Nominee add</button>
            </form>

            {cn.length > 0 && (
              <form action={setWinner} style={{ marginTop: '.6rem' }}>
                <input type="hidden" name="id" value={c.id} />
                <label>Winner chuno (khali chhodo = sabse zyada vote wala)
                  <select name="code" defaultValue={c.winner_code || ''}>
                    <option value="">Top votes wala</option>
                    {cn.map((n) => <option key={n.id} value={n.player_code}>{name.get(n.player_code) || n.player_code}</option>)}
                  </select>
                </label>
                <button className="btn" type="submit">Winner lock karo</button>
              </form>
            )}
            <form action={delCat} style={{ marginTop: '.6rem' }}>
              <input type="hidden" name="id" value={c.id} />
              <button className="btn btn-line" type="submit">Category delete (votes bhi ud jayenge)</button>
            </form>
          </section>
        );
      })}
    </main>
  );
}
