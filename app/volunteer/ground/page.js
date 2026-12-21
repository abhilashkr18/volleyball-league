import Link from 'next/link';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { getVol, getToken } from '@/lib/volunteerData';
import VolStyles from '@/components/VolStyles';
import { DiaryForm, StatusForm, IssueForm, ReturnForm } from '@/components/VolGround';
import { STATES } from '@/lib/groundStates';
import { gDiaryDelete } from '../ground-actions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Ground tools | Ground Zero Muri' };

const when = (s) => { try { return new Date(s).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' }); } catch { return ''; } };
const day = (s) => { try { return new Date(s).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' }); } catch { return ''; } };

export default async function VolunteerGround() {
  const sb = supabaseServer();
  const me = await getVol(sb);
  if (!me) redirect('/volunteer/login');
  const t = getToken();
  const [{ data: g }, { data: mine }, { data: equip }] = await Promise.all([
    sb.rpc('gz_ground_get', { p_limit: 1 }), sb.rpc('gz_vol_diary_mine', { p_token: t }), sb.rpc('gz_vol_equip_list', { p_token: t }),
  ]);
  const cur = g && g.status ? g.status : null;
  const s = cur && STATES[cur.state] ? STATES[cur.state] : STATES.open;
  const items = equip || [];
  return (
    <main className="wrap vl">
      <VolStyles />
      <section className="vl-hero">
        <h1>Ground tools</h1>
        <p className="muted" style={{ margin: '.5rem 0 0' }}>Diary, ground status and equipment</p>
      </section>
      <p><Link href="/volunteer" className="vl-btn line" style={{ width: 'auto', padding: '.5rem 1rem' }}>← My profile</Link></p>

      <section className="vl-box y">
        <h3>🏟 Ground status</h3>
        <div style={{ fontSize: '1.3rem', fontWeight: 900, color: s.color, marginBottom: '.2rem' }}>{s.icon} {s.text}</div>
        {cur && cur.note ? <div className="muted">{cur.note}</div> : null}
        {cur ? <div className="muted" style={{ fontSize: '.8rem', marginBottom: '.7rem' }}>Changed {when(cur.updated_at)}{cur.by ? ` by ${cur.by}` : ''}</div> : null}
        <StatusForm current={cur} />
      </section>

      <section className="vl-box b">
        <h3>📓 Ground Diary</h3>
        <DiaryForm />
        <h3 style={{ marginTop: '1rem', fontSize: '.9rem' }}>My lines</h3>
        {(mine || []).length === 0 && <p className="muted">You have not written anything yet.</p>}
        {(mine || []).map((d) => (
          <div key={d.id} style={{ display: 'flex', gap: '.6rem', alignItems: 'flex-start', padding: '.5rem 0', borderTop: '1px solid rgba(255,255,255,.1)' }}>
            <div style={{ flex: 1 }}>{d.body}<div className="muted" style={{ fontSize: '.75rem' }}>{when(d.created_at)}{d.hidden ? ' · hidden by admin' : ''}</div></div>
            <form action={gDiaryDelete}><input type="hidden" name="id" value={d.id} /><button className="vl-btn line" style={{ width: 'auto', padding: '.3rem .7rem', fontSize: '.75rem' }}>Delete</button></form>
          </div>
        ))}
      </section>

      <section className="vl-box p">
        <h3>🎽 Equipment</h3>
        {items.length === 0 && <p className="muted">The admin has not added any equipment yet.</p>}
        {items.map((it) => {
          const left = Math.max(0, it.qty - it.out);
          return (
            <div key={it.id} className="vl-box" style={{ marginBottom: '.7rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '.5rem', flexWrap: 'wrap' }}>
                <b>{it.name}</b><span style={{ fontWeight: 900, color: left ? '#4ADE80' : '#F43F5E' }}>{left} of {it.qty} here</span>
              </div>
              {it.note ? <div className="muted" style={{ fontSize: '.85rem' }}>{it.note}</div> : null}
              {(it.loans || []).map((l) => (
                <div key={l.id} style={{ marginTop: '.5rem', padding: '.5rem', borderRadius: 12, background: 'rgba(250,204,21,.08)', border: '1px solid rgba(250,204,21,.4)' }}>
                  <b>{l.qty} with {l.borrower}</b>
                  <div className="muted" style={{ fontSize: '.8rem' }}>Given {when(l.issued_at)} by {l.issued_by}{l.due_on ? ` · bring back by ${day(l.due_on)}` : ''}{l.note ? ` · ${l.note}` : ''}</div>
                  <details><summary style={{ cursor: 'pointer', fontWeight: 800, marginTop: '.3rem' }}>↩ Got it back</summary><ReturnForm loan={l} /></details>
                </div>
              ))}
              {left > 0 ? <details style={{ marginTop: '.5rem' }}><summary style={{ cursor: 'pointer', fontWeight: 800 }}>➡ Give out</summary><IssueForm item={it} /></details> : null}
            </div>
          );
        })}
      </section>
    </main>
  );
}
