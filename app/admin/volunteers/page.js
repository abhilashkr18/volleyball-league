import Link from 'next/link';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import VolStyles from '@/components/VolStyles';
import { Avatar, Pill } from '@/components/VolForms';
import { PinBox, Sure } from '@/components/VolAdmin';
import { volAdminSet, volAdminLogout, volAdminRemove, volAdminLimit } from '../volunteers-actions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Volunteers admin' };

const ist = (s) => { try { return new Date(s).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' }); } catch { return ''; } };
const ago = (s) => {
  if (!s) return 'never';
  const m = Math.max(0, Math.round((Date.now() - new Date(s).getTime()) / 60000));
  if (m < 1) return 'just now';
  if (m < 60) return `${m} min ago`;
  if (m < 1440) return `${Math.round(m / 60)} h ago`;
  return `${Math.round(m / 1440)} d ago`;
};
const WHAT = {
  register: '🙋 Asked to join', approved: '✅ Approved, PIN given', pin_reset: '🔑 PIN reset', login: '🔓 Logged in', logout: '🔒 Logged out',
  login_fail: '⚠️ Wrong PIN', login_blocked: '🚫 Tried a 2nd phone', timeout: '⏱ Session timed out', profile: '✏️ Edited profile',
  force_logout: '⛔ Logged out by admin', blocked: '🚷 Blocked', unblocked: '♻️ Unblocked', removed: '🗑 Removed',
  diary: '📓 Ground Diary', status: '🏟 Ground status', equipment: '🎽 Equipment', khabar: '📰 Khabar', events: '📅 Events', score: '🏏 Scoring',
};
const Btn = ({ action, id, status, label, cls }) => (
  <form action={action} style={{ display: 'inline-block' }}>
    <input type="hidden" name="id" value={id} />{status ? <input type="hidden" name="status" value={status} /> : null}
    <button className={`vl-btn ${cls || ''}`} style={{ width: 'auto', padding: '.5rem .9rem', fontSize: '.8rem' }}>{label}</button>
  </form>
);

export default async function VolunteersAdmin() {
  const sb = supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) redirect('/login');
  const [{ data: list }, { data: logs }, { data: lim }] = await Promise.all([
    sb.rpc('gz_vol_admin_list'), sb.rpc('gz_vol_admin_log', { p_id: null, p_limit: 300 }), sb.rpc('gz_vol_limits'),
  ]);
  const all = list || [];
  const log = logs || [];
  const limits = lim || { v: { max: 0, used: 0 }, vp: { max: 0, used: 0 } };
  const pending = all.filter((v) => v.status === 'pending');
  const rest = all.filter((v) => v.status !== 'pending');
  const online = all.filter((v) => v.online);
  const mine = (id) => log.filter((l) => l.volunteer_id === id).slice(0, 6);

  return (
    <main className="wrap vl" style={{ maxWidth: 760 }}>
      <VolStyles />
      <section className="vl-hero">
        <h1>Volunteers</h1>
        <p className="muted" style={{ margin: '.5rem 0 0' }}>{all.length} profiles · {pending.length} waiting for a PIN · {online.length} active now</p>
      </section>
      <p><Link href="/admin/live-scoring" className="vl-btn" style={{ width: 'auto', padding: '.6rem 1.1rem', fontSize: '.85rem' }}>🎯 Live scoring access (V+)</Link></p>

      <section className="vl-box y">
        <h3>Places</h3>
        {[['V', 'V', limits.v], ['VP', 'V+', limits.vp]].map(([k, l, x]) => (
          <form key={k} action={volAdminLimit} style={{ display: 'flex', gap: '.5rem', alignItems: 'center', flexWrap: 'wrap', marginBottom: '.4rem' }}>
            <input type="hidden" name="kind" value={k} />
            <b style={{ minWidth: '4.5rem' }}>{l} <span className="muted">({x.used} used)</span></b>
            <input name="max" type="number" min="0" max="200" defaultValue={x.max} style={{ width: '5rem', padding: '.45rem', borderRadius: 10, border: '2px solid rgba(255,255,255,.25)', background: '#0b1220', color: '#fff' }} />
            <button className="vl-btn line" style={{ width: 'auto', padding: '.45rem .9rem', fontSize: '.8rem' }}>Save</button>
          </form>
        ))}
        <p className="muted" style={{ margin: '.3rem 0 0', fontSize: '.85rem' }}>V PIN is 10 digits and V+ PIN is 12 digits. Raise the places here when you need more volunteers.</p>
      </section>

      <section className="vl-box p">
        <h3>🕒 Waiting for a PIN ({pending.length})</h3>
        {pending.length === 0 && <p className="muted">Nobody is waiting. 🎉</p>}
        {pending.map((v) => (
          <div key={v.id} className="vl-box" style={{ marginBottom: '.7rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '.6rem', flexWrap: 'wrap' }}>
              <Pill kind={v.kind} /><b>{v.name}</b><span className="muted">{v.code}</span>
            </div>
            <div className="muted" style={{ margin: '.3rem 0' }}>📞 {v.mobile}{v.village ? ` · 📍 ${v.village}` : ''}{v.referred_by ? ` · Knows: ${v.referred_by}` : ''}<br />Asked on {ist(v.created_at)}</div>
            <PinBox id={v.id} kind={v.kind} name={v.name} />
            <div style={{ marginTop: '.5rem' }}>
              <form action={volAdminRemove} style={{ display: 'inline-block' }}><input type="hidden" name="id" value={v.id} />
                <Sure text={`Delete the request from ${v.name}?`} className="vl-btn line">✖ Reject request</Sure></form>
            </div>
          </div>
        ))}
      </section>

      <section className="vl-box b">
        <h3>👥 Volunteers ({rest.length})</h3>
        {rest.length === 0 && <p className="muted">No volunteer yet.</p>}
        {rest.map((v) => (
          <div key={v.id} className="vl-box" style={{ marginBottom: '.8rem', borderColor: v.online ? 'rgba(74,222,128,.7)' : undefined }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '.7rem', flexWrap: 'wrap' }}>
              <Avatar name={v.display || v.name} photo={v.photo} size={52} />
              <div style={{ flex: 1, minWidth: '9rem' }}>
                <div style={{ display: 'flex', gap: '.5rem', alignItems: 'center', flexWrap: 'wrap' }}><b>{v.display || v.name}</b><Pill kind={v.kind} /><span className="muted">{v.code}</span></div>
                <div className="muted" style={{ fontSize: '.85rem' }}>📞 {v.mobile}{v.village ? ` · 📍 ${v.village}` : ''}</div>
              </div>
              <span style={{ fontWeight: 900, fontSize: '.8rem', color: v.status === 'blocked' ? '#fca5a5' : v.online ? '#86efac' : v.logged_in ? '#fde047' : '#9db2cf' }}>
                {v.status === 'blocked' ? '🚷 BLOCKED' : v.online ? '🟢 ACTIVE NOW' : v.logged_in ? '🟡 LOGGED IN' : '⚪ OFFLINE'}
              </span>
            </div>
            <div className="muted" style={{ fontSize: '.82rem', margin: '.4rem 0' }}>
              Last seen {ago(v.last_seen)}{v.last_login ? ` · last login ${ist(v.last_login)}` : ''}{v.locked ? ' · 🔒 locked after wrong PINs' : ''}
              {v.device ? <><br />📱 {v.device}</> : null}
            </div>
            <div style={{ display: 'flex', gap: '.4rem', flexWrap: 'wrap' }}>
              {v.logged_in ? <Btn action={volAdminLogout} id={v.id} label="Log out now" cls="line" /> : null}
              {v.status === 'blocked' ? <Btn action={volAdminSet} id={v.id} status="active" label="Unblock" /> : <Btn action={volAdminSet} id={v.id} status="blocked" label="Block" cls="line" />}
              <form action={volAdminRemove} style={{ display: 'inline-block' }}><input type="hidden" name="id" value={v.id} />
                <Sure text={`Remove ${v.name} for good?`} className="vl-btn line"> Remove</Sure></form>
            </div>
            <details style={{ marginTop: '.5rem' }}>
              <summary style={{ cursor: 'pointer', fontWeight: 800 }}>🔑 Reset PIN</summary>
              <PinBox id={v.id} kind={v.kind} name={v.display || v.name} reset />
            </details>
            <details style={{ marginTop: '.4rem' }}>
              <summary style={{ cursor: 'pointer', fontWeight: 800 }}>📜 What this volunteer did</summary>
              {mine(v.id).length === 0 ? <p className="muted">Nothing yet.</p> : mine(v.id).map((l) => (
                <div key={l.id} style={{ display: 'flex', justifyContent: 'space-between', gap: '.6rem', padding: '.35rem 0', borderTop: '1px solid rgba(255,255,255,.1)', fontSize: '.88rem' }}>
                  <span>{WHAT[l.action] || l.action}{l.detail ? <span className="muted"> · {l.detail}</span> : null}</span><span className="muted" style={{ whiteSpace: 'nowrap' }}>{ist(l.created_at)}</span>
                </div>
              ))}
            </details>
          </div>
        ))}
      </section>

      <section className="vl-box g">
        <h3>📜 Latest activity (everyone)</h3>
        {log.length === 0 && <p className="muted">No activity yet.</p>}
        {log.slice(0, 40).map((l) => (
          <div key={l.id} style={{ display: 'flex', justifyContent: 'space-between', gap: '.6rem', padding: '.4rem 0', borderTop: '1px solid rgba(255,255,255,.1)', fontSize: '.88rem' }}>
            <span><b>{l.name || l.code || '—'}</b> {l.code ? <span className="muted">{l.code}</span> : null}<br />{WHAT[l.action] || l.action}{l.detail ? <span className="muted"> · {l.detail}</span> : null}</span>
            <span className="muted" style={{ whiteSpace: 'nowrap' }}>{ist(l.created_at)}</span>
          </div>
        ))}
      </section>
      <p><Link href="/admin" className="vl-btn line">← Back to Admin</Link></p>
    </main>
  );
}
