import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';
import KplLogo from '@/components/KplLogo';
import { computeStats, f1, f2 } from '@/lib/kplStats';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'KPL - Kasigoda Premier League | Ground Zero Muri' };

const SEASONS = [1, 2, 3, 4, 5];
const dfmt = (d) => (d ? new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '');

function PName({ r, className }) {
  const inner = (<>{r.n}{r.imp ? <i className="kp-imp">IMPACT</i> : null}</>);
  return r.c ? <Link className={className || 'kp-pl'} href={`/players/${r.c}`}>{inner}</Link> : <span className={className || 'kp-pl'}>{inner}</span>;
}
function Who({ p }) {
  return p.c ? <Link className="kp-pl" href={`/players/${p.c}`}>{p.n}</Link> : <span className="kp-pl">{p.n}</span>;
}

function Board({ title, rows, val, sub, color }) {
  if (!rows.length) return null;
  return (
    <div className="kp-card" style={{ '--c': color }}>
      <div className="kp-ct">{title}</div>
      {rows.map((p, i) => (
        <div className="kp-row" key={p.key}>
          <span className="kp-rk">{i + 1}</span>
          <span className="kp-nm"><Who p={p} /><small>{p.team}</small></span>
          <span className="kp-v">{val(p)}{sub ? <small>{sub(p)}</small> : null}</span>
        </div>
      ))}
    </div>
  );
}

function Scorecard({ inn }) {
  return (
    <div className="kp-inn">
      <div className="kp-innh"><b>{inn.team}</b><span>{inn.runs}/{inn.wkts} <small>({inn.overs} ov) · RR {inn.rr}</small></span></div>
      <div className="kp-tw"><table className="kp-t">
        <thead><tr><th>Batter</th><th></th><th>R</th><th>B</th><th>4s</th><th>6s</th><th>SR</th></tr></thead>
        <tbody>
          {inn.bat.map((r, i) => (
            <tr key={i}><td><PName r={r} /></td><td className="kp-dis">{r.d}</td><td><b>{r.r}</b></td><td>{r.b}</td><td>{r.f}</td><td>{r.s}</td><td>{f1(r.sr)}</td></tr>
          ))}
          <tr className="kp-ex"><td>Extras</td><td colSpan={6}>{inn.extras} <small>({inn.extras_txt})</small></td></tr>
        </tbody>
      </table></div>
      {inn.fow ? <div className="kp-fow"><b>Fall of wickets</b> {inn.fow}</div> : null}
      <div className="kp-tw"><table className="kp-t">
        <thead><tr><th>Bowler</th><th>O</th><th>M</th><th>R</th><th>W</th><th>Eco</th><th>0s</th><th>4s</th><th>6s</th><th>Wd</th><th>NB</th></tr></thead>
        <tbody>
          {inn.bowl.map((r, i) => (
            <tr key={i}><td><PName r={r} /></td><td>{r.o}</td><td>{r.m}</td><td>{r.r}</td><td><b>{r.w}</b></td><td>{f1(r.e)}</td><td>{r.z}</td><td>{r.f}</td><td>{r.s}</td><td>{r.wd}</td><td>{r.nb}</td></tr>
          ))}
        </tbody>
      </table></div>
      {inn.prog?.length ? (
        <div className="kp-prog">
          <div className="kp-ct2">Over by over</div>
          <div className="kp-bars">
            {inn.prog.map((o, i) => (
              <div className="kp-bar" key={i} title={`Over ${o.o}: ${o.r} runs, ${o.t}`}>
                <em>{o.r}</em><i style={{ height: Math.max(6, Math.min(100, o.r * 3.2)) + 'px', opacity: o.w > (inn.prog[i - 1]?.w || 0) ? 1 : 0.8, background: o.w > (inn.prog[i - 1]?.w || 0) ? 'linear-gradient(#ef4444,#7f1d1d)' : undefined }} /><span>{o.o}</span>
              </div>
            ))}
          </div>
          <div className="muted" style={{ fontSize: '.75rem' }}>Red bar = wicket fell in that over</div>
        </div>
      ) : null}
    </div>
  );
}

export default async function KplPage({ searchParams }) {
  const season = SEASONS.includes(Number(searchParams?.s)) ? Number(searchParams.s) : 5;
  const sb = supabaseServer();
  const [{ data: sInfo }, { data: teams }, { data: squad }, { data: matches }, { data: all }, { data: isAdmin }] = await Promise.all([
    sb.from('kpl_seasons').select('*').eq('season', season).maybeSingle(),
    sb.from('kpl_teams').select('*').eq('season', season).order('pos'),
    sb.from('kpl_squad').select('*').eq('season', season).order('sort_order'),
    sb.from('kpl_matches').select('*').eq('season', season).order('no'),
    sb.from('kpl_seasons').select('season'),
    sb.rpc('is_admin'),
  ]);
  const have = new Set((all || []).map((x) => x.season));
  const T = Object.fromEntries((teams || []).map((t) => [t.name, t]));
  const teamOf = {};
  (squad || []).forEach((s) => { teamOf[s.player_name] = s.team; });
  const st = computeStats(matches || [], teamOf);
  const al = sInfo?.almanac || {};
  const champ = T[sInfo?.champion];
  const final = (matches || []).find((m) => m.stage === 'Final');
  const tn = (n) => (T[n]?.short || n);

  return (
    <main className="wrap">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="kp-hero">
        <div className="kp-script">Kasigoda Premier League</div>
        <h1>KPL</h1>
        <p className="muted" style={{ margin: 0 }}>The biggest league of Ground Zero Muri. Every season, every scorecard.</p>
      </div>

      <nav className="kp-tabs" aria-label="KPL seasons">
        {SEASONS.map((s) => (
          <Link key={s} href={`/kpl?s=${s}`} className={'kp-tab' + (s === season ? ' on' : '') + (have.has(s) ? '' : ' soon')}>KPL {s}</Link>
        ))}
      </nav>

      {isAdmin && <p style={{ textAlign: 'center' }}><Link className="btn btn-line" href={`/admin/kpl?s=${season}`}>Edit KPL {season}</Link></p>}

      {!sInfo ? (
        <section className="panel kp-soon"><h2>KPL {season}</h2><p className="muted">This season&apos;s record is being added. Check back soon.</p></section>
      ) : (
        <>
          {champ && (
            <section className="kp-champ" style={{ '--c': champ.color }}>
              <div className="kp-cl"><KplLogo name={champ.name} short={champ.short} color={champ.color} size={92} /></div>
              <div>
                <div className="kp-cs">🏆 KPL {season} Champions</div>
                <h2>{champ.name}</h2>
                <p>Captain &amp; owner <b>{champ.owner_name}</b>{sInfo.runner_up ? <> · Runners-up <b>{sInfo.runner_up}</b></> : null}</p>
                {final && <p className="kp-fin">Final · {dfmt(final.match_date)} · {final.result}</p>}
              </div>
            </section>
          )}

          <section className="kp-facts">
            <div><b>{(matches || []).length}</b><span>Matches</span></div>
            <div><b>{(teams || []).length}</b><span>Teams</span></div>
            <div><b>{st.totals.runs}</b><span>Runs</span></div>
            <div><b>{st.totals.sixes}</b><span>Sixes</span></div>
            <div><b>{st.totals.fours}</b><span>Fours</span></div>
            <div><b>{st.totals.wickets}</b><span>Wickets</span></div>
          </section>
          <p className="muted" style={{ textAlign: 'center', marginTop: 0 }}>{sInfo.format} · {sInfo.overs} overs · {sInfo.players_per_side} per side · {dfmt(sInfo.start_date)} – {dfmt(sInfo.end_date)} · Ground Zero Muri</p>

          <h2 className="kp-h">Points <em>Table</em></h2>
          <div className="kp-tw panel" style={{ padding: 0 }}><table className="kp-t kp-pt">
            <thead><tr><th>#</th><th>Team</th><th>M</th><th>W</th><th>L</th><th>Pts</th><th>NRR</th></tr></thead>
            <tbody>{(teams || []).map((t) => (
              <tr key={t.id}><td>{t.pos}</td>
                <td><span className="kp-tm"><KplLogo name={t.name} short={t.short} color={t.color} size={26} />{t.name}{t.result ? <i className="kp-badge">{t.result}</i> : null}</span></td>
                <td>{t.played}</td><td>{t.won}</td><td>{t.lost}</td><td><b>{t.points}</b></td><td>{t.nrr > 0 ? '+' : ''}{t.nrr}</td></tr>
            ))}</tbody></table></div>

          <h2 className="kp-h">Teams &amp; <em>Auction</em></h2>
          <div className="kp-teams">
            {(teams || []).map((t) => {
              const sq = (squad || []).filter((x) => x.team === t.name);
              const spent = sq.reduce((a, x) => a + (x.price_k || 0), 0);
              const maxP = Math.max(0, ...(squad || []).map((x) => x.price_k || 0));
              return (
                <div className="kp-team" key={t.id} style={{ '--c': t.color }}>
                  <div className="kp-th"><KplLogo name={t.name} short={t.short} color={t.color} size={52} /><div><b>{t.name}</b><small>Owner &amp; Captain · {t.owner_code ? <Link href={`/players/${t.owner_code}`}>{t.owner_name}</Link> : t.owner_name}</small></div></div>
                  {sq.map((x) => (
                    <div className="kp-sq" key={x.id}>
                      <span>{x.player_code ? <Link className="kp-pl" href={`/players/${x.player_code}`}>{x.player_name}</Link> : <span className="kp-pl">{x.player_name}</span>}{x.role ? <i className="kp-badge">{x.role}</i> : x.is_owner ? <i className="kp-badge">C</i> : null}{x.price_k && x.price_k === maxP ? <i className="kp-badge hot">TOP BUY</i> : null}</span>
                      <b>{x.price_k != null ? `₹${x.price_k}K` : '-'}</b>
                    </div>
                  ))}
                  {spent > 0 && <div className="kp-spent">Auction spend <b>₹{spent}K</b></div>}
                </div>
              );
            })}
          </div>

          <h2 className="kp-h">Match <em>Results</em></h2>
          {(matches || []).map((m) => {
            const a = m.innings?.[0], b = m.innings?.[1];
            return (
              <details className="kp-match" key={m.id}>
                <summary>
                  <div className="kp-mh"><span className={'kp-st' + (m.stage === 'Final' ? ' fin' : '')}>{m.stage}</span><span>Match {m.no} · {dfmt(m.match_date)} · {m.match_time}</span></div>
                  <div className="kp-mm">
                    {[a, b].map((x, i) => x && (
                      <div className={'kp-ms' + (x.team === m.winner ? ' w' : '')} key={i}>
                        <KplLogo name={x.team} short={T[x.team]?.short} color={T[x.team]?.color} size={30} />
                        <span>{tn(x.team)}</span><b>{x.runs}/{x.wkts}</b><small>({x.overs})</small>
                      </div>
                    ))}
                  </div>
                  <div className="kp-res">{m.result}{m.pom ? <> · ⭐ MoM <b>{m.pom}</b></> : null}</div>
                  <div className="kp-more">Tap for full scorecard ▾</div>
                </summary>
                <div className="kp-body">
                  <p className="muted">{m.toss}{m.scorer ? ` · Scorer: ${m.scorer}` : ''}{al.match_ids?.[m.no] ? ` · ID ${al.match_ids[m.no]}` : ''}</p>
                  {m.innings.map((inn, i) => <Scorecard key={i} inn={inn} />)}
                </div>
              </details>
            );
          })}

          <h2 className="kp-h">Season <em>Leaders</em></h2>
          <div className="kp-grid">
            <Board title="🏏 Most Runs" color="#22C55E" rows={st.runs} val={(p) => p.runs} sub={(p) => ` HS ${p.hs}${p.hsNo ? '*' : ''}`} />
            <Board title="🎯 Most Wickets" color="#EF4444" rows={st.wickets} val={(p) => p.wk} sub={(p) => ` ${p.overs} ov`} />
            <Board title="💥 Most Sixes" color="#F5B820" rows={st.sixes} val={(p) => p.s} />
            <Board title="4️⃣ Most Fours" color="#38BDF8" rows={st.fours} val={(p) => p.f} />
            <Board title="⚡ Best Strike Rate" color="#A855F7" rows={st.sr} val={(p) => f1(p.sr)} sub={(p) => ` ${p.runs}(${p.balls})`} />
            <Board title="🧊 Best Economy" color="#14B8A6" rows={st.econ} val={(p) => f2(p.econ)} sub={(p) => ` ${p.overs} ov`} />
            <Board title="🧤 Most Catches" color="#EC4899" rows={st.catches} val={(p) => p.ct} />
            <Board title="⚫ Most Dot Balls" color="#9CA3AF" rows={st.dots} val={(p) => p.dots} />
          </div>

          {al.mvp?.length > 0 && (
            <>
              <h2 className="kp-h">MVP <em>Leaderboard</em></h2>
              <div className="kp-tw panel" style={{ padding: 0 }}><table className="kp-t">
                <thead><tr><th>#</th><th>Player</th><th>Team</th><th>MVP</th><th>Bat</th><th>Bowl</th><th>Field</th></tr></thead>
                <tbody>{al.mvp.map((r, i) => { const p = st.players.find((x) => x.n === r[0]); return (
                  <tr key={i}><td>{i + 1}</td><td>{p ? <Who p={p} /> : r[0]}</td><td className="muted">{tn(r[1])}</td><td><b>{r[2]}</b></td><td>{r[3]}</td><td>{r[4]}</td><td>{r[5]}</td></tr>); })}</tbody></table></div>
            </>
          )}

          {(al.fastest100?.length > 0 || al.fastest50?.length > 0) && (
            <>
              <h2 className="kp-h">Fastest <em>Fifties &amp; Hundreds</em></h2>
              <div className="kp-grid">
                {al.fastest100?.length > 0 && <div className="kp-card" style={{ '--c': '#F5B820' }}><div className="kp-ct">💯 Fastest 100</div>{al.fastest100.map((r, i) => <div className="kp-row" key={i}><span className="kp-rk">{i + 1}</span><span className="kp-nm">{r[0]}<small>{r[1]}</small></span><span className="kp-v">{r[2]}</span></div>)}</div>}
                {al.fastest50?.length > 0 && <div className="kp-card" style={{ '--c': '#22C55E' }}><div className="kp-ct">5️⃣0️⃣ Fastest 50s</div>{al.fastest50.map((r, i) => <div className="kp-row" key={i}><span className="kp-rk">{i + 1}</span><span className="kp-nm">{r[0]}<small>{r[1]}</small></span><span className="kp-v">{r[2]}</span></div>)}</div>}
              </div>
            </>
          )}

          {al.partnerships?.length > 0 && (
            <>
              <h2 className="kp-h">Best <em>Partnerships</em></h2>
              <div className="kp-card" style={{ '--c': '#38BDF8' }}>
                {al.partnerships.map((r, i) => (
                  <div className="kp-row" key={i}><span className="kp-rk">{i + 1}</span><span className="kp-nm">{r[1]}<small>{r[0]}</small></span><span className="kp-v">{r[2]}<small> ({r[3]})</small></span></div>
                ))}
              </div>
            </>
          )}

          {al.note && <p className="muted" style={{ marginTop: '1.5rem' }}>{al.note}</p>}
        </>
      )}
    </main>
  );
}

const CSS = `
.kp-hero{text-align:center;padding:1.2rem 0 .4rem}
.kp-script{font-family:var(--font-script),cursive;color:#F5B820;font-size:1.5rem;transform:rotate(-3deg);display:inline-block}
.kp-hero h1{font-size:clamp(3.4rem,13vw,6rem);margin:.1rem 0;letter-spacing:.08em;background:linear-gradient(180deg,#FFE08A,#F5B820 55%,#B8790A);-webkit-background-clip:text;background-clip:text;color:transparent}
.kp-tabs{display:flex;gap:.6rem;overflow-x:auto;padding:.7rem .1rem 1rem;justify-content:flex-start}
@media(min-width:700px){.kp-tabs{justify-content:center}}
.kp-tab{flex:none;font-family:var(--font-head),Impact,sans-serif;font-size:1.55rem;letter-spacing:.06em;text-decoration:none;color:#F4F4F5;padding:.55rem 1.4rem;border-radius:14px;border:2px solid rgba(255,255,255,.18);border-bottom:5px solid #F5B820;background:linear-gradient(180deg,#232329,#111114);box-shadow:0 4px 14px rgba(0,0,0,.5)}
.kp-tab.on{background:linear-gradient(180deg,#FFD35C,#F5B820 60%,#C98A0C);color:#111;border-color:#FFE08A;box-shadow:0 0 22px rgba(245,184,32,.55);transform:translateY(-2px)}
.kp-tab.soon:not(.on){opacity:.6}
.kp-soon{text-align:center;padding:2rem 1rem}
.kp-champ{display:flex;gap:1.1rem;align-items:center;padding:1.3rem 1.2rem;border-radius:20px;margin:.5rem 0 1rem;border:1.5px solid color-mix(in srgb,var(--c) 70%,#F5B820);background:radial-gradient(ellipse at 0 0,color-mix(in srgb,var(--c) 40%,transparent),transparent 70%),linear-gradient(180deg,#17171A,#0c0c0e);box-shadow:0 0 30px color-mix(in srgb,var(--c) 30%,transparent)}
.kp-champ h2{font-size:clamp(1.8rem,7vw,3rem);margin:.1rem 0;color:#fff}
.kp-champ p{margin:.15rem 0;color:#d4d4d8}
.kp-cs{font-family:var(--font-head),Impact,sans-serif;color:#F5B820;letter-spacing:.1em;font-size:1.05rem}
.kp-fin{font-size:.85rem;color:#a1a1aa!important}
.kp-facts{display:grid;grid-template-columns:repeat(3,1fr);gap:.6rem;margin:.6rem 0}
@media(min-width:700px){.kp-facts{grid-template-columns:repeat(6,1fr)}}
.kp-facts div{background:linear-gradient(180deg,#1b1b1f,#101012);border:1px solid #2a2a2e;border-bottom:3px solid #F5B820;border-radius:12px;padding:.7rem .4rem;text-align:center}
.kp-facts b{display:block;font-family:var(--font-head),Impact,sans-serif;font-size:1.9rem;color:#F5B820;line-height:1}
.kp-facts span{font-size:.72rem;text-transform:uppercase;letter-spacing:.08em;color:#a1a1aa}
.kp-h{margin:2rem 0 .8rem;font-size:1.9rem}
.kp-h em{color:#F5B820;font-style:normal}
.kp-tw{overflow-x:auto}
.kp-t{width:100%;border-collapse:collapse;font-size:.88rem}
.kp-t th{font-size:.68rem;text-transform:uppercase;letter-spacing:.07em;color:#a1a1aa;text-align:right;padding:.5rem .45rem;border-bottom:1px solid #2a2a2e;white-space:nowrap}
.kp-t td{padding:.5rem .45rem;text-align:right;border-bottom:1px solid #1f1f23;white-space:nowrap}
.kp-t th:first-child,.kp-t td:first-child{text-align:left}
.kp-pt th:nth-child(2),.kp-pt td:nth-child(2){text-align:left}
.kp-t td.kp-dis{text-align:left;color:#a1a1aa;font-size:.78rem;white-space:normal;min-width:130px}
.kp-t th:nth-child(2){text-align:left}
.kp-ex td{color:#a1a1aa}
.kp-tm{display:inline-flex;align-items:center;gap:.5rem;font-weight:700}
.kp-badge{font-style:normal;font-size:.62rem;letter-spacing:.06em;margin-left:.4rem;padding:.12rem .45rem;border-radius:20px;background:#2a2a2e;color:#e4e4e7;font-weight:700;vertical-align:middle}
.kp-badge.hot{background:#F5B820;color:#111}
.kp-imp{font-style:normal;font-size:.55rem;margin-left:.3rem;padding:.08rem .3rem;border-radius:4px;background:#38BDF8;color:#06222e;font-weight:800;vertical-align:middle}
.kp-pl{color:#F4F4F5;font-weight:600;text-decoration:none}
a.kp-pl:hover{color:#F5B820}
.kp-teams{display:grid;gap:.9rem}
@media(min-width:760px){.kp-teams{grid-template-columns:repeat(3,1fr)}}
.kp-team{border-radius:16px;padding:1rem;border:1px solid color-mix(in srgb,var(--c) 55%,#222);border-top:5px solid var(--c);background:linear-gradient(180deg,color-mix(in srgb,var(--c) 14%,#141417),#0e0e10)}
.kp-th{display:flex;gap:.7rem;align-items:center;margin-bottom:.6rem}
.kp-th b{display:block;font-family:var(--font-head),Impact,sans-serif;font-size:1.3rem;letter-spacing:.03em;line-height:1.1}
.kp-th small{color:#a1a1aa}.kp-th a{color:#F5B820}
.kp-sq{display:flex;justify-content:space-between;gap:.5rem;padding:.42rem 0;border-top:1px solid rgba(255,255,255,.07)}
.kp-sq b{color:#F5B820;font-family:var(--font-head),Impact,sans-serif;letter-spacing:.03em}
.kp-spent{margin-top:.5rem;font-size:.8rem;color:#a1a1aa;text-align:right}
.kp-spent b{color:#fff}
.kp-match{background:linear-gradient(180deg,#17171A,#0f0f11);border:1px solid #2a2a2e;border-radius:16px;margin-bottom:.8rem;overflow:hidden}
.kp-match[open]{border-color:#F5B820}
.kp-match summary{list-style:none;cursor:pointer;padding:.9rem 1rem}
.kp-match summary::-webkit-details-marker{display:none}
.kp-mh{display:flex;justify-content:space-between;gap:.5rem;font-size:.78rem;color:#a1a1aa;flex-wrap:wrap}
.kp-st{font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#38BDF8}
.kp-st.fin{color:#F5B820}
.kp-mm{display:grid;gap:.4rem;margin:.6rem 0 .4rem}
@media(min-width:700px){.kp-mm{grid-template-columns:1fr 1fr}}
.kp-ms{display:flex;align-items:center;gap:.6rem;padding:.45rem .6rem;border-radius:10px;background:rgba(255,255,255,.04)}
.kp-ms span{flex:1;font-weight:700}.kp-ms b{font-family:var(--font-head),Impact,sans-serif;font-size:1.5rem}
.kp-ms small{color:#a1a1aa}
.kp-ms.w{background:rgba(245,184,32,.14);outline:1px solid rgba(245,184,32,.5)}
.kp-res{font-weight:700;color:#F5B820}
.kp-more{font-size:.75rem;color:#a1a1aa;margin-top:.3rem}
.kp-body{padding:0 .9rem 1rem}
.kp-inn{margin-top:1rem;border-top:2px solid #2a2a2e;padding-top:.7rem}
.kp-innh{display:flex;justify-content:space-between;align-items:baseline;gap:.5rem;font-family:var(--font-head),Impact,sans-serif;font-size:1.2rem;letter-spacing:.03em}
.kp-innh small{font-family:var(--font-body),sans-serif;color:#a1a1aa;font-size:.8rem}
.kp-fow{font-size:.78rem;color:#a1a1aa;margin:.5rem 0}.kp-fow b{color:#e4e4e7}
.kp-prog{margin-top:.8rem}
.kp-ct2{font-size:.7rem;text-transform:uppercase;letter-spacing:.08em;color:#a1a1aa;margin-bottom:.3rem}
.kp-bars{display:flex;gap:.4rem;align-items:flex-end;height:130px;padding-top:6px}
.kp-bar{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:2px;font-size:.7rem;max-width:56px}
.kp-bar i{display:block;width:100%;border-radius:5px 5px 0 0;background:linear-gradient(#F5B820,#8a5a07)}
.kp-bar em{font-style:normal;font-weight:700}.kp-bar span{color:#a1a1aa}
.kp-grid{display:grid;gap:.8rem}
@media(min-width:700px){.kp-grid{grid-template-columns:1fr 1fr}}
.kp-card{border-radius:16px;padding:.9rem 1rem;background:linear-gradient(180deg,#17171A,#0f0f11);border:1px solid #2a2a2e;border-top:4px solid var(--c)}
.kp-ct{font-family:var(--font-head),Impact,sans-serif;font-size:1.2rem;letter-spacing:.04em;margin-bottom:.4rem}
.kp-row{display:flex;align-items:center;gap:.6rem;padding:.4rem 0;border-top:1px solid rgba(255,255,255,.06)}
.kp-rk{width:1.5rem;height:1.5rem;border-radius:50%;background:var(--c);color:#111;font-weight:800;font-size:.78rem;display:grid;place-items:center;flex:none}
.kp-nm{flex:1;min-width:0}.kp-nm small{display:block;color:#a1a1aa;font-size:.7rem}
.kp-v{font-family:var(--font-head),Impact,sans-serif;font-size:1.35rem;color:var(--c);text-align:right;white-space:nowrap}
.kp-v small{font-family:var(--font-body),sans-serif;font-size:.7rem;color:#a1a1aa}
`;
