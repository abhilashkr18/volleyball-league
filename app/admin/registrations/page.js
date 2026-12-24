import Link from 'next/link';
import { headers } from 'next/headers';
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
const done = (msg, err) => {
  revalidatePath('/auction'); revalidatePath('/register');
  redirect('/admin/registrations?' + (err ? 'error=' + encodeURIComponent(err) : 'saved=' + encodeURIComponent(msg || '1')));
};
const toIso = (v) => { const s = String(v || '').trim(); if (!s) return null; const d = new Date(s + ':00+05:30'); return Number.isNaN(d.getTime()) ? null : d.toISOString(); };
const toLocal = (t) => (t ? new Date(t).toLocaleString('sv-SE', { timeZone: 'Asia/Kolkata' }).slice(0, 16).replace(' ', 'T') : '');

async function saveWindow(fd) {
  'use server';
  const sb = await guard();
  const { error } = await sb.from('reg_windows').upsert({
    competition_id: String(fd.get('comp')), is_open: fd.get('is_open') === 'on',
    opens_at: toIso(fd.get('opens_at')), closes_at: toIso(fd.get('closes_at')), auction_at: toIso(fd.get('auction_at')),
    note: String(fd.get('note') || '').trim().slice(0, 300) || null, updated_at: new Date().toISOString(),
  }, { onConflict: 'competition_id' });
  done('Window saved', error ? 'Save nahi hua. Pehle registration.sql run karo.' : null);
}

async function updateReg(fd) {
  'use server';
  const sb = await guard();
  const id = String(fd.get('id'));
  const act = String(fd.get('do'));
  if (act === 'delete') { await sb.from('registrations').delete().eq('id', id); done('Deleted'); }
  const patch = {};
  if (['approved', 'rejected', 'pending'].includes(act)) patch.status = act;
  const bp = Math.floor(Number(String(fd.get('base_price') || '').replace(/[,\s]/g, '')));
  patch.base_price = Number.isFinite(bp) && bp >= 0 && String(fd.get('base_price') || '').trim() !== '' ? bp : null;
  patch.category = String(fd.get('category') || '').trim().slice(0, 4) || null;
  patch.skill = String(fd.get('skill') || '').trim().slice(0, 40) || null;
  const code = String(fd.get('player_code') || '').trim();
  if (code) {
    if (!/^[A-Za-z0-9-]{3,20}$/.test(code)) done(null, 'GZM ID sahi format me likho.');
    const { data: p } = await sb.from('players').select('player_code').or(`player_code.ilike.${code},gz_id.ilike.${code}`).maybeSingle();
    if (!p) done(null, 'Ye GZM ID nahi mili.');
    patch.player_code = p.player_code; patch.is_outside = false;
  } else { patch.player_code = null; patch.is_outside = true; }
  const { error } = await sb.from('registrations').update(patch).eq('id', id);
  done('Updated', error ? 'Update nahi hua.' : null);
}

async function approveAll(fd) {
  'use server';
  const sb = await guard();
  await sb.from('registrations').update({ status: 'approved' }).eq('competition_id', String(fd.get('comp'))).eq('status', 'pending');
  done('Sab approve ho gaye');
}

const box = { width: '100%', font: 'inherit', padding: '.6rem', borderRadius: 8, border: '1px solid #3A3A40', background: '#0A0A0B', color: 'inherit' };
const WHY = {
  dup_code: 'This GZM ID is already registered (maybe a wrong ID was typed)', dup_person: 'Same name and date of birth already registered', dup_phone: 'Same phone already registered',
  dup: 'Already registered', closed: 'Registration was closed', name: 'Name not valid', dob: 'Date of birth not valid', phone: 'Phone number not valid',
  emergency: 'Emergency number not valid', required: 'A required question was left blank', kpl: 'KPL number not selected', declare: 'Declaration not ticked',
  code: 'GZM ID not found', full: 'Registration was full',
};
const whyOf = (a) => WHY[a.reason === 'dup' && a.field ? `dup_${a.field}` : a.reason] || a.reason || '-';
const ST = { pending: '⏳ Pending', approved: '✅ Approved', rejected: '❌ Rejected' };

export default async function AdminRegistrations({ searchParams }) {
  const sb = await guard();
  const host = headers().get('host') || '';
  const [{ data: comps }, { data: wins, error: e1 }, { data: regs }, { data: atts }] = await Promise.all([
    sb.from('competitions').select('id,name,sports(name)').order('name').limit(60),
    sb.from('reg_windows').select('*'),
    sb.from('registrations').select('*').order('id', { ascending: false }).limit(800),
    sb.from('reg_attempts').select('*').order('id', { ascending: false }).limit(300),
  ]);
  const A = {};
  (atts || []).forEach((a) => { (A[a.competition_id] = A[a.competition_id] || []).push(a); });
  const W = Object.fromEntries((wins || []).map((x) => [x.competition_id, x]));
  const R = {};
  (regs || []).forEach((r) => { (R[r.competition_id] = R[r.competition_id] || []).push(r); });
  const list = (comps || []).slice().sort((a, b) => (R[String(b.id)]?.length || 0) - (R[String(a.id)]?.length || 0) || (W[String(b.id)] ? 1 : 0) - (W[String(a.id)] ? 1 : 0));

  return (
    <main className="wrap" style={{ maxWidth: 760 }}>
      <p><Link href="/admin">← Admin</Link> · <Link href="/register">Public registration page</Link></p>
      <h1>Registrations</h1>
      <p className="muted">Har competition ki apni registration window. Open karo, link share karo, approve karo, phir auction setup me "Import" dabao.</p>
      {searchParams?.saved && <div className="warn">Done: {searchParams.saved}</div>}
      {searchParams?.error && <div className="err">{searchParams.error}</div>}
      {e1 && <div className="err">Pehle registration.sql Supabase SQL Editor me run karo.</div>}

      {list.map((c) => {
        const id = String(c.id); const w = W[id] || {}; const rows = R[id] || [];
        const pend = rows.filter((r) => r.status === 'pending').length;
        const tries = A[id] || [];
        return (
          <details key={id} className="panel" open={!!W[id] || rows.length > 0}>
            <summary style={{ cursor: 'pointer', fontWeight: 800 }}>{c.name} <span className="muted">· {c.sports?.name} · {rows.length} registrations{pend ? ` · ${pend} pending` : ''}{tries.length ? ` · ${tries.length} rejected tries` : ''}{w.is_open ? ' · 🟢 OPEN' : ''}</span></summary>
            <form action={saveWindow} style={{ marginTop: '.6rem' }}>
              <input type="hidden" name="comp" value={id} />
              <label><input type="checkbox" name="is_open" defaultChecked={!!w.is_open} style={{ width: 'auto' }} /> Registration open hai</label>
              <div className="row">
                <div><label>Kab se (optional, IST)</label><input type="datetime-local" name="opens_at" defaultValue={toLocal(w.opens_at)} /></div>
                <div><label>Kab tak (optional, IST)</label><input type="datetime-local" name="closes_at" defaultValue={toLocal(w.closes_at)} /></div>
              </div>
              <label>Auction ki date (tentative, IST)</label>
              <input type="datetime-local" name="auction_at" defaultValue={toLocal(w.auction_at)} />
              <label>Note (page par dikhega)</label>
              <input name="note" maxLength={300} defaultValue={w.note || ''} placeholder="Jaise: Fees nahi hai. Photo WhatsApp par bhejna." />
              <p className="muted">Share link: <b>https://{host}/register/{id}</b></p>
              <p style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap' }}>
                <button type="submit">Save window</button>
                <a className="btn btn-line" href={`https://wa.me/?text=${encodeURIComponent(`${c.name} ke liye registration yahan karo: https://${host}/register/${id}`)}`} target="_blank" rel="noopener noreferrer">📲 WhatsApp share</a>
                <Link className="btn btn-line" href={`/admin/auctions/${id}`}>Auction setup</Link>
                {rows.length > 0 && <a className="btn btn-line" href={`/admin/registrations/export?comp=${encodeURIComponent(id)}`}>⬇ CSV</a>}
              </p>
            </form>
            {pend > 0 && <form action={approveAll}><input type="hidden" name="comp" value={id} /><button type="submit">✅ Sab {pend} pending approve karo</button></form>}

            {tries.length > 0 && (
              <details style={{ marginTop: '.8rem', borderTop: '1px solid var(--line)', paddingTop: '.7rem' }}>
                <summary style={{ cursor: 'pointer', fontWeight: 800 }}>🚫 Rejected tries ({tries.length})</summary>
                <p className="muted" style={{ margin: '.4rem 0' }}>People who pressed Register but were stopped, and why. If a real person is here, ask them to register again with the correct details.</p>
                {tries.slice(0, 40).map((a) => (
                  <p key={a.id} style={{ margin: '0 0 .5rem', padding: '.5rem', borderRadius: 8, background: 'rgba(255,255,255,.05)' }}>
                    <b>{a.name || '(no name)'}</b> <span className="muted">· {new Date(a.at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</span><br />
                    <span style={{ color: '#FDA4AF' }}>{whyOf(a)}</span>
                    <span className="muted">{a.phone ? ` · 📞 ${a.phone}` : ''}{a.player_code ? ` · ${a.player_code}` : ''}{a.dob ? ` · DOB ${a.dob}` : ''}</span>
                  </p>
                ))}
              </details>
            )}

            {rows.map((r) => (
              <form key={r.id} action={updateReg} style={{ borderTop: '1px solid var(--line)', marginTop: '.8rem', paddingTop: '.7rem' }}>
                <input type="hidden" name="id" value={r.id} />
                <p style={{ margin: '0 0 .3rem' }}><b>#{r.id} {r.name}</b> {r.is_outside ? <span className="muted">· OUTSIDE</span> : <span className="code">{r.player_code}</span>} <span className="muted">· {ST[r.status]}{r.lot_id ? ' · auction me' : ''}</span></p>
                <p style={{ margin: '0 0 .3rem' }}>{r.nickname ? `"${r.nickname}" · ` : ''}{r.age ? `${r.age} yrs · ` : ''}{r.place ? `${r.place} · ` : ''}📞 {r.phone ? <a href={`tel:${r.phone}`}>{r.phone}</a> : 'no number'}{r.emergency ? ` · SOS ${r.emergency}` : ''}</p>
                <p className="muted" style={{ margin: '0 0 .4rem', fontSize: '.85rem' }}>{[r.bat_style, r.bowl_style, r.keeper && `WK: ${r.keeper}`, r.experience, r.kpl_played && (r.kpl_played === 'none' ? 'KPL: no' : `KPL ${r.kpl_played}`), r.availability && `Avail: ${r.availability}`].filter(Boolean).join(' · ')}{r.about ? ` — "${r.about}"` : ''}{r.extra ? ` — Note: ${r.extra}` : ''}</p>
                <div className="row">
                  <div><label>Role</label><input name="skill" defaultValue={r.skill || ''} maxLength={40} /></div>
                  <div><label>GZM ID (khali = outside)</label><input name="player_code" defaultValue={r.player_code || ''} /></div>
                </div>
                <div className="row">
                  <div><label>Base price (₹)</label><input name="base_price" type="number" min="0" defaultValue={r.base_price ?? ''} placeholder="default" /></div>
                  <div><label>Category</label><select name="category" defaultValue={r.category || ''} style={box}><option value="">-</option><option>A</option><option>B</option><option>C</option></select></div>
                </div>
                <p style={{ display: 'flex', gap: '.4rem', flexWrap: 'wrap', marginBottom: 0 }}>
                  <button name="do" value="approved" type="submit">Approve</button>
                  <button name="do" value="rejected" type="submit" className="btn-line">Reject</button>
                  <button name="do" value="save" type="submit" className="btn-line">Save</button>
                  <button name="do" value="delete" type="submit" className="btn-line">Delete</button>
                </p>
              </form>
            ))}
          </details>
        );
      })}
    </main>
  );
}
