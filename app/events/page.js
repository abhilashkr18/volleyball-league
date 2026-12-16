import Link from 'next/link';
import Avatar from '@/components/Avatar';
import { supabaseServer } from '@/lib/supabase/server';
import { KINDS, kindOf, fmtDate, yearOf, fetchPages } from '@/lib/events';
import EventsStyles from '@/components/EventsStyles';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Events | Ground Zero Muri' };

function soonLabel(start, now) {
  const d = Math.ceil((new Date(start).getTime() - now) / 86400000);
  return d <= 0 ? 'Today' : d === 1 ? 'Tomorrow' : `In ${d} days`;
}

function Card({ e, p, now, upcoming }) {
  const k = kindOf(p?.kind);
  const key = KINDS[p?.kind] ? p.kind : 'other';
  return (
    <Link href={`/events/${e.id}`} className={`ev-card k-${key}`}>
      <div className="ev-media">
        {e.image_url ? <Avatar thumb="md" src={e.image_url} alt={e.title} /> : <div className="ev-big" aria-hidden="true">{k.icon}</div>}
        {p?.kind && <span className="ev-kind">{k.icon} {k.label}</span>}
        {upcoming && <span className="ev-soon">{soonLabel(e.starts_at, now)}</span>}
      </div>
      <div className="ev-body">
        <h3>{e.title}</h3>
        <span className="ev-date">{p?.date_label || fmtDate(e.starts_at)}</span>
        <p className="ev-meta">{e.sports?.name || 'All sports'}{e.venue ? ` · ${e.venue}` : ''}</p>
        {e.description && <p className="ev-desc">{e.description}</p>}
        <span className="ev-go">View details →</span>
      </div>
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
  return (
    <main className="wrap evx">
      <EventsStyles />
      <section className="ev-hero">
        <h1>Events &amp; <em>Schedule</em></h1>
        <p>Every event at Ground Zero Muri</p>
        <div className="ev-stats">
          <div><b>{upcoming.length}</b><small>Upcoming</small></div>
          <div><b>{past.length}</b><small>Past events</small></div>
          <div><b>{years.length}</b><small>Years</small></div>
        </div>
      </section>
      <div className="ev-chips">
        <Link className={cur ? 'ev-chip' : 'ev-chip on'} href={link('', kind)}>All sports</Link>
        {(sports || []).map((s) => <Link key={s.slug} className={cur?.slug === s.slug ? 'ev-chip on' : 'ev-chip'} href={link(s.slug, kind)}>{s.name}</Link>)}
      </div>
      <div className="ev-chips">
        <Link className={kind ? 'ev-chip' : 'ev-chip on'} href={link(cur?.slug, '')}>All types</Link>
        {['tournament', 'milestone', 'community', 'archive'].map((k) => <Link key={k} className={kind === k ? 'ev-chip on' : 'ev-chip'} href={link(cur?.slug, k)}>{KINDS[k].icon} {KINDS[k].label}</Link>)}
      </div>
      <h2 className="ev-label">Upcoming <em>Events</em></h2>
      {upcoming.length === 0 && <p className="ev-none">No upcoming events yet. Check back soon.</p>}
      <div className="ev-grid">{upcoming.map((e) => <Card key={e.id} e={e} p={pages[String(e.id)]} now={now} upcoming />)}</div>
      <h2 className="ev-label" style={{ marginTop: '2rem' }}>Past <em>Events</em></h2>
      {past.length === 0 && <p className="ev-none">No past events yet.</p>}
      {years.map((g) => (
        <section key={g.y}>
          <h3 className="ev-year">{g.y}</h3>
          <div className="ev-grid">{g.items.map((e) => <Card key={e.id} e={e} p={pages[String(e.id)]} now={now} />)}</div>
        </section>
      ))}
    </main>
  );
}
