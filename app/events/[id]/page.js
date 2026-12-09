import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { kindOf, fmtDate, fetchPages } from '@/lib/events';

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
  return (
    <main className="wrap" style={{ maxWidth: 760 }}>
      <p><Link href="/events">← All events</Link>{isAdmin && <> · <Link href={`/admin/events/${e.id}`}>✏️ Edit this event</Link></>}</p>
      {e.image_url && <img src={e.image_url} alt={e.title} style={{ width: '100%', maxHeight: 340, objectFit: 'cover', borderRadius: 12, marginBottom: '1rem' }} />}
      {p?.kind && <span className="muted" style={{ textTransform: 'uppercase', letterSpacing: '.05em', fontSize: '.8rem' }}>{k.icon} {k.label}</span>}
      <h1 style={{ margin: '.2rem 0 .4rem' }}>{e.title}</h1>
      <p className="muted" style={{ margin: 0 }}>{p?.date_label || fmtDate(e.starts_at)}</p>
      <p className="muted" style={{ margin: '.2rem 0 1rem' }}>{e.sports?.name || 'All sports'}{e.venue ? ` · ${e.venue}` : ''}</p>
      {e.description && <p style={{ fontSize: '1.08rem' }}>{e.description}</p>}
      {facts.length > 0 && (
        <div className="panel" style={{ margin: '1rem 0' }}>
          <h3 style={{ marginTop: 0 }}>Key facts</h3>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}><tbody>
            {facts.map((f, n) => <tr key={n}><td className="muted" style={{ padding: '.3rem .6rem .3rem 0', verticalAlign: 'top', whiteSpace: 'nowrap' }}>{f.label}</td><td style={{ padding: '.3rem 0' }}><b>{f.value}</b></td></tr>)}
          </tbody></table>
        </div>
      )}
      {paras.map((t, n) => <p key={n} style={{ whiteSpace: 'pre-line' }}>{t}</p>)}
      {p?.archive_no && <p><Link className="btn" href={`/archive/${p.archive_no}`}>📖 Open the full scorecard (Match #{p.archive_no})</Link></p>}
      {p?.note && <p className="muted" style={{ fontSize: '.85rem', borderLeft: '3px solid #8884', paddingLeft: '.7rem' }}>{p.note}</p>}
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', marginTop: '2rem', flexWrap: 'wrap' }}>
        {prev ? <Link href={`/events/${prev.id}`}>← {prev.title}</Link> : <span />}
        {next ? <Link href={`/events/${next.id}`}>{next.title} →</Link> : <span />}
      </div>
    </main>
  );
}
