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
const back = (q) => { revalidatePath('/market'); redirect('/admin/market' + (q ? '?' + q : '')); };

async function save(fd) {
  'use server';
  const sb = await guard();
  const code = String(fd.get('code') || '');
  if (!code) back('error=1');
  const boost = Math.max(0, Math.min(500, parseInt(String(fd.get('boost') || '50'), 10) || 0));
  await sb.from('gz_market_owner').upsert({ player_code: code, boost_pct: boost, pin: fd.get('pin') === 'on' }, { onConflict: 'player_code' });
  back('saved=1');
}
async function remove(fd) {
  'use server';
  const sb = await guard();
  await sb.from('gz_market_owner').delete().eq('player_code', String(fd.get('code') || ''));
  back('saved=1');
}

export default async function AdminMarket({ searchParams }) {
  const sb = await guard();
  const [{ data: owners }, { data: players }] = await Promise.all([
    sb.from('gz_market_owner').select('*').order('created_at'),
    sb.from('players').select('player_code,full_name').eq('status', 'active').order('full_name'),
  ]);
  const name = new Map((players || []).map((p) => [p.player_code, p.full_name]));
  return (
    <main className="wrap" style={{ maxWidth: 720 }}>
      <Link href="/admin" className="muted">← Admin</Link>
      <h1>Stock Market: Owners</h1>
      <p className="muted">Owners ka auction me bid nahi hota, isliye unki market value extra badhti hai. "Peak" wala player hamesha market me sabse upar rehta hai (OVR 99).</p>
      <p><Link href="/market">Market dekho →</Link></p>
      {searchParams?.saved && <p className="panel" style={{ borderColor: '#22C55E' }}>Saved.</p>}
      {searchParams?.error && <p className="err">Player chuno.</p>}
      <form action={save} className="panel">
        <h2>Owner jodo ya badlo</h2>
        <div className="grid">
          <label>Player
            <select name="code" required defaultValue="">
              <option value="" disabled>Player chuno</option>
              {(players || []).map((p) => <option key={p.player_code} value={p.player_code}>{p.full_name}</option>)}
            </select>
          </label>
          <label>Extra value % (50 = 1.5 guna)<input name="boost" type="number" min="0" max="500" defaultValue="50" /></label>
        </div>
        <label style={{ display: 'flex', gap: '.5rem', alignItems: 'center' }}><input type="checkbox" name="pin" /> Peak par rakho (hamesha sabse upar)</label>
        <button className="btn" type="submit">Save</button>
      </form>
      <h2>Owners ({(owners || []).length})</h2>
      {(owners || []).length === 0 && <p className="muted">Abhi koi owner nahi.</p>}
      {(owners || []).map((o) => (
        <form key={o.player_code} action={remove} className="panel" style={{ display: 'flex', gap: '.8rem', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <input type="hidden" name="code" value={o.player_code} />
          <span><b>{o.pin ? '👑 ' : ''}{name.get(o.player_code) || o.player_code}</b><br /><span className="muted">+{o.boost_pct}%{o.pin ? ' · peak par pinned' : ''}</span></span>
          <button className="btn btn-line" type="submit">Hatao</button>
        </form>
      ))}
    </main>
  );
}
