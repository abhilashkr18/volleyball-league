import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { counts } from '@/lib/fantasyData';
import FantasyStyles from '@/components/FantasyStyles';
import { fantasySetStatus, fantasyGrantCoins, fantasySettle, fantasyRemove } from '../fantasy-actions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Fantasy admin' };

const SEL = 'id,status,scheduled_at,team_a:teams!matches_team_a_id_fkey(name),team_b:teams!matches_team_b_id_fkey(name)';
const day = (s) => { try { return new Date(s).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }); } catch { return ''; } };
const Status = ({ id, status, label, cls }) => (
  <form action={fantasySetStatus} style={{ display: 'inline-block' }}>
    <input type="hidden" name="id" value={id} /><input type="hidden" name="status" value={status} />
    <button className={`fx-btn fx-sm ${cls || ''}`} style={{ width: 'auto' }}>{label}</button>
  </form>
);

export default async function FantasyAdmin() {
  const sb = supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) redirect('/login');
  const [{ data: au }, { data: settled }, { data: done }, cnt] = await Promise.all([
    sb.rpc('gz_fantasy_admin_users'), sb.rpc('gz_fantasy_settled_list'),
    sb.from('matches').select(SEL).eq('status', 'completed').order('scheduled_at', { ascending: false, nullsFirst: false }).limit(15),
    counts(sb),
  ]);
  const users = (au && au.users) || [];
  const paid = new Set((settled || []).map(String));
  const pending = users.filter((u) => u.status === 'pending');
  const toPay = (done || []).filter((m) => m.team_a && m.team_b && (cnt[m.id] || 0) > 0);
  return (
    <main className="wrap fx">
      <FantasyStyles />
      <section className="fx-hero"><h1>Fantasy admin</h1><p className="muted" style={{ margin: '.4rem 0 0' }}>{users.length} players · {pending.length} waiting for approval</p></section>

      <section className="fx-box y">
        <h2>🕒 Waiting for approval ({pending.length})</h2>
        {pending.length === 0 && <p className="muted">Nobody is waiting. 🎉</p>}
        {pending.map((u) => (
          <div className="fx-m" key={u.id}>
            <div className="fx-vs"><span>{u.name} <em>· {u.full_name}</em></span><span className="muted">{day(u.created_at)}</span></div>
            <div className="muted">📞 {u.phone} · ✉️ {u.email}<br />📍 {u.village} · Knows: {u.referred_by}</div>
            <div style={{ display: 'flex', gap: '.5rem' }}><Status id={u.id} status="approved" label="✔ Approve" /><Status id={u.id} status="banned" label="✖ Block" cls="line" /></div>
          </div>
        ))}
      </section>

      <section className="fx-box g">
        <h2>🏆 Pay match prizes</h2>
        <p className="muted" style={{ margin: '0 0 .6rem' }}>Top 10 of a finished match get 600 / 400 / 250 / 100 coins. Every team also gets coins for what its players did (sixes, fours, wickets, catches...), and a Captain who was the best player gets +100. You can pay each match only once.</p>
        {toPay.length === 0 && <p className="muted">No finished match has fantasy teams yet.</p>}
        {toPay.map((m) => (
          <div className="fx-m" key={m.id}>
            <div className="fx-vs"><span>{m.team_a.name} <em>vs</em> {m.team_b.name}</span><span className="muted">{cnt[m.id]} team{cnt[m.id] === 1 ? '' : 's'}</span></div>
            {paid.has(String(m.id)) ? <span className="fx-badge ok">✔ Prizes paid</span> : (
              <form action={fantasySettle}><input type="hidden" name="match" value={m.id} /><button className="fx-btn gold">Pay coins now</button></form>
            )}
          </div>
        ))}
      </section>

      <section className="fx-box c">
        <h2>🪙 Give or take coins</h2>
        <form action={fantasyGrantCoins}>
          <label>Player</label>
          <select name="id" required>{users.map((u) => <option key={u.id} value={u.id}>{u.name} ({u.coins})</option>)}</select>
          <label>Coins <small className="muted">(use a minus to take away)</small></label>
          <input name="amount" type="number" required min="-100000" max="100000" placeholder="e.g. 100" />
          <label>Reason</label>
          <input name="reason" maxLength={60} placeholder="e.g. Best fan of the match" />
          <button className="fx-btn">Save</button>
        </form>
      </section>

      <section className="fx-box p">
        <h2>All players</h2>
        <table className="fx-tbl">
          <thead><tr><th>Player</th><th>Type</th><th className="n">Coins</th><th className="n"> </th></tr></thead>
          <tbody>{users.map((u) => (
            <tr key={u.id}>
              <td><b>{u.name}</b><div className="muted" style={{ fontSize: '.75rem' }}>{u.player_code || u.phone || '-'}</div></td>
              <td>{u.kind}<div className="muted" style={{ fontSize: '.75rem' }}>{u.status}</div></td>
              <td className="n fx-pts">{u.coins}</td>
              <td className="n">
                {u.status === 'banned' ? <Status id={u.id} status="approved" label="Unblock" /> : <Status id={u.id} status="banned" label="Block" cls="line" />}
                <details style={{ marginTop: '.4rem' }}>
                  <summary className="muted" style={{ cursor: 'pointer', fontSize: '.75rem' }}>Remove…</summary>
                  <form action={fantasyRemove} style={{ marginTop: '.3rem' }}>
                    <input type="hidden" name="id" value={u.id} />
                    <p className="muted" style={{ fontSize: '.72rem', margin: '0 0 .3rem' }}>Deletes this account, its teams and coins for good. The GZM ID, mobile and email become free again.</p>
                    <button className="fx-btn fx-sm" style={{ width: 'auto', background: '#F43F5E', color: '#fff', boxShadow: 'none' }}>Yes, remove</button>
                  </form>
                </details>
              </td>
            </tr>))}</tbody>
        </table>
      </section>
    </main>
  );
}
