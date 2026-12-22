import Link from 'next/link';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import VolStyles from '@/components/VolStyles';
import { Sure } from '@/components/VolAdmin';
import { pickFestival, nextOccurrence, safeColor } from '@/lib/festivals';
import { festivalSave, festivalDelete } from '../festival-actions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Festival Mode admin' };

const ERR = { name: 'Please write a festival name.', date: 'Check the dates: the last day cannot be before the first day.', dup: 'This festival already exists on that date.', save: 'Could not save. Check that you are signed in as admin.' };
const fmt = (d) => { try { return new Date(d + 'T00:00:00Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }); } catch { return d; } };
const field = { padding: '.5rem', borderRadius: 10, border: '2px solid rgba(255,255,255,.25)', background: '#0b1220', color: '#fff', fontFamily: 'inherit', width: '100%' };

function Form({ f }) {
  const v = f || { name_en: '', name_hi: '', greet_en: '', greet_hi: '', emoji: '🎉', start_date: '', end_date: '', yearly: false, lead_days: 2, c1: '#F59E0B', c2: '#EC4899', c3: '#22D3EE', particles: true, enabled: true };
  return (
    <form action={festivalSave} className="vl-form">
      {f ? <input type="hidden" name="id" value={f.id} /> : null}
      <label>Festival name (English)</label>
      <input type="text" name="name_en" defaultValue={v.name_en} maxLength={60} required style={field} />
      <label>Name in Hindi (optional)</label>
      <input type="text" name="name_hi" defaultValue={v.name_hi || ''} maxLength={60} style={field} />
      <label>Greeting shown on the banner (English)</label>
      <input type="text" name="greet_en" defaultValue={v.greet_en || ''} maxLength={120} placeholder="Happy Diwali from Ground Zero Muri!" style={field} />
      <label>Greeting in Hindi (optional)</label>
      <input type="text" name="greet_hi" defaultValue={v.greet_hi || ''} maxLength={120} style={field} />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.6rem' }}>
        <div><label>First day</label><input type="date" name="start_date" defaultValue={v.start_date} required style={field} /></div>
        <div><label>Last day (same if one day)</label><input type="date" name="end_date" defaultValue={v.end_date} style={field} /></div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.6rem' }}>
        <div><label>Emoji</label><input type="text" name="emoji" defaultValue={v.emoji} maxLength={8} style={field} /></div>
        <div><label>Show "coming soon" days before</label><input type="number" name="lead_days" min={0} max={14} defaultValue={v.lead_days} style={field} /></div>
      </div>
      <label>Colours of the banner and header line</label>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '.6rem' }}>
        <input type="color" name="c1" defaultValue={v.c1} style={{ ...field, height: 44, padding: 2 }} />
        <input type="color" name="c2" defaultValue={v.c2} style={{ ...field, height: 44, padding: 2 }} />
        <input type="color" name="c3" defaultValue={v.c3} style={{ ...field, height: 44, padding: 2 }} />
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', margin: '.7rem 0' }}>
        <label style={{ display: 'inline-flex', gap: '.4rem', alignItems: 'center', margin: 0 }}><input type="checkbox" name="yearly" defaultChecked={v.yearly} style={{ width: 'auto', margin: 0 }} /> Repeat every year on this date</label>
        <label style={{ display: 'inline-flex', gap: '.4rem', alignItems: 'center', margin: 0 }}><input type="checkbox" name="particles" defaultChecked={v.particles} style={{ width: 'auto', margin: 0 }} /> Falling emojis</label>
        <label style={{ display: 'inline-flex', gap: '.4rem', alignItems: 'center', margin: 0 }}><input type="checkbox" name="enabled" defaultChecked={v.enabled} style={{ width: 'auto', margin: 0 }} /> On</label>
      </div>
      <button className="vl-btn">{f ? 'Save changes' : 'Add festival'}</button>
    </form>
  );
}

export default async function FestivalsAdmin({ searchParams }) {
  const sb = supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) redirect('/login');
  const { data } = await sb.from('gz_festivals').select('*').order('start_date');
  const rows = data || [];
  const now = pickFestival(rows);
  const list = rows.map((f) => ({ f, next: nextOccurrence(f) })).sort((a, b) => (a.next ? a.next.start : '9999') < (b.next ? b.next.start : '9999') ? -1 : 1);
  const upcomingNone = list.filter((x) => x.next && !x.f.yearly).length === 0;

  return (
    <main className="wrap vl" style={{ maxWidth: 760 }}>
      <VolStyles />
      <section className="vl-hero">
        <h1>Festival Mode</h1>
        <p className="muted" style={{ margin: '.5rem 0 0' }}>On a festival the site shows a greeting banner, falling emojis and festival colours by itself.</p>
      </section>
      <p><Link href="/admin" className="vl-btn line" style={{ width: 'auto', padding: '.5rem 1rem', fontSize: '.8rem' }}>← Admin</Link></p>
      {searchParams?.err && ERR[searchParams.err] ? <div className="vl-msg" style={{ borderColor: '#F43F5E' }}>{ERR[searchParams.err]}</div> : null}
      {searchParams?.ok ? <div className="vl-msg">Saved ✔ The site updates within about 5 minutes.</div> : null}

      <section className="vl-box y">
        <h3>🎉 Right now</h3>
        {now ? <p style={{ margin: 0 }}><b>{now.f.emoji} {now.f.name_en}</b> {now.phase === 'on' ? 'is showing on the site.' : `starts in ${now.daysTo} day${now.daysTo === 1 ? '' : 's'}; the "coming soon" banner is showing.`}</p>
          : <p className="muted" style={{ margin: 0 }}>No festival today, so the site looks normal.</p>}
        {upcomingNone ? <p className="muted" style={{ margin: '.6rem 0 0', fontSize: '.85rem' }}>⚠ No upcoming festival with a fixed year is left. Festivals like Diwali and Holi move every year, so add next year's dates below.</p> : null}
      </section>

      <section className="vl-box b">
        <h3>➕ Add a festival</h3>
        <Form />
      </section>

      <section className="vl-box y">
        <h3>📅 All festivals ({rows.length})</h3>
        {list.map(({ f, next }) => {
          const g = `linear-gradient(90deg,${safeColor(f.c1, '#F59E0B')},${safeColor(f.c2, '#EC4899')},${safeColor(f.c3, '#22D3EE')})`;
          return (
            <details key={f.id} style={{ borderTop: '1px solid rgba(255,255,255,.12)', padding: '.6rem 0' }}>
              <summary style={{ cursor: 'pointer', display: 'flex', gap: '.6rem', alignItems: 'center', flexWrap: 'wrap' }}>
                <span style={{ width: 44, height: 12, borderRadius: 6, background: g, flex: 'none' }} />
                <b>{f.emoji} {f.name_en}</b>
                <span className="muted" style={{ fontSize: '.8rem' }}>{next ? `${fmt(next.start)}${next.end !== next.start ? ` – ${fmt(next.end)}` : ''}` : 'date passed'}{f.yearly ? ' · every year' : ''}{f.enabled ? '' : ' · OFF'}</span>
              </summary>
              <div style={{ marginTop: '.6rem' }}>
                <Form f={f} />
                <form action={festivalDelete} style={{ marginTop: '.5rem' }}>
                  <input type="hidden" name="id" value={f.id} />
                  <Sure text="Delete this festival?" className="vl-btn line">Delete festival</Sure>
                </form>
              </div>
            </details>
          );
        })}
      </section>
    </main>
  );
}
