import Link from 'next/link';
import VolleyballSportBlock from '@/components/VolleyballSportBlock';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

const ICON = { volleyball: '🏐', cricket: '🏏', football: '⚽', badminton: '🏸', kabaddi: '🤼' };
const fmt = (d) => new Date(d).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' });
const CSS = `
.sp-hero{padding:1.6rem 1.2rem;border:1px solid rgba(245,184,32,.4);border-radius:22px;margin-bottom:1.2rem;display:flex;gap:1rem;align-items:center;background:linear-gradient(115deg,transparent 62%,rgba(245,184,32,.22) 62% 66%,transparent 66%),radial-gradient(circle at 20% 0,#2A2A30,#08080A 70%)}
.sp-hero .ic{font-size:4.5rem}
.sp-sec{margin-bottom:1.2rem;padding:1rem;border:1px solid rgba(245,184,32,.3);border-radius:18px;background:linear-gradient(160deg,#15151A,#0A0A0C)}
.sp-sec .hd{display:flex;justify-content:space-between;align-items:center;gap:.5rem}
.sp-sec h3{color:#F5B820;font-style:italic;margin:0 0 .6rem}
.sp-row{display:flex;justify-content:space-between;gap:.6rem;padding:.6rem 0;border-bottom:1px solid rgba(255,255,255,.08);color:inherit;text-decoration:none}
.sp-yrs{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:.5rem}
.sp-yr{text-align:center;padding:.7rem .3rem;border-radius:12px;border:1px solid rgba(255,255,255,.12);background:#0D0D10;color:inherit;text-decoration:none}
.sp-yr b{display:block;font-size:1.4rem;color:#F5B820}
.sp-yr:hover{border-color:#F5B820}
.sp-sub{color:#A9A9B2;font-size:.8rem;text-transform:uppercase;letter-spacing:.1em;margin:.8rem 0 .2rem}
`;

export default async function SportPage({ params }) {
  const sb = supabaseServer();
  const { data: sport } = await sb.from('sports').select('id,slug,name').eq('slug', params.slug).eq('is_active', true).maybeSingle();
  if (!sport) notFound();
  const cricket = sport.slug === 'cricket';
  const now = new Date().toISOString();
  const evSel = 'id,title,starts_at,venue';
  const evFilter = `sport_id.eq.${sport.id},sport_id.is.null`;

  const [{ data: rows }, { data: photos }, { data: upcoming }, { data: past }, { data: comps }, { data: years }, { data: recent }] = await Promise.all([
    sb.from('player_sports').select('position,preferred_jersey,players(player_code,full_name,photo_url,status)').eq('sport_id', sport.id),
    sb.from('photos').select('id,image_url,caption').eq('sport_id', sport.id).order('created_at', { ascending: false }).limit(8),
    sb.from('events').select(evSel).or(evFilter).gte('starts_at', now).order('starts_at').limit(5),
    sb.from('events').select(evSel).or(evFilter).lt('starts_at', now).order('starts_at', { ascending: false }).limit(3),
    sb.from('competitions').select('id,name,status,start_date,venue').eq('sport_id', sport.id).order('start_date', { ascending: false }).limit(10),
    cricket ? sb.from('archive_years').select('year,matches').order('year', { ascending: false }) : { data: [] },
    cricket ? sb.from('archive_matches').select('no,match_date,score,winner,result').order('year', { ascending: false }).order('no', { ascending: false }).limit(5) : { data: [] },
  ]);
  const players = (rows || []).filter((r) => r.players && r.players.status === 'active');
  const archiveTotal = (years || []).reduce((n, y) => n + y.matches, 0);
  const byPos = {};
  players.forEach((r) => { const k = r.position || 'Position not set'; byPos[k] = (byPos[k] || 0) + 1; });

  return (
    <main className="wrap">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <p><Link href="/sports">← All sports</Link></p>
      <section className="sp-hero">
        <div className="ic">{ICON[sport.slug] || '🏆'}</div>
        <div>
          <h1 style={{ margin: 0 }}>{sport.name}</h1>
          <p className="muted" style={{ margin: 0 }}>{players.length} players{cricket && archiveTotal ? ` · ${archiveTotal.toLocaleString('en-IN')} archive matches` : ''}</p>
        </div>
      </section>

      <section className="sp-sec">
        <div className="hd"><h3>Events</h3><Link className="btn" href={`/events?sport=${sport.slug}`}>View all</Link></div>
        <div className="sp-sub">Upcoming</div>
        {(upcoming || []).length === 0 && <p className="muted">No upcoming events.</p>}
        {(upcoming || []).map((e) => <div key={e.id} className="sp-row"><b>{e.title}</b><span className="muted">{fmt(e.starts_at)}{e.venue ? ` · ${e.venue}` : ''}</span></div>)}
        {(past || []).length > 0 && <div className="sp-sub">Past</div>}
        {(past || []).map((e) => <div key={e.id} className="sp-row"><b>{e.title}</b><span className="muted">{fmt(e.starts_at)}</span></div>)}
      </section>

      <section className="sp-sec">
        <div className="hd"><h3>Matches &amp; Tournaments</h3>{cricket && <Link className="btn" href="/archive">Full archive</Link>}{sport.slug === 'volleyball' && <Link className="btn" href="/volleyball-archive">Match archive</Link>}</div>
        {(comps || []).length > 0 && <div className="sp-sub">Tournaments</div>}
        {(comps || []).map((c) => (
          <Link key={c.id} href={`/competitions/${c.id}`} className="sp-row"><b>{c.name}</b><span className="muted">{c.status}{c.venue ? ` · ${c.venue}` : ''}</span></Link>
        ))}
        {cricket && (
          <>
            <div className="sp-sub">Latest matches</div>
            {(recent || []).map((m) => (
              <Link key={m.no} href={`/archive/${m.no}`} className="sp-row">
                <span><b>{m.score.map((i) => `${i.team.replace(' XI', '')} ${i.runs}/${i.wkts}`).join(' vs ')}</b><br /><span className="muted">{m.winner ? `${m.winner} ${m.result.toLowerCase()}` : m.result}</span></span>
                <span className="muted">{m.match_date}</span>
              </Link>
            ))}
            <div className="sp-sub">Browse by year</div>
            <div className="sp-yrs">
              {(years || []).map((y) => <Link key={y.year} href={`/archive/year/${y.year}`} className="sp-yr"><b>{y.year}</b>{y.matches} matches</Link>)}
            </div>
          </>
        )}
        {sport.slug === 'volleyball' && <VolleyballSportBlock />}
        {!cricket && sport.slug !== 'volleyball' && (comps || []).length === 0 && <p className="muted">Matches and tournaments will appear here once competitions start.</p>}
      </section>

      <section className="sp-sec">
        <div className="hd"><h3>Photos</h3><Link className="btn" href={`/gallery?sport=${sport.slug}`}>View all</Link></div>
        {(photos || []).length === 0 && <p className="muted">No {sport.name} photos yet.</p>}
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(150px,1fr))' }}>
          {(photos || []).map((p) => <img key={p.id} src={p.image_url} alt={p.caption || ''} loading="lazy" style={{ width: '100%', height: 120, objectFit: 'cover', borderRadius: 8 }} />)}
        </div>
      </section>

      <section className="sp-sec">
        <div className="hd"><h3>Players</h3></div>
        {Object.keys(byPos).length > 0 && <p className="muted">{Object.entries(byPos).map(([k, n]) => `${k}: ${n}`).join(' · ')}</p>}
        {players.length === 0 && <p className="muted">No players registered for {sport.name} yet.</p>}
        <ul className="plist">
          {players.map((r) => (
            <li key={r.players.player_code}>
              <Link href={`/players/${r.players.player_code}`}>
                {r.players.photo_url ? <img className="av" src={r.players.photo_url} alt="" /> : <span className="av">{r.players.full_name[0]}</span>}
                <span><b>{r.players.full_name}</b><br /><span className="muted">{r.position || 'Position not set'}{r.preferred_jersey ? ` · #${r.preferred_jersey}` : ''}</span></span>
                <span className="code" style={{ marginLeft: 'auto' }}>{r.players.player_code}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="sp-sec">
        <div className="hd"><h3>Videos</h3><Link className="btn" href={`/videos?sport=${sport.slug}`}>Watch all</Link></div>
        <VideoList sb={sb} sportId={sport.id} />
      </section>
    </main>
  );
}

async function VideoList({ sb, sportId }) {
  const { data } = await sb.from('videos').select('id,title').eq('sport_id', sportId).order('created_at', { ascending: false }).limit(5);
  if (!data?.length) return <p className="muted">No videos yet.</p>;
  return data.map((v) => <p key={v.id} style={{ margin: '.3rem 0' }}>▶ {v.title}</p>);
}
