import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';
import { KINDS, kindOf, fmtDate, yearOf, fetchPages } from '@/lib/events';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Events | Ground Zero Muri' };

function Card({ e, p }) {
  const k = kindOf(p?.kind);
  return (
    <Link href={`/events/${e.id}`} className="box" style={{ display: 'block', color: 'inherit', textDecoration: 'none' }}>
      {e.image_url && <img src={e.image_url} alt={e.title} style={{ width: '100%', height: 170, objectFit: 'cover', borderRadius: 10, marginBottom: '.7rem' }} />}
      {p?.kind && <span className="muted" style={{ fontSize: '.78rem', letterSpacing: '.04em', textTransform: 'uppercase' }}>{k.icon} {k.label}</span>}
      <h3 style={{ margin: '.2rem 0' }}>{e.title}</h3>
      <p className="muted" style={{ margin: '.2rem 0' }}>{p?.date_label || fmtDate(e.starts_at)}</p>
      <p className="muted" style={{ margin: '.2rem 0' }}>{e.sports?.name || 'All sports'}{e.venue ? ` · ${e.venue}` : ''}</p>
      {e.description && <p style={{ margin: '.5rem 0 0' }}>{e.description}</p>}
      <p style={{ margin: '.6rem 0 0', color: 'var(--or)', fontWeight: 600 }}>View details →</p>
    </Link>
  );
}

export default async function Events({ searchParams }) {
  const sb = supabaseServer();
  const { data: sports } = await sb.from('sports').select('id,slug,name').eq('is_active', true).order('id');
  const cur = (sports || []).find((s) => s.slug === searchParams.sport);
  const kind = KINDS[searchParams.kind] ? searchParams.kind : '';
  let q = sb.from('events').select('id,title,description,venue,starts_at,image_url,sports(name)').order('starts_at');
  if (cur) q = q.or(`sport_id.eq.${cur.id},sport_id.is.null`);
  const { data } = await q;
  const pages = await fetchPages(sb);
  const all = (data || []).filter((e) => !kind || pages[String(e.id)]?.kind === kind);
  const now = Date.now();
  const upcoming = all.filter((e) => new Date(e.starts_at).getTime() >= now);
  const past = all.filter((e) => new Date(e.starts_at).getTime() < now).reverse();
  const years = [];
  past.forEach((e) => { const y = yearOf(e.starts_at); let g = years.find((x) => x.y === y); if (!g) { g = { y, items: [] }; years.push(g); } g.items.push(e); });
  const link = (s, k) => `/events${s || k ? '?' : ''}${[s ? `sport=${s}` : '', k ? `kind=${k}` : ''].filter(Boolean).join('&')}`;
  const grid = { gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))' };
  return (
    <main className="wrap">
      <div className="sec-title"><h2>Events &amp; <em>Schedule</em></h2><p className="muted">Every event at Ground Zero Muri</p></div>
      <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap', justifyContent: 'center', marginBottom: '.8rem' }}>
        <Link className={cur ? 'btn btn-line' : 'btn'} href={link('', kind)}>All sports</Link>
        {(sports || []).map((s) => <Link key={s.slug} className={cur?.slug === s.slug ? 'btn' : 'btn btn-line'} href={link(s.slug, kind)}>{s.name}</Link>)}
      </div>
      <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap', justifyContent: 'center', marginBottom: '1.5rem' }}>
        <Link className={kind ? 'btn btn-line' : 'btn'} href={link(cur?.slug, '')}>All types</Link>
        {['tournament', 'milestone', 'community', 'archive'].map((k) => <Link key={k} className={kind === k ? 'btn' : 'btn btn-line'} href={link(cur?.slug, k)}>{KINDS[k].icon} {KINDS[k].label}</Link>)}
      </div>
      <h2>Upcoming <em>Events</em></h2>
      {upcoming.length === 0 && <p className="muted">No upcoming events yet. Check back soon.</p>}
      <div className="grid" style={grid}>{upcoming.map((e) => <Card key={e.id} e={e} p={pages[String(e.id)]} />)}</div>
      <h2 style={{ marginTop: '2rem' }}>Past <em>Events</em></h2>
      {past.length === 0 && <p className="muted">No past events yet.</p>}
      {years.map((g) => (
        <section key={g.y}>
          <h3 style={{ margin: '1.4rem 0 .6rem', opacity: .85 }}>{g.y}</h3>
          <div className="grid" style={grid}>{g.items.map((e) => <Card key={e.id} e={e} p={pages[String(e.id)]} />)}</div>
        </section>
      ))}
    </main>
  );
}
