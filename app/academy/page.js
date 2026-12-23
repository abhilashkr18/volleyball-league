import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';
import AcademyStyles from '@/components/AcademyStyles';
import { SPORT_ICON, kidName, kidSheet, fmtTime, runBests, todayIST } from '@/lib/academy';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'GZ Academy | Ground Zero Muri', description: 'Kids coaching at Ground Zero Muri: batches, skills learned, running times and progress.' };

const fmt = (d) => { try { return new Date(d + 'T00:00:00Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' }); } catch { return d; } };
const dayMinus = (iso, n) => new Date(new Date(iso + 'T00:00:00Z').getTime() - n * 86400e3).toISOString().slice(0, 10);

export default async function Academy() {
  const sb = supabaseServer();
  const [b, k, s, a, sk, t, r, p] = await Promise.all([
    sb.from('gz_ac_batches').select('*').eq('active', true).order('created_at'),
    sb.from('gz_ac_kids').select('*').eq('active', true),
    sb.from('gz_ac_sessions').select('*').order('session_date', { ascending: false }).limit(400),
    sb.from('gz_ac_att').select('*'),
    sb.from('gz_ac_skills').select('*'),
    sb.from('gz_ac_taught').select('*'),
    sb.from('gz_ac_runs').select('*'),
    sb.from('gz_ac_perf').select('*'),
  ]);
  const batches = b.data || [], kids = k.data || [], sess = s.data || [], att = a.data || [], skills = sk.data || [], taught = t.data || [], runs = r.data || [], perf = p.data || [];
  const today = todayIST(), weekAgo = dayMinus(today, 7);
  const batchOf = new Map(batches.map((x) => [x.id, x]));
  const live = kids.filter((x) => batchOf.has(x.batch_id));

  // leaderboard
  const board = live.map((kid) => {
    const sheet = kidSheet(kid, { sessions: sess.filter((x) => x.batch_id === kid.batch_id), att, skills, taught, runs, perf });
    return { kid, sheet };
  }).filter((x) => x.sheet.held > 0).sort((x, y) => y.sheet.score - x.sheet.score).slice(0, 10);

  // what was taught in the last 7 days
  const recent = sess.filter((x) => x.session_date >= weekAgo && batchOf.has(x.batch_id));
  const weekSkills = [];
  recent.forEach((x) => taught.filter((tg) => tg.session_id === x.id).forEach((tg) => { if (!weekSkills.includes(tg.skill)) weekSkills.push(tg.skill); }));
  const lastClass = recent[0];

  // fastest per distance (one best time per kid)
  const kidById = new Map(live.map((x) => [x.id, x]));
  const byLabel = {};
  live.forEach((kid) => {
    runBests(runs.filter((x) => x.kid_id === kid.id)).forEach((rb) => { (byLabel[rb.label] = byLabel[rb.label] || []).push({ kid, best: rb.best }); });
  });
  const labels = Object.keys(byLabel).sort((x, y) => (parseFloat(x) || 0) - (parseFloat(y) || 0));

  const sessCount = sess.filter((x) => batchOf.has(x.batch_id)).length;
  return (
    <main className="wrap ac">
      <AcademyStyles />
      <section className="ac-hero">
        <div style={{ fontSize: '2.2rem' }}>🎓</div>
        <h1>GZ Academy</h1>
        <p className="muted" style={{ margin: '.5rem 0 0' }}>Kids coaching at Ground Zero Muri. Every class, every new skill, every run is counted.</p>
        <div className="ac-stats">
          <div className="ac-stat"><b>{live.length}</b><small>Kids</small></div>
          <div className="ac-stat"><b>{batches.length}</b><small>Batches</small></div>
          <div className="ac-stat"><b>{sessCount}</b><small>Classes</small></div>
          <div className="ac-stat"><b>{runs.length}</b><small>Runs timed</small></div>
        </div>
      </section>

      {weekSkills.length > 0 && (
        <section className="ac-box y">
          <h2>📚 Learned this week</h2>
          {weekSkills.map((x) => <span key={x} className="ac-chip y">{x}</span>)}
          {lastClass ? <p className="muted" style={{ margin: '.7rem 0 0', fontSize: '.85rem' }}>Last class: {fmt(lastClass.session_date)}{lastClass.topic ? ` · ${lastClass.topic}` : ''}</p> : null}
        </section>
      )}

      <section className="ac-box g">
        <h2>🏫 Batches</h2>
        {batches.length === 0 ? <p className="muted" style={{ margin: 0 }}>The first batch will start soon.</p> : null}
        {batches.map((x) => {
          const n = live.filter((y) => y.batch_id === x.id).length;
          return (
            <div key={x.id} className="ac-batch">
              <b>{SPORT_ICON[x.sport] || '🏅'} {x.name}</b>
              <div className="muted" style={{ fontSize: '.88rem', marginTop: '.2rem' }}>{x.sport} · ages {x.age_min} to {x.age_max}{x.days ? ` · ${x.days}` : ''}{x.time_text ? ` · ${x.time_text}` : ''}</div>
              <div className="muted" style={{ fontSize: '.88rem' }}>{x.coach ? `Coach ${x.coach} · ` : ''}{n} kid{n === 1 ? '' : 's'}</div>
              {x.about ? <p style={{ margin: '.4rem 0 0', fontSize: '.92rem' }}>{x.about}</p> : null}
              <div style={{ marginTop: '.4rem' }}>
                {live.filter((y) => y.batch_id === x.id).map((y) => <Link key={y.id} href={`/academy/kid/${y.id}`} className="ac-chip b" style={{ textDecoration: 'none' }}>{kidName(y)}</Link>)}
              </div>
            </div>
          );
        })}
      </section>

      {board.length > 0 && (
        <section className="ac-box b">
          <h2>🏆 Academy Board</h2>
          {board.map(({ kid, sheet }, i) => (
            <Link key={kid.id} href={`/academy/kid/${kid.id}`} className="ac-row">
              <span className="ac-rk">{i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}</span>
              <span className="nm">{kidName(kid)} <small className="muted">{batchOf.get(kid.batch_id)?.name}</small></span>
              <span className="muted" style={{ fontSize: '.8rem' }}>{sheet.pct}% · {sheet.learned.length} skills</span>
              <span className="sc">{sheet.score}</span>
            </Link>
          ))}
          <p className="muted" style={{ margin: '.6rem 0 0', fontSize: '.8rem' }}>Points come from attendance, new skills learned, skill levels, how they play and badges.</p>
        </section>
      )}

      {labels.length > 0 && (
        <section className="ac-box p">
          <h2>🏃 Fastest runners</h2>
          {labels.map((l) => {
            const top = byLabel[l].sort((x, y) => x.best - y.best).slice(0, 3);
            return (
              <div key={l} style={{ marginBottom: '.7rem' }}>
                <b>{l}</b>
                {top.map((x, i) => (
                  <Link key={x.kid.id} href={`/academy/kid/${x.kid.id}`} className="ac-row">
                    <span className="ac-rk">{i === 0 ? '🥇' : i === 1 ? '🥈' : '🥉'}</span><span className="nm">{kidName(x.kid)}</span><span className="sc">{fmtTime(x.best)}</span>
                  </Link>
                ))}
              </div>
            );
          })}
        </section>
      )}
    </main>
  );
}
