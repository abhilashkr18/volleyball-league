import Link from 'next/link';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Daily Spin | Admin' };

async function guard() {
  const sb = supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) redirect('/login');
  return sb;
}
const RAR = ['common', 'rare', 'epic', 'legend'];
const clean = (fd) => ({
  title: String(fd.get('title') || '').trim().slice(0, 40) || 'Title',
  emoji: String(fd.get('emoji') || '').trim().slice(0, 8) || '⭐',
  rarity: RAR.includes(String(fd.get('rarity'))) ? String(fd.get('rarity')) : 'common',
  weight: Math.max(1, Math.min(100, parseInt(fd.get('weight'), 10) || 10)),
  active: fd.get('active') === 'on',
});

async function add(fd) {
  'use server';
  const sb = await guard();
  await sb.from('gz_spin_prizes').insert({ ...clean(fd), active: true });
  revalidatePath('/admin/spin'); revalidatePath('/daily-spin');
}
async function save(fd) {
  'use server';
  const sb = await guard();
  const id = parseInt(fd.get('id'), 10);
  if (!id) return;
  await sb.from('gz_spin_prizes').update(clean(fd)).eq('id', id);
  revalidatePath('/admin/spin'); revalidatePath('/daily-spin');
}
async function del(fd) {
  'use server';
  const sb = await guard();
  const id = parseInt(fd.get('id'), 10);
  if (id) await sb.from('gz_spin_prizes').delete().eq('id', id);
  revalidatePath('/admin/spin'); revalidatePath('/daily-spin');
}

const CSS = `
.as h1{margin:.2rem 0}
.as-card{margin:.8rem 0;padding:.9rem;border-radius:16px;border:2px solid #a21caf;background:#14041f}
.as-row{display:grid;grid-template-columns:3.2rem 1fr 6.5rem 4.5rem;gap:.4rem;align-items:center}
.as input,.as select{padding:.5rem;border-radius:10px;border:2px solid #4c1d95;background:#0b0214;color:#fff;font-size:.95rem;width:100%}
.as-btns{display:flex;gap:.5rem;align-items:center;margin-top:.5rem;flex-wrap:wrap}
.as-b{padding:.5rem .9rem;border-radius:10px;border:2px solid #F0ABFC;background:#4a044e;color:#fff;font-weight:900;cursor:pointer}
.as-b.d{border-color:#f87171;background:#450a0a}
.as small{color:#c4b5fd}
`;

export default async function Page() {
  const sb = await guard();
  const [{ data: prizes }, { count: players }, { count: spins }] = await Promise.all([
    sb.from('gz_spin_prizes').select('*').order('id'),
    sb.from('gz_spin').select('*', { count: 'exact', head: true }),
    sb.from('gz_spin_log').select('*', { count: 'exact', head: true }),
  ]);
  const tot = (prizes || []).filter((p) => p.active).reduce((a, p) => a + p.weight, 0) || 1;
  return (
    <main className="wrap as">
      <h1>🎡 Daily Spin</h1>
      <p><Link href="/daily-spin">Public page dekho</Link> · {players ?? 0} players ne spin kiya · {spins ?? 0} total spin</p>
      <p><small>Weight jitna bada, utni zyada baar milega. Rarity sirf rang ke liye hai. Wheel par jitne active titles honge utne hi tukde dikhenge (8 se 14 rakho to sabse acha lagta hai).</small></p>

      {(prizes || []).map((p) => (
        <form key={p.id} action={save} className="as-card">
          <input type="hidden" name="id" value={p.id} />
          <div className="as-row">
            <input name="emoji" defaultValue={p.emoji} />
            <input name="title" defaultValue={p.title} />
            <select name="rarity" defaultValue={p.rarity}>{RAR.map((r) => <option key={r}>{r}</option>)}</select>
            <input name="weight" type="number" min="1" max="100" defaultValue={p.weight} />
          </div>
          <div className="as-btns">
            <label><input type="checkbox" name="active" defaultChecked={p.active} style={{ width: 'auto' }} /> Active</label>
            <small>Chance: {p.active ? Math.round((p.weight / tot) * 100) : 0}%</small>
            <button className="as-b">Save</button>
            <button className="as-b d" formAction={del}>Delete</button>
          </div>
        </form>
      ))}

      <form action={add} className="as-card">
        <b>➕ Naya title</b>
        <div className="as-row" style={{ marginTop: '.5rem' }}>
          <input name="emoji" placeholder="🔥" />
          <input name="title" placeholder="Title ka naam" required />
          <select name="rarity" defaultValue="common">{RAR.map((r) => <option key={r}>{r}</option>)}</select>
          <input name="weight" type="number" min="1" max="100" defaultValue="10" />
        </div>
        <div className="as-btns"><button className="as-b">Add</button></div>
      </form>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
    </main>
  );
}
