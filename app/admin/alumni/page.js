import Link from 'next/link';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import VolStyles from '@/components/VolStyles';
import { Sure } from '@/components/VolAdmin';
import { CATS, catOf } from '@/lib/alumni';
import { alumniSave, alumniToggle, alumniDelete, askStatus } from './actions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Alumni admin' };

const ERR = { name: 'Please write the name.', gzm: 'That GZM ID was not found.', dup: 'This GZM ID is already added as an alumnus.', save: 'Could not save.' };
const field = { padding: '.6rem', borderRadius: 10, border: '2px solid rgba(255,255,255,.25)', background: '#0b1220', color: '#fff', fontFamily: 'inherit', width: '100%', boxSizing: 'border-box', margin: '.2rem 0 .7rem', fontSize: '1rem' };
const two = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.6rem' };
const when = (s) => { try { return new Date(s).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }); } catch { return ''; } };

export default async function AlumniAdmin({ searchParams }) {
  const sb = supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) redirect('/login');
  const eid = Number(searchParams?.e) || 0;
  const [{ data: rows }, { data: asks }] = await Promise.all([
    sb.from('gz_alumni').select('*').order('created_at', { ascending: false }),
    sb.from('gz_alumni_asks').select('*').order('id', { ascending: false }).limit(60),
  ]);
  const list = rows || [];
  const nameOf = Object.fromEntries(list.map((a) => [a.id, a.name]));
  const edit = list.find((a) => a.id === eid) || null;
  const v = edit || { name: '', player_code: '', batch_year: '', cat: 'army', role_title: '', place: '', story: '', photo_url: '', mentor: false, mentor_note: '', active: true };
  const newAsks = (asks || []).filter((a) => a.status === 'new');
  const msg = searchParams?.err ? <div className="vl-msg bad">{ERR[searchParams.err] || 'Something went wrong.'}</div> : searchParams?.ok ? <div className="vl-msg">Saved ✔</div> : null;

  return (
    <main className="wrap vl" style={{ maxWidth: 760 }}>
      <VolStyles />
      <section className="vl-hero"><h1>Alumni</h1><p className="muted" style={{ margin: '.5rem 0 0' }}>Ground Zero Se Kahan Tak</p></section>
      <p style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap' }}>
        <Link href="/admin" className="vl-btn line" style={{ width: 'auto', padding: '.5rem 1rem', fontSize: '.8rem' }}>← Admin</Link>
        <Link href="/alumni" className="vl-btn line" style={{ width: 'auto', padding: '.5rem 1rem', fontSize: '.8rem' }}>View public page</Link>
      </p>
      {msg}

      {newAsks.length > 0 && (
        <section className="vl-box y">
          <h3>📨 Juniors asking for guidance ({newAsks.length})</h3>
          <p className="muted" style={{ marginTop: 0 }}>Call or WhatsApp the junior, then connect them with the alumnus. Phone numbers are only visible here.</p>
          {newAsks.map((a) => (
            <div key={a.id} style={{ padding: '.6rem', marginBottom: '.5rem', borderRadius: 12, background: 'rgba(255,255,255,.06)' }}>
              <b>{a.name}</b> <span className="muted">wants to talk to</span> <b>{nameOf[a.alumni_id] || 'alumnus'}</b>
              <div className="muted" style={{ fontSize: '.85rem' }}>{when(a.created_at)}{a.message ? ` · "${a.message}"` : ''}</div>
              <div style={{ display: 'flex', gap: '.4rem', flexWrap: 'wrap', marginTop: '.4rem' }}>
                <a className="vl-btn" style={{ width: 'auto', padding: '.5rem .8rem' }} href={`tel:${a.phone}`}>📞 {a.phone}</a>
                <a className="vl-btn line" style={{ width: 'auto', padding: '.5rem .8rem' }} href={`https://wa.me/${a.phone.length === 10 ? '91' + a.phone : a.phone}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
                <form action={askStatus}><input type="hidden" name="id" value={a.id} /><button name="do" value="done" className="vl-btn alt" style={{ width: 'auto', padding: '.5rem .8rem' }}>✔ Done</button></form>
              </div>
            </div>
          ))}
        </section>
      )}

      <section className="vl-box p">
        <h3>{edit ? `Edit · ${edit.name}` : 'Add an alumnus'}</h3>
        <form action={alumniSave} className="vl-form" key={edit ? edit.id : 'new'}>
          {edit ? <input type="hidden" name="id" value={edit.id} /> : null}
          <label>GZM ID <small>(if he was a registered player: name and photo come from the profile)</small></label>
          <input name="player_code" defaultValue={v.player_code || ''} maxLength={20} placeholder="GZM-000123" style={field} />
          <label>Name <small>(leave empty to use the profile name)</small></label>
          <input name="name" defaultValue={v.name} maxLength={60} style={field} />
          <div style={two}>
            <div><label>What is he now?</label>
              <select name="cat" defaultValue={v.cat} style={field}>{CATS.map(([k, l, i]) => <option key={k} value={k}>{i} {l}</option>)}</select></div>
            <div><label>Played in (year)</label><input name="batch_year" type="number" min={1990} max={2100} defaultValue={v.batch_year || ''} placeholder="2018" style={field} /></div>
          </div>
          <label>Post / work <small>(example: Constable, CRPF)</small></label>
          <input name="role_title" defaultValue={v.role_title || ''} maxLength={80} style={field} />
          <label>Where now <small>(city or country)</small></label>
          <input name="place" defaultValue={v.place || ''} maxLength={60} placeholder="Ranchi" style={field} />
          <label>His story <small>(a few lines: how Ground Zero helped him)</small></label>
          <textarea name="story" rows={4} maxLength={1200} defaultValue={v.story || ''} style={field} />
          <label>Photo link <small>(optional, starts with https://)</small></label>
          <input name="photo_url" defaultValue={v.photo_url || ''} maxLength={300} style={field} />
          <label style={{ display: 'flex', gap: '.5rem', alignItems: 'center' }}><input type="checkbox" name="mentor" defaultChecked={v.mentor} style={{ width: 'auto', margin: 0 }} /> He is happy to guide juniors</label>
          <label style={{ marginTop: '.6rem' }}>What can he help with? <small>(shown on the page)</small></label>
          <input name="mentor_note" defaultValue={v.mentor_note || ''} maxLength={200} placeholder="Army physical and written exam preparation" style={field} />
          {edit ? <label style={{ display: 'flex', gap: '.5rem', alignItems: 'center', marginBottom: '.6rem' }}><input type="checkbox" name="active" defaultChecked={v.active} style={{ width: 'auto', margin: 0 }} /> Show on the public page</label> : null}
          <button className="vl-btn">{edit ? 'Save changes' : 'Add alumnus'}</button>
          {edit ? <Link href="/admin/alumni" className="vl-btn line" style={{ marginTop: '.5rem' }}>Cancel</Link> : null}
        </form>
      </section>

      <section className="vl-box b">
        <h3>All alumni ({list.length})</h3>
        {list.length === 0 ? <p className="muted">Nobody added yet.</p> : null}
        {list.map((a) => (
          <div key={a.id} style={{ display: 'flex', gap: '.4rem', alignItems: 'center', marginBottom: '.5rem', opacity: a.active ? 1 : 0.5 }}>
            <span style={{ flex: 1, fontWeight: 800 }}>{catOf(a.cat)[2]} {a.name} <small className="muted">{a.role_title || catOf(a.cat)[1]}{a.place ? ` · ${a.place}` : ''}{a.mentor ? ' · mentor' : ''}{a.active ? '' : ' · hidden'}</small></span>
            <Link href={`/admin/alumni?e=${a.id}`} className="vl-btn" style={{ width: 'auto', padding: '.5rem .8rem' }}>Edit</Link>
            <form action={alumniToggle}><input type="hidden" name="id" value={a.id} /><input type="hidden" name="to" value={a.active ? '0' : '1'} /><button className="vl-btn line" style={{ width: 'auto', padding: '.5rem .8rem' }}>{a.active ? 'Hide' : 'Show'}</button></form>
            <form action={alumniDelete}><input type="hidden" name="id" value={a.id} /><Sure text="Delete this alumnus?" className="vl-btn line">🗑</Sure></form>
          </div>
        ))}
      </section>
    </main>
  );
}
