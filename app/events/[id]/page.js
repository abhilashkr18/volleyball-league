import Link from 'next/link';
import Avatar from '@/components/Avatar';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { KINDS, kindOf, fmtDate, fetchPages } from '@/lib/events';
import EventsStyles from '@/components/EventsStyles';

export const dynamic = 'force-dynamic';

async function load(sb, id) {
  const { data: e } = await sb.from('events').select('id,title,description,venue,starts_at,image_url,sports(name)').eq('id', id).maybeSingle();
  return e;
}

export async function generateMetadata({ params }) {
  const e = await load(supabaseServer(), params.id);
  return { title: e ? `${e.title} | Ground Zero Muri` : 'Event | Ground Zero Muri', description: e?.description || undefined };
}

export default async function EventPage({ params }) {
  const sb = supabaseServer();
  const e = await load(sb, params.id);
  if (!e) notFound();
  const p = (await fetchPages(sb, [e.id]))[String(e.id)] || null;
  const { data: isAdmin } = await sb.rpc('is_admin');
  const { data: around } = await sb.from('events').select('id,title,starts_at').order('starts_at');
  const list = around || [];
  const i = list.findIndex((x) => String(x.id) === String(e.id));
  const prev = i > 0 ? list[i - 1] : null;
  const next = i >= 0 && i < list.length - 1 ? list[i + 1] : null;
  const k = kindOf(p?.kind);
  const facts = Array.isArray(p?.facts) ? p.facts : [];
  const paras = String(p?.body || '').split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);
  const key = KINDS[p?.kind] ? p.kind : 'other';
  return (
    <main className={`wrap evx k-${key}`} style={{ maxWidth: 760 }}>
      <EventsStyles />
      <div className="ev-top">
        <Link className="ev-pill" href="/events">← All events</Link>
        {isAdmin && <Link className="ev-pill edit" href={`/admin/events/${e.id}`}>✏️ Edit this event</Link>}
        {isAdmin && <Link className="ev-pill" href={`/admin/events/share?e=${e.id}`}>📸 Share card</Link>}
      </div>
      {e.image_url && <div className="ev-frame"><Avatar thumb="md" src={e.image_url} alt={e.title} /></div>}
      {p?.kind && <span className="ev-kindtag">{k.icon} {k.label}</span>}
      <h1 className="ev-title">{e.title}</h1>
      <div className="ev-chips2">
        <span>{p?.date_label || fmtDate(e.starts_at)}</span>
        <span>{e.sports?.name || 'All sports'}{e.venue ? ` · ${e.venue}` : ''}</span>
      </div>
      {e.description && <p className="ev-lead">{e.description}</p>}
      {facts.length > 0 && (
        <div className="ev-facts">
          <h3>Key facts</h3>
          <table><tbody>
            {facts.map((f, n) => <tr key={n}><td>{f.label}</td><td><b>{f.value}</b></td></tr>)}
          </tbody></table>
        </div>
      )}
      <div className="ev-text">{paras.map((t, n) => <p key={n} style={{ whiteSpace: 'pre-line' }}>{t}</p>)}</div>
      {p?.archive_no && <p><Link className="ev-btn" href={`/archive/${p.archive_no}`}>📖 Open the full scorecard (Match #{p.archive_no})</Link></p>}
      {p?.note && <p className="ev-note">{p.note}</p>}
      <div className="ev-pn">
        {prev ? <Link href={`/events/${prev.id}`}><small>← Previous</small>{prev.title}</Link> : <span />}
        {next ? <Link href={`/events/${next.id}`}><small>Next →</small>{next.title}</Link> : <span />}
      </div>
    </main>
  );
}
