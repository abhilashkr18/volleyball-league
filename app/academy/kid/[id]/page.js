import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import AcademyStyles from '@/components/AcademyStyles';
import { SPORT_ICON, LEVEL_NAME, RATING_NAME, groupDefs, kidName, kidSheet, fmtTime } from '@/lib/academy';

export const dynamic = 'force-dynamic';

const fmt = (d) => { try { return new Date(d + 'T00:00:00Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' }); } catch { return d; } };

export async function generateMetadata({ params }) {
  return { title: 'GZ Academy | Ground Zero Muri' };
}

export default async function KidProfile({ params }) {
  const kidId = Number(params.id);
  if (!Number.isInteger(kidId) || kidId <= 0) notFound();
  const sb = supabaseServer();
  const { data: kid } = await sb.from('gz_ac_kids').select('*').eq('id', kidId).maybeSingle();
  if (!kid) notFound();
  const [bt, ss, at, sk, tg, rn, pf, df] = await Promise.all([
    sb.from('gz_ac_batches').select('*').eq('id', kid.batch_id).maybeSingle(),
    sb.from('gz_ac_sessions').select('*').eq('batch_id', kid.batch_id),
    sb.from('gz_ac_att').select('*').eq('kid_id', kidId),
    sb.from('gz_ac_skills').select('*').eq('kid_id', kidId),
    sb.from('gz_ac_taught').select('*'),
    sb.from('gz_ac_runs').select('*').eq('kid_id', kidId),
    sb.from('gz_ac_perf').select('*').eq('kid_id', kidId),
    sb.from('gz_ac_skilldefs').select('*'),
  ]);
  const batch = bt.data;
  const sessions = ss.data || [];
  const ids = new Set(sessions.map((x) => x.id));
  const sheet = kidSheet(kid, { sessions, att: at.data, skills: sk.data, taught: (tg.data || []).filter((x) => ids.has(x.session_id)), runs: rn.data, perf: pf.data });
  const defs = df.data || [];
  const iconOf = Object.fromEntries(defs.map((d) => [d.name, d.icon]));
  const sportOf = Object.fromEntries(defs.map((d) => [d.name, d.sport]));
  const levels = groupDefs(Object.entries(sheet.skills).filter(([, v]) => v > 0).map(([name]) => ({ name, sport: sportOf[name] || 'Other' })));
  const perfRows = [...(pf.data || [])].sort((x, y) => (x.perf_date < y.perf_date ? 1 : -1)).slice(0, 6);

  return (
    <main className="wrap ac">
      <AcademyStyles />
      <p><Link href="/academy" className="ac-btn">← GZ Academy</Link></p>
      <section className="ac-hero">
        <div style={{ width: 84, height: 84, borderRadius: '50%', margin: '0 auto .4rem', display: 'grid', placeItems: 'center', fontSize: '2.4rem', fontWeight: 900, border: '3px solid #86EFAC', background: 'rgba(74,222,128,.15)' }}>{String(kid.first_name || '?')[0]}</div>
        <h1 style={{ fontSize: 'clamp(1.7rem,8vw,2.6rem)' }}>{kidName(kid)}</h1>
        <p className="muted" style={{ margin: '.3rem 0 0' }}>{batch ? `${batch.name} · ${batch.sport}` : 'GZ Academy'}{kid.age ? ` · ${kid.age} years` : ''}</p>
        {kid.player_code ? (
          <p style={{ margin: '.6rem 0 0' }}>
            <Link href={`/players/${kid.player_code}`} className="ac-btn">👤 Player profile</Link>
            <Link href={`/players/${kid.player_code}/rpg`} className="ac-btn">⚔️ RPG level</Link>
          </p>
        ) : null}
        <div className="ac-stats">
          <div className="ac-stat"><b>{sheet.present}</b><small>Classes</small></div>
          <div className="ac-stat"><b>{sheet.pct}%</b><small>Present</small></div>
          <div className="ac-stat"><b>{sheet.learned.length}</b><small>Skills learned</small></div>
          <div className="ac-stat"><b>{sheet.score}</b><small>Points</small></div>
        </div>
      </section>

      {sheet.badges.length > 0 && (
        <section className="ac-box y">
          <h2>🎖 Badges ({sheet.badges.length})</h2>
          <div className="ac-badges">{sheet.badges.map((x) => <div key={x.id} className="ac-b"><span>{x.icon}</span><b>{x.name}</b><small>{x.text}</small></div>)}</div>
        </section>
      )}

      <section className="ac-box g">
        <h2>📚 What I learned ({sheet.learned.length})</h2>
        {sheet.learned.length === 0 ? <p className="muted" style={{ margin: 0 }}>Skills will show here after the first class.</p> : null}
        {sheet.learned.slice(0, 40).map((x) => <span key={x.skill} className="ac-chip" title={fmt(x.date)}>{iconOf[x.skill] || '⭐'} {x.skill} <small className="muted">{fmt(x.date)}</small></span>)}
      </section>

      {levels.length > 0 && (
        <section className="ac-box b">
          <h2>📊 Skill levels</h2>
          {levels.map(([sport, list]) => (
            <div key={sport} style={{ marginBottom: '.6rem' }}>
              <b>{SPORT_ICON[sport] || '🏅'} {sport}</b>
              {list.map((d) => (
                <div key={d.name} className="ac-bar" title={LEVEL_NAME[sheet.skills[d.name]]}>
                  <span className="l">{iconOf[d.name] || ''} {d.name}</span>
                  <span className="t">{[1, 2, 3, 4, 5].map((i) => <i key={i} className={i <= sheet.skills[d.name] ? 'on' : ''} />)}</span>
                  <small className="muted" style={{ width: '4.2rem', textAlign: 'right' }}>{LEVEL_NAME[sheet.skills[d.name]]}</small>
                </div>
              ))}
            </div>
          ))}
        </section>
      )}

      {sheet.bests.length > 0 && (
        <section className="ac-box p">
          <h2>🏃 Running times</h2>
          <table className="ac-tbl">
            <thead><tr><th>Distance</th><th>Best</th><th>Latest</th><th>Runs</th><th>Change</th></tr></thead>
            <tbody>
              {sheet.bests.map((x) => (
                <tr key={x.label}><td><b>{x.label}</b></td><td>{fmtTime(x.best)}</td><td>{fmtTime(x.last)}</td><td>{x.count}</td><td className={x.better > 0 ? 'ac-up' : ''}>{x.count > 1 ? (x.better > 0 ? `⚡ ${x.better}% faster` : x.better < 0 ? `${Math.abs(x.better)}% slower` : 'same') : '-'}</td></tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {sheet.perfCount > 0 && (
        <section className="ac-box y">
          <h2>🎮 How I play</h2>
          {Object.entries(sheet.perfBySport).map(([sport, o]) => (
            <div key={sport} className="ac-row"><span className="ac-rk">{SPORT_ICON[sport] || '🏅'}</span><span className="nm">{sport}</span><span className="muted" style={{ fontSize: '.85rem' }}>{o.n} game{o.n === 1 ? '' : 's'}{o.pts ? ` · ${o.pts} goals/points` : ''}</span><span className="sc">{o.avg} / 5</span></div>
          ))}
          <p className="muted" style={{ margin: '.7rem 0 .2rem', fontSize: '.8rem', textTransform: 'uppercase', letterSpacing: '.04em' }}>Recent games</p>
          {perfRows.map((x) => (
            <div key={x.id || `${x.perf_date}${x.sport}`} className="ac-row"><span className="nm" style={{ fontSize: '.92rem' }}>{fmt(x.perf_date)} · {x.sport}{x.note ? ` · ${x.note}` : ''}</span><span className="muted" style={{ fontSize: '.85rem' }}>{RATING_NAME[x.rating]}{x.points ? ` · ${x.points}` : ''}</span></div>
          ))}
        </section>
      )}
    </main>
  );
}
