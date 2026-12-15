import Link from 'next/link';
import Avatar from '@/components/Avatar';
import VolleyballSportBlock from '@/components/VolleyballSportBlock';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

const ICON = { volleyball: '🏐', cricket: '🏏', football: '⚽', badminton: '🏸', kabaddi: '🤼' };
const fmt = (d) => new Date(d).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' });
const CSS = `
@property --sdg{syntax:'<angle>';inherits:false;initial-value:0deg}
.sd{--c:#ff6a00;--c2:#ff2e63;--c3:#c77dff;--cg:rgba(255,106,0,.16);--cg2:rgba(255,46,99,.12);--cg3:rgba(199,125,255,.12);position:relative;isolation:isolate}
.sd.s-volleyball{--c:#22d3ee;--c2:#ff2e63;--c3:#2bff88;--cg:rgba(34,211,238,.16);--cg2:rgba(255,46,99,.12);--cg3:rgba(43,255,136,.1)}
.sd.s-football{--c:#2bff88;--c2:#22d3ee;--c3:#c77dff;--cg:rgba(43,255,136,.15);--cg2:rgba(34,211,238,.12);--cg3:rgba(199,125,255,.12)}
.sd.s-badminton{--c:#5b8cff;--c2:#ff2e63;--c3:#22d3ee;--cg:rgba(91,140,255,.18);--cg2:rgba(255,46,99,.12);--cg3:rgba(34,211,238,.1)}
.sd.s-kabaddi{--c:#ff4d4d;--c2:#ff6a00;--c3:#c77dff;--cg:rgba(255,77,77,.17);--cg2:rgba(255,106,0,.12);--cg3:rgba(199,125,255,.12)}
.sd::before{content:"";position:absolute;inset:0 -1rem;z-index:-1;pointer-events:none;background:radial-gradient(60% 18% at 0 0,var(--cg),transparent),radial-gradient(50% 18% at 100% 28%,var(--cg2),transparent),radial-gradient(60% 22% at 40% 100%,var(--cg3),transparent)}
.sd .muted{color:#c7c7d4;font-weight:600}
.sd-back{margin:.8rem 0 1rem}
.sd-back a{display:inline-flex;align-items:center;gap:.5rem;padding:.55rem 1.3rem;border:2px solid #22d3ee;border-radius:12px;font-weight:800;letter-spacing:.09em;text-transform:uppercase;font-size:.85rem;color:#22d3ee;text-decoration:none;background:#06141a;box-shadow:0 0 14px rgba(34,211,238,.45),inset 0 0 10px rgba(34,211,238,.12);transition:transform .15s}
.sd-back a:hover{transform:translateX(-4px);background:#22d3ee;color:#001318}

.sp-hero{position:relative;isolation:isolate;padding:1.8rem 1.4rem;border:1px solid #ffffff1f;border-radius:26px;margin-bottom:1.6rem;display:flex;gap:1.4rem;align-items:center;background:linear-gradient(115deg,transparent 60%,var(--cg) 60% 65%,transparent 65% 68%,var(--cg2) 68% 70%,transparent 70%),radial-gradient(circle at 15% 0,#26262e,#08080b 72%);box-shadow:0 0 34px var(--cg)}
.sp-hero::before{content:"";position:absolute;inset:-3px;border-radius:29px;padding:3px;z-index:-1;background:conic-gradient(from var(--sdg),var(--c),var(--c2),var(--c3),#ff6a00,var(--c));-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude;animation:sdSpin 4s linear infinite;pointer-events:none}
.sp-hero .ic{font-size:5.6rem;line-height:1;filter:drop-shadow(0 0 18px var(--c));animation:sdFloat 3.4s ease-in-out infinite}
.sp-hero h1{font-size:clamp(3rem,10vw,5.6rem)!important;letter-spacing:.05em;line-height:1;background:linear-gradient(90deg,var(--c),var(--c2),var(--c3),var(--c));background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;animation:sdFlow 6s linear infinite}
.sp-hero p{margin-top:.5rem!important;font-weight:800;letter-spacing:.12em;text-transform:uppercase;font-size:.95rem;color:#fff!important;text-shadow:0 0 12px var(--c)}

.sp-sec{--sc:#ff6a00;--sc2:#ff2e63;position:relative;isolation:isolate;margin-bottom:1.6rem;padding:1.3rem 1.2rem 1.4rem;border:1px solid #ffffff1c;border-radius:22px;background:linear-gradient(160deg,#16161e,#09090d);box-shadow:0 12px 34px rgba(0,0,0,.55)}
.sp-sec:nth-of-type(6n+3){--sc:#22d3ee;--sc2:#5b8cff}.sp-sec:nth-of-type(6n+4){--sc:#ff2e63;--sc2:#c77dff}.sp-sec:nth-of-type(6n+5){--sc:#2bff88;--sc2:#22d3ee}.sp-sec:nth-of-type(6n+6){--sc:#c77dff;--sc2:#ff2e63}.sp-sec:nth-of-type(6n+7){--sc:#ff6a00;--sc2:#2bff88}
.sp-sec::before{content:"";position:absolute;inset:-2px;border-radius:24px;padding:2px;z-index:-1;background:conic-gradient(from var(--sdg),var(--sc),var(--sc2),transparent 32%,transparent 66%,var(--sc2),var(--sc));-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude;animation:sdSpin 7s linear infinite;pointer-events:none}
.sp-sec .hd{display:flex;justify-content:space-between;align-items:center;gap:.7rem;flex-wrap:wrap;margin-bottom:.4rem}
.sp-sec h3{display:flex;align-items:center;gap:.7rem;margin:0 0 .5rem;font-size:clamp(1.8rem,5vw,2.5rem);font-style:normal;letter-spacing:.06em;color:#fff;text-shadow:0 0 18px var(--sc)}
.sp-sec h3::before{content:"";width:8px;height:1.05em;border-radius:5px;background:linear-gradient(var(--sc),var(--sc2));box-shadow:0 0 14px var(--sc);flex:none}
.sp-sec .hd .btn{font-weight:800;text-transform:uppercase;letter-spacing:.07em;font-size:.8rem;color:#0a0a0f;background:linear-gradient(180deg,var(--sc2),var(--sc));border:0;border-bottom:4px solid rgba(0,0,0,.45);border-radius:12px;padding:.65rem 1.2rem;box-shadow:0 0 16px var(--sc)}
.sp-sec .hd .btn:hover{filter:brightness(1.15);transform:translateY(-2px)}
.sp-sub{display:flex;align-items:center;gap:.6rem;margin:1.1rem 0 .4rem;font:400 1.15rem var(--font-head),Impact,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:var(--sc,#22d3ee);text-shadow:0 0 12px var(--sc,#22d3ee)}
.sp-sub::before{content:"";width:22px;height:4px;border-radius:3px;background:linear-gradient(90deg,var(--sc,#22d3ee),var(--sc2,#ff2e63));box-shadow:0 0 10px var(--sc,#22d3ee)}
.sp-row{display:flex;justify-content:space-between;gap:.8rem;align-items:center;margin:.5rem 0;padding:.85rem 1rem;border:1px solid #ffffff14;border-left:5px solid var(--sc);border-radius:14px;background:linear-gradient(90deg,rgba(255,255,255,.06),rgba(255,255,255,.01));color:inherit;text-decoration:none;transition:transform .15s,box-shadow .15s}
.sp-row b{font-weight:700;font-size:1.05rem;letter-spacing:.02em;color:#fff}
a.sp-row:hover,.sp-row:hover{transform:translateX(5px);box-shadow:-6px 0 20px -4px var(--sc);background:linear-gradient(90deg,rgba(255,255,255,.1),rgba(255,255,255,.02))}
.sp-yrs{display:grid;grid-template-columns:repeat(auto-fill,minmax(108px,1fr));gap:.7rem}
.sp-yr{--yc:#ff6a00;text-align:center;padding:.8rem .3rem;border-radius:14px;border:2px solid var(--yc);background:#0b0b10;color:#d9d9e4;font-weight:700;font-size:.85rem;text-decoration:none;box-shadow:0 0 10px rgba(0,0,0,.5),0 0 12px -2px var(--yc);transition:transform .15s,box-shadow .15s}
.sp-yr:nth-child(7n+2){--yc:#22d3ee}.sp-yr:nth-child(7n+3){--yc:#ff2e63}.sp-yr:nth-child(7n+4){--yc:#2bff88}.sp-yr:nth-child(7n+5){--yc:#c77dff}.sp-yr:nth-child(7n+6){--yc:#5b8cff}.sp-yr:nth-child(7n+7){--yc:#ff9a3d}
.sp-yr b{display:block;font:400 1.9rem var(--font-head),Impact,sans-serif;letter-spacing:.04em;color:var(--yc);text-shadow:0 0 14px var(--yc)}
.sp-yr:hover{transform:translateY(-4px) scale(1.05);box-shadow:0 0 26px var(--yc)}

.sp-sec .grid img{border-radius:14px!important;border:2px solid #ffffff22;transition:transform .2s,box-shadow .2s,border-color .2s}
.sp-sec .grid img:hover{transform:scale(1.05);border-color:var(--sc);box-shadow:0 0 22px var(--sc)}
.sp-sec .plist li{--pc:#ff6a00;border:1px solid #ffffff14;border-left:5px solid var(--pc);border-radius:14px;padding:.7rem .8rem;background:linear-gradient(90deg,#16161e,#0b0b10);transition:transform .15s,box-shadow .15s}
.sp-sec .plist li:nth-child(6n+2){--pc:#22d3ee}.sp-sec .plist li:nth-child(6n+3){--pc:#ff2e63}.sp-sec .plist li:nth-child(6n+4){--pc:#2bff88}.sp-sec .plist li:nth-child(6n+5){--pc:#c77dff}.sp-sec .plist li:nth-child(6n+6){--pc:#5b8cff}
.sp-sec .plist li:hover{transform:translateY(-3px);box-shadow:0 0 22px -4px var(--pc)}
.sp-sec .plist .av{border:3px solid var(--pc);box-shadow:0 0 12px var(--pc)}
.sp-sec .plist b{font-weight:700;font-size:1.05rem;color:#fff}
.sp-sec .plist .code{font-size:1rem;letter-spacing:.06em;color:var(--pc);border:1px dashed var(--pc);border-radius:8px;padding:.15rem .6rem;background:transparent}
.sp-sec>p[style]{margin:.5rem 0!important;padding:.7rem 1rem;border-left:5px solid #ff2e63;border-radius:12px;background:linear-gradient(90deg,rgba(255,46,99,.14),rgba(255,255,255,.02));font-weight:700;color:#fff}

@keyframes sdSpin{to{--sdg:360deg}}
@keyframes sdFlow{to{background-position:300% 0}}
@keyframes sdFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
@media (max-width:640px){.sp-hero{padding:1.3rem 1rem;gap:.9rem}.sp-hero .ic{font-size:3.6rem}.sp-yrs{grid-template-columns:repeat(3,1fr)}.sp-row{flex-direction:column;align-items:flex-start;gap:.2rem}}
@media (prefers-reduced-motion:reduce){.sp-hero::before,.sp-sec::before,.sp-hero h1,.sp-hero .ic{animation:none}}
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
    <main className={`wrap sd s-${sport.slug}`}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <p className="sd-back"><Link href="/sports">← All sports</Link></p>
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
          {(photos || []).map((p) => <Avatar key={p.id} src={p.image_url} alt={p.caption || ''} loading="lazy" style={{ width: '100%', height: 120, objectFit: 'cover', borderRadius: 8 }} />)}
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
                {r.players.photo_url ? <Avatar className="av" src={r.players.photo_url} alt="" /> : <span className="av">{r.players.full_name[0]}</span>}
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
