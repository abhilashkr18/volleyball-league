import Link from 'next/link';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import VolStyles from '@/components/VolStyles';
import { Sure } from '@/components/VolAdmin';
import { STATES } from '@/lib/groundStates';
import { adminStatus, adminDiaryAdd, adminDiarySet, adminEquipSave, adminEquipRemove } from '../ground-actions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Ground admin' };

const ist = (s) => { try { return new Date(s).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' }); } catch { return ''; } };
const small = { width: 'auto', padding: '.4rem .8rem', fontSize: '.75rem' };
const field = { padding: '.5rem', borderRadius: 10, border: '2px solid rgba(255,255,255,.25)', background: '#0b1220', color: '#fff', fontFamily: 'inherit' };

export default async function GroundAdmin() {
  const sb = supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) redirect('/login');
  const [{ data: g }, { data: diary }, { data: eq }] = await Promise.all([
    sb.rpc('gz_ground_get', { p_limit: 1 }), sb.rpc('gz_ground_admin_diary_list'), sb.rpc('gz_equip_admin_state'),
  ]);
  const cur = g && g.status ? g.status : null;
  const s = cur && STATES[cur.state] ? STATES[cur.state] : STATES.open;
  const items = (eq && eq.items) || [];
  const history = (eq && eq.history) || [];
  const lines = diary || [];
  const out = items.flatMap((it) => (it.loans || []).map((l) => ({ ...l, name: it.name })));

  return (
    <main className="wrap vl" style={{ maxWidth: 760 }}>
      <VolStyles />
      <section className="vl-hero">
        <h1>Ground</h1>
        <p className="muted" style={{ margin: '.5rem 0 0' }}>Status, diary and equipment</p>
      </section>
      <p><Link href="/admin" className="vl-btn line" style={{ ...small, padding: '.5rem 1rem' }}>← Admin</Link> <Link href="/ground" className="vl-btn line" style={{ ...small, padding: '.5rem 1rem' }}>View public page</Link></p>

      <section className="vl-box y">
        <h3>🏟 Ground status</h3>
        <div style={{ fontSize: '1.2rem', fontWeight: 900, color: s.color }}>{s.icon} {s.text}</div>
        <div className="muted" style={{ fontSize: '.82rem', marginBottom: '.6rem' }}>{cur && cur.note ? `${cur.note} · ` : ''}{cur ? `changed ${ist(cur.updated_at)}${cur.by ? ` by ${cur.by}` : ''}` : ''}</div>
        <form action={adminStatus} className="vl-form">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.4rem', marginBottom: '.6rem' }}>
            {Object.entries(STATES).map(([k, x]) => (
              <label key={k} style={{ display: 'inline-flex', gap: '.35rem', alignItems: 'center', padding: '.45rem .7rem', border: '2px solid rgba(255,255,255,.2)', borderRadius: 12, margin: 0, cursor: 'pointer' }}>
                <input type="radio" name="state" value={k} defaultChecked={cur ? cur.state === k : k === 'open'} style={{ width: 'auto', margin: 0 }} />{x.icon} {x.text}
              </label>
            ))}
          </div>
          <input type="text" name="note" maxLength={120} defaultValue={(cur && cur.note) || ''} placeholder="Small note (optional)" />
          <button className="vl-btn alt">Update status</button>
        </form>
      </section>

      <section className="vl-box b">
        <h3>📓 Ground Diary</h3>
        <form action={adminDiaryAdd} className="vl-form">
          <textarea name="body" rows={2} maxLength={280} required placeholder="Write a diary line as Admin" />
          <button className="vl-btn">Post as Admin</button>
        </form>
        <h3 style={{ marginTop: '1rem', fontSize: '.9rem' }}>Latest lines ({lines.length})</h3>
        {lines.length === 0 && <p className="muted">No lines yet.</p>}
        {lines.map((d) => (
          <div key={d.id} style={{ padding: '.55rem 0', borderTop: '1px solid rgba(255,255,255,.1)', opacity: d.hidden ? 0.55 : 1 }}>
            <div style={{ overflowWrap: 'anywhere' }}>{d.body}</div>
            <div className="muted" style={{ fontSize: '.78rem', margin: '.2rem 0 .4rem' }}>✍️ {d.author_name}{d.author_code ? ` (${d.author_code})` : ''} · {ist(d.created_at)}{d.hidden ? ' · HIDDEN' : ''}</div>
            <div style={{ display: 'flex', gap: '.4rem' }}>
              <form action={adminDiarySet}><input type="hidden" name="id" value={d.id} /><input type="hidden" name="action" value={d.hidden ? 'show' : 'hide'} /><button className="vl-btn line" style={small}>{d.hidden ? 'Show' : 'Hide'}</button></form>
              <form action={adminDiarySet}><input type="hidden" name="id" value={d.id} /><input type="hidden" name="action" value="delete" /><Sure text="Delete this diary line for good?" className="vl-btn line">Delete</Sure></form>
            </div>
          </div>
        ))}
      </section>

      <section className="vl-box p">
        <h3>🎽 Equipment</h3>
        <form action={adminEquipSave} className="vl-form" style={{ display: 'grid', gap: '.4rem', marginBottom: '1rem' }}>
          <b>Add an item</b>
          <input type="text" name="name" required maxLength={60} placeholder="Name, e.g. Volleyball" />
          <div style={{ display: 'flex', gap: '.4rem' }}>
            <input type="text" name="qty" inputMode="numeric" defaultValue="1" maxLength={3} style={{ maxWidth: '5rem' }} />
            <input type="text" name="note" maxLength={120} placeholder="Note (optional)" />
          </div>
          <button className="vl-btn alt">Add item</button>
        </form>
        {items.length === 0 && <p className="muted">No equipment yet. Add your first item above.</p>}
        {items.map((it) => (
          <div key={it.id} className="vl-box" style={{ marginBottom: '.6rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '.5rem', flexWrap: 'wrap' }}>
              <b>{it.name}</b><span style={{ fontWeight: 900, color: it.qty - it.out ? '#4ADE80' : '#F43F5E' }}>{Math.max(0, it.qty - it.out)} of {it.qty} here</span>
            </div>
            <form action={adminEquipSave} style={{ display: 'flex', gap: '.4rem', flexWrap: 'wrap', marginTop: '.5rem' }}>
              <input type="hidden" name="id" value={it.id} /><input type="hidden" name="name" value={it.name} />
              <input type="text" name="qty" inputMode="numeric" defaultValue={it.qty} maxLength={3} style={{ ...field, width: '4.5rem' }} />
              <input type="text" name="note" defaultValue={it.note || ''} maxLength={120} placeholder="Note" style={{ ...field, flex: 1, minWidth: '8rem' }} />
              <button className="vl-btn line" style={small}>Save</button>
            </form>
            <form action={adminEquipRemove} style={{ marginTop: '.4rem' }}><input type="hidden" name="id" value={it.id} /><Sure text={`Remove ${it.name} from the list?`} className="vl-btn line">Remove item</Sure></form>
          </div>
        ))}
        <h3 style={{ marginTop: '1rem', fontSize: '.9rem' }}>Out right now ({out.length})</h3>
        {out.length === 0 && <p className="muted">Everything is back. ✅</p>}
        {out.map((l) => (
          <div key={l.id} style={{ padding: '.45rem 0', borderTop: '1px solid rgba(255,255,255,.1)', fontSize: '.9rem' }}>
            <b>{l.qty} × {l.name}</b> with <b>{l.borrower}</b><div className="muted" style={{ fontSize: '.78rem' }}>Given {ist(l.issued_at)} by {l.issued_by}{l.due_on ? ` · due ${l.due_on}` : ''}</div>
          </div>
        ))}
        <h3 style={{ marginTop: '1rem', fontSize: '.9rem' }}>Recently returned</h3>
        {history.length === 0 && <p className="muted">Nothing returned yet.</p>}
        {history.map((h) => (
          <div key={h.id} style={{ padding: '.45rem 0', borderTop: '1px solid rgba(255,255,255,.1)', fontSize: '.88rem' }}>
            {h.condition === 'ok' ? '✅' : h.condition === 'damaged' ? '⚠️' : '❌'} {h.qty} × {h.name} from {h.borrower}
            <div className="muted" style={{ fontSize: '.78rem' }}>Back {ist(h.returned_at)} (taken by {h.returned_by_name}){h.return_note ? ` · ${h.return_note}` : ''}</div>
          </div>
        ))}
      </section>
    </main>
  );
}
