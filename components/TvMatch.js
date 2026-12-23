'use client';
import { useEffect, useMemo, useState } from 'react';
import Avatar from '@/components/Avatar';
import Link from 'next/link';
import { createBrowserClient } from '@supabase/ssr';
import { matchState, ballLabel, ballTotal, isLegal, oversText } from '@/lib/cricket';
import { LANGS } from '@/lib/cricketPhrases';
import { newLines, resultLine, ballKey } from '@/lib/cricketVoice';
import BatsmanEntry from '@/components/BatsmanEntry';
import { SoundButton, useCricketSound, useSetsSound } from '@/components/SoundBits';

const S = (x) => (x == null ? '' : String(x));
const when = (d) => (d ? new Date(d).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : '');
const chipCls = (x) => (/W/.test(x) ? 'w' : x === '4' || x === '6' ? 'b' : /Wd|NB/.test(x) ? 'x' : '');

function Crest({ t }) {
  return t?.logo_url ? <Avatar thumb="sm" className="tm-crest" src={t.logo_url} alt="" /> : <span className="tm-crest">{t?.name?.[0] || '?'}</span>;
}

export default function TvMatch({ match, initialBalls, names, initialSets }) {
  const [sb] = useState(() => createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY));
  const [balls, setBalls] = useState(initialBalls);
  const [sets, setSets] = useState(initialSets);
  const [status, setStatus] = useState(match.status);
  const [lang, setLang] = useState('en');
  const [tab, setTab] = useState(0); // 0 = follow the live innings, 1 or 2 = chosen

  useEffect(() => { try { const l = window.localStorage.getItem('tvLang'); if (l && LANGS.some((x) => x.id === l)) setLang(l); } catch {} }, []);
  const chooseLang = (id) => { setLang(id); try { window.localStorage.setItem('tvLang', id); } catch {} };

  // live data
  useEffect(() => {
    if (status === 'completed') return undefined;
    let alive = true;
    const load = async () => {
      const q = match.cr_overs
        ? sb.from('cricket_balls').select('*').eq('match_id', match.id).order('innings').order('seq')
        : sb.from('match_sets').select('set_number,points_a,points_b,completed').eq('match_id', match.id).order('set_number');
      const [{ data: d }, { data: m }] = await Promise.all([q, sb.from('matches').select('status').eq('id', match.id).maybeSingle()]);
      if (!alive) return;
      if (d) (match.cr_overs ? setBalls : setSets)(d);
      if (m) setStatus(m.status);
    };
    let t;
    const soon = () => { clearTimeout(t); t = setTimeout(load, 250); };
    const ch = sb.channel(`tm-${match.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: match.cr_overs ? 'cricket_balls' : 'match_sets', filter: `match_id=eq.${match.id}` }, soon)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'matches', filter: `id=eq.${match.id}` }, soon)
      .subscribe();
    const poll = setInterval(load, 4000);
    return () => { alive = false; clearTimeout(t); clearInterval(poll); sb.removeChannel(ch); };
  }, [sb, match, status]);

  const A = match.team_a; const B = match.team_b;
  const cr = useMemo(() => {
    if (!match.cr_overs) return null;
    const teams = { [S(A.id)]: A, [S(B.id)]: B };
    const hasToss = match.toss_winner_team_id && match.cr_toss_choice;
    const tw = S(match.toss_winner_team_id);
    const other = tw === S(A.id) ? S(B.id) : S(A.id);
    const first = hasToss ? (match.cr_toss_choice === 'bat' ? tw : other) : S(A.id);
    const second = first === S(A.id) ? S(B.id) : S(A.id);
    return { teams, first, second, st: matchState(match, balls), name: (id) => names[S(id)] || 'Player', hasToss, tw };
  }, [match, balls, names, A, B]);

  const feed = useMemo(() => {
    if (!cr) return [];
    const list = newLines({ match, balls, lang, name: cr.name, teams: cr.teams, afterKey: 0 });
    const byKey = {};
    const legalCount = {};
    [...balls].sort((a, b) => a.innings - b.innings || a.seq - b.seq).forEach((b) => {
      if (isLegal(b)) legalCount[b.innings] = (legalCount[b.innings] || 0) + 1;
      byKey[ballKey(b)] = { b, at: oversText(legalCount[b.innings] || 0) };
    });
    const out = list.map((x, i) => {
      const hit = byKey[x.key];
      const isOver = i > 0 && list[i - 1].key === x.key;
      const lab = hit ? ballLabel(match, hit.b) : '';
      return { id: `${x.key}-${i}`, text: x.text, over: isOver, at: hit ? `${hit.b.innings === 1 ? '1st' : '2nd'} · ${hit.at}` : '', lab, cls: isOver ? 'ov' : chipCls(lab) };
    });
    if (cr.st.result) out.push({ id: 'result', text: resultLine({ lang, result: cr.st.result, teams: cr.teams }), cls: 'res', at: 'RESULT', lab: '🏆' });
    return out.reverse();
  }, [cr, match, balls, lang]);

  const voiceLang = LANGS.find((x) => x.id === lang)?.voice || 'hi-IN';
  useCricketSound({ enabled: !!cr, active: status !== 'completed', match, balls, st: cr?.st, name: cr?.name, teams: cr?.teams, first: cr?.first, second: cr?.second, lang, voiceLang });
  useSetsSound({ enabled: !cr, active: status === 'live', match, sets, status, lang, voiceLang });

  const fs = () => { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); } catch {} };
  const live = status === 'live';
  const done = status === 'completed' || !!cr?.st.result;

  const head = (
    <header className="tm-hd">
      <Link href="/tv" className="tm-back">← Live TV</Link>
      <div className="tm-hd-t">
        <b>{match.competitions?.name || 'Match'}{match.round_label ? ` · ${match.round_label}` : ''}</b>
        <span>{[match.venue, when(match.scheduled_at), match.cr_overs ? `${match.cr_overs} overs` : null].filter(Boolean).join(' · ')}</span>
      </div>
      <span className={'tm-badge' + (live ? ' on' : '')}>{live ? '● LIVE' : done ? 'FULL TIME' : 'UPCOMING'}</span>
      <div className="tm-ctl">
        <SoundButton variant="head" />
        {cr && LANGS.map((l) => <button key={l.id} type="button" className={lang === l.id ? 'on' : ''} onClick={() => chooseLang(l.id)}>{l.label}</button>)}
        <button type="button" onClick={fs}>⛶</button>
      </div>
    </header>
  );

  if (!cr) return <div className="tm"><style dangerouslySetInnerHTML={{ __html: CSS }} />{head}<Volley match={match} sets={sets} done={done} /></div>;

  const { st, first, second, teams, name } = cr;
  const innOf = (tid) => (tid === first ? st.innings1 : st.innings2);
  const started = st.innings1.legal > 0 || st.innings1.runs > 0 || !!st.innings2;
  const liveInn = st.current === 1 ? 1 : 2;
  const view = tab || liveInn;
  const inn = view === 1 ? st.innings1 : st.innings2;
  const innTeam = view === 1 ? first : second;
  const now = st.current === 1 ? st.innings1 : st.innings2;
  const bw = now?.bowler || now?.lastBowler;
  const bwf = bw && now?.bowlers?.[bw];
  const line = st.result
    ? st.result.by === 'tie' ? 'MATCH TIED' : `${teams[S(st.result.winner)]?.name} WON BY ${st.result.margin} ${st.result.by === 'runs' ? 'RUN' : 'WICKET'}${st.result.margin === 1 ? '' : 'S'}`.toUpperCase()
    : !started ? (cr.hasToss ? `${teams[cr.tw]?.name} won the toss and chose to ${match.cr_toss_choice}` : `Match starts ${when(match.scheduled_at) || 'soon'}`)
      : st.current === 2 ? `${teams[second]?.name} need ${st.need} run${st.need === 1 ? '' : 's'} from ${st.ballsLeft} ball${st.ballsLeft === 1 ? '' : 's'}${st.requiredRate != null ? ` · RRR ${st.requiredRate}` : ''}`
        : `${teams[first]?.name} batting · CRR ${now.runRate}`;
  const battingNow = now?.batting_team_id ? S(now.batting_team_id) : (st.current === 1 ? first : second);

  // over by over for the viewed innings
  const overs = useMemo(() => {
    const list = [];
    let legal = 0;
    (balls.filter((b) => b.innings === view).sort((a, b) => a.seq - b.seq)).forEach((b) => {
      const n = Math.floor(legal / 6);
      if (!list[n]) list[n] = { n: n + 1, balls: [], runs: 0, wk: 0 };
      list[n].balls.push(ballLabel(match, b));
      list[n].runs += ballTotal(match, b);
      if (b.is_wicket) list[n].wk += 1;
      if (isLegal(b)) legal += 1;
    });
    return list.filter(Boolean).reverse();
  }, [balls, view, match]);

  const xi = innTeam === S(A.id) ? match.cr_xi_a : match.cr_xi_b;
  const dnb = (xi || []).map(String).filter((id) => !inn?.batters?.[id]);
  const howOut = (b) => {
    if (!b.out) return b.player_id === inn.striker || b.player_id === inn.nonStriker ? 'batting' : 'not out';
    const bo = b.bowler_id ? name(b.bowler_id) : ''; const fl = b.fielder_id ? name(b.fielder_id) : '';
    if (b.how === 'bowled') return `b ${bo}`;
    if (b.how === 'caught') return b.fielder_id && S(b.fielder_id) === S(b.bowler_id) ? `c & b ${bo}` : `c ${fl} b ${bo}`;
    if (b.how === 'lbw') return `lbw b ${bo}`;
    if (b.how === 'stumped') return `st ${fl || ''} b ${bo}`;
    if (b.how === 'run out') return `run out${fl ? ` (${fl})` : ''}`;
    return b.how || 'out';
  };

  return (
    <div className="tm">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      {head}
      {!done && <BatsmanEntry sb={sb} match={match} names={names} balls={balls} />}
      <section className="tm-board">
        {[A, B].map((t, i) => {
          const s = started ? innOf(S(t.id)) : null;
          const bat = !done && started && S(t.id) === battingNow;
          return (
            <div key={t.id} className={'tm-team' + (bat ? ' bat' : '')}>
              <Crest t={t} /><b>{t.name}{bat ? ' 🏏' : ''}</b>
              <strong>{s && (s.legal > 0 || s.runs > 0 || s === st.innings1 || st.innings2) ? `${s.runs}/${s.wickets}` : '–'}</strong>
              <em>{s ? `${s.overs} ov · RR ${s.runRate}` : ''}</em>
              {i === 0 && <i className="tm-vs">VS</i>}
            </div>
          );
        })}
        <p className="tm-line">{line}</p>
        {st.target != null && !st.result && <p className="tm-sub">Target {st.target} · {teams[second]?.name}</p>}
      </section>

      <div className="tm-grid">
        <div className="tm-col">
          {!done && started && now && (
            <section className="tm-card tm-now">
              <h2>🔴 Right now</h2>
              <div className="tm-now-g">
                <div>
                  {[now.striker, now.nonStriker].filter(Boolean).map((id, i) => {
                    const b = now.batters[id] || { runs: 0, balls: 0 };
                    return <p key={id}>{i === 0 ? '🏏 ' : ''}<b>{name(id)}</b> <span>{b.runs} ({b.balls})</span></p>;
                  })}
                  {!now.striker && !now.nonStriker && <p className="mut">Waiting for the first ball…</p>}
                </div>
                <div>
                  {bwf && <p>⚾ <b>{name(bw)}</b> <span>{bwf.wickets}-{bwf.runs} ({oversText(bwf.legal)})</span></p>}
                  <p className="tm-chips">{(now.overBalls || []).map((x, i) => <i key={i} className={chipCls(x)}>{x}</i>)}</p>
                </div>
              </div>
              <p className="mut">Partnership {now.partnership.runs} ({now.partnership.balls}) · Extras {now.extras.total}</p>
            </section>
          )}

          <div className="tm-tabs" role="tablist">
            {[1, 2].map((n) => (
              <button key={n} type="button" role="tab" className={view === n ? 'on' : ''} onClick={() => setTab(n)} disabled={n === 2 && !st.innings2}>
                {teams[n === 1 ? first : second]?.name} · {n === 1 ? st.innings1.runs : st.innings2?.runs ?? 0}/{n === 1 ? st.innings1.wickets : st.innings2?.wickets ?? 0}
              </button>
            ))}
          </div>

          {inn && (
            <>
              <section className="tm-card">
                <h2>Batting · {teams[innTeam]?.name}</h2>
                <div className="tm-tbl">
                  <div className="tm-r h"><span>Batter</span><span>R</span><span>B</span><span>4s</span><span>6s</span><span>SR</span></div>
                  {Object.values(inn.batters).filter((b) => b.balls > 0 || b.out || b.player_id === inn.striker || b.player_id === inn.nonStriker).sort((a, b) => a.order - b.order).map((b) => (
                    <div key={b.player_id} className={'tm-r' + (!b.out ? ' on' : '')}>
                      <span><b>{name(b.player_id)}</b><small>{howOut(b)}</small></span>
                      <span className="n">{b.runs}</span><span>{b.balls}</span><span>{b.fours}</span><span>{b.sixes}</span><span>{b.balls ? (b.runs * 100 / b.balls).toFixed(0) : '–'}</span>
                    </div>
                  ))}
                </div>
                <p className="tm-tot"><b>{inn.runs}/{inn.wickets}</b> ({inn.overs} ov) · RR {inn.runRate}</p>
                <p className="mut">Extras {inn.extras.total} (w {inn.extras.wide}, nb {inn.extras.noball}, b {inn.extras.bye}, lb {inn.extras.legbye})</p>
                {dnb.length > 0 && <p className="mut">Did not bat: {dnb.map(name).join(', ')}</p>}
              </section>

              <section className="tm-card">
                <h2>Bowling · {teams[view === 1 ? second : first]?.name}</h2>
                <div className="tm-tbl">
                  <div className="tm-r h b"><span>Bowler</span><span>O</span><span>M</span><span>R</span><span>W</span><span>Eco</span></div>
                  {Object.values(inn.bowlers).sort((a, b) => a.order - b.order).map((b) => (
                    <div key={b.player_id} className="tm-r b">
                      <span><b>{name(b.player_id)}</b>{(b.wides || b.noballs) ? <small>{b.wides} wd · {b.noballs} nb · {b.dots} dots</small> : <small>{b.dots} dots</small>}</span>
                      <span>{oversText(b.legal)}</span><span>{b.maidens}</span><span>{b.runs}</span><span className="n">{b.wickets}</span><span>{b.legal ? (b.runs * 6 / b.legal).toFixed(1) : '–'}</span>
                    </div>
                  ))}
                </div>
              </section>

              {inn.fallOfWickets.length > 0 && (
                <section className="tm-card">
                  <h2>Fall of wickets</h2>
                  <p className="tm-fow">{inn.fallOfWickets.map((f) => <span key={f.wicket}><b>{f.runs}-{f.wicket}</b> {name(f.player_id)} <small>({f.overs} ov)</small></span>)}</p>
                </section>
              )}

              {overs.length > 0 && (
                <section className="tm-card">
                  <h2>Over by over</h2>
                  {overs.map((o) => (
                    <div key={o.n} className="tm-ov"><b>Over {o.n}</b><p className="tm-chips">{o.balls.map((x, i) => <i key={i} className={chipCls(x)}>{x}</i>)}</p><em>{o.runs} run{o.runs === 1 ? '' : 's'}{o.wk ? ` · ${o.wk} wkt` : ''}</em></div>
                  ))}
                </section>
              )}
            </>
          )}
        </div>

        <aside className="tm-col tm-feed">
          <section className="tm-card">
            <h2>🎙️ Commentary · {LANGS.find((x) => x.id === lang)?.label}</h2>
            {feed.length === 0 && <p className="mut">Commentary starts with the first ball.</p>}
            <ul>{feed.map((f) => (
              <li key={f.id} className={f.cls}>
                {f.lab && <i className="tm-lab">{f.lab}</i>}
                <div><small>{f.at}</small><p>{f.text}</p></div>
              </li>
            ))}</ul>
          </section>
        </aside>
      </div>
    </div>
  );
}

function Volley({ match, sets, done }) {
  const A = match.team_a; const B = match.team_b;
  const fin = done ? sets : sets.filter((s) => s.completed);
  const wa = fin.filter((s) => s.points_a > s.points_b).length;
  const wb = fin.filter((s) => s.points_b > s.points_a).length;
  const win = match.winner_team_id ? (S(match.winner_team_id) === S(A.id) ? A : B) : null;
  return (
    <>
      <section className="tm-board">
        {[[A, wa], [B, wb]].map(([t, w], i) => (
          <div key={t.id} className="tm-team"><Crest t={t} /><b>{t.name}</b><strong>{w}</strong><em>sets won</em>{i === 0 && <i className="tm-vs">VS</i>}</div>
        ))}
        <p className="tm-line">{win ? `${win.name} WON` : sets.length ? `Set ${(sets.find((s) => !s.completed) || sets[sets.length - 1]).set_number} in play` : `Starts ${when(match.scheduled_at) || 'soon'}`}</p>
      </section>
      <div className="tm-grid one"><div className="tm-col">
        <section className="tm-card">
          <h2>Set by set</h2>
          {sets.length === 0 && <p className="mut">No set has been played yet.</p>}
          {sets.map((s) => (
            <div key={s.set_number} className="tm-set">
              <b>Set {s.set_number}</b>
              <span className={s.points_a > s.points_b ? 'w' : ''}>{s.points_a}</span><i>–</i><span className={s.points_b > s.points_a ? 'w' : ''}>{s.points_b}</span>
              <em>{s.completed || done ? (s.points_a > s.points_b ? A.name : B.name) + ' won' : 'in play'}</em>
            </div>
          ))}
        </section>
      </div></div>
    </>
  );
}

const CSS = `
html,body{background:#05060a}
.tm{position:fixed;inset:0;z-index:99999;overflow-y:auto;color:#f6f1e8;font-family:var(--font-body),system-ui,sans-serif;background:radial-gradient(circle at 15% 0,#2a1204 0,transparent 40%),radial-gradient(circle at 100% 30%,#1b0f33 0,transparent 45%),#05060a;--or:#ff6a00;--gold:#ffb347;--mut:#9aa0ad;padding-bottom:6vh}
.tm *{box-sizing:border-box}.tm p{margin:0}
.tm-hd{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:1rem;flex-wrap:wrap;padding:.8rem clamp(1rem,3vw,3rem);background:#05060aee;backdrop-filter:blur(8px);border-bottom:1px solid #ffffff18}
.tm-back{color:#fff;text-decoration:none;font-weight:800;border:1px solid #ffffff40;border-radius:8px;padding:.45em .9em}
.tm-hd-t{flex:1;min-width:200px}.tm-hd-t b{display:block;font-family:var(--font-head),Impact,sans-serif;font-weight:400;font-size:clamp(1.2rem,2.2vw,2.2rem);letter-spacing:.04em;text-transform:uppercase}.tm-hd-t span{color:var(--mut);font-size:clamp(.8rem,1.1vw,1.1rem)}
.tm-badge{padding:.35em .9em;border-radius:99px;background:#ffffff18;font-weight:800;letter-spacing:.12em;font-size:.85rem}.tm-badge.on{background:#e11d2e;animation:tmb 1.4s infinite}
@keyframes tmb{50%{opacity:.55}}
.tm-ctl{display:flex;gap:.4rem;flex-wrap:wrap}.tm-ctl button{background:#ffffff14;color:#fff;border:1px solid #ffffff30;border-radius:8px;padding:.4em .8em;font-weight:700;cursor:pointer}.tm-ctl button.on{background:var(--or);color:#000;border-color:var(--or)}
.tm-board{max-width:1600px;margin:2vh auto 0;padding:0 clamp(1rem,3vw,3rem);display:grid;gap:1rem}
.tm-team{position:relative;display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:.2rem 1.2rem;padding:1.2rem 1.6rem;border-radius:20px;border:1px solid #ffffff1a;border-bottom:5px solid #ffffff30;background:linear-gradient(160deg,#16110b,#0c0a08)}
.tm-team.bat{border-bottom-color:var(--or);box-shadow:0 0 40px rgba(255,106,0,.2)}
.tm-team b{font-family:var(--font-head),Impact,sans-serif;font-weight:400;text-transform:uppercase;letter-spacing:.03em;font-size:clamp(1.6rem,3.6vw,3.6rem);line-height:1;overflow-wrap:anywhere}
.tm-team.bat b{color:var(--gold)}
.tm-team strong{grid-row:1/3;grid-column:3;font:400 clamp(3rem,8vw,8rem) var(--font-head),Impact,sans-serif;line-height:1;text-shadow:0 0 30px rgba(255,106,0,.4)}
.tm-team em{grid-column:2;font-style:normal;color:var(--mut);font-size:clamp(.9rem,1.5vw,1.5rem)}
.tm-crest{grid-row:1/3;width:clamp(56px,8vw,110px);height:clamp(56px,8vw,110px);border-radius:16px;border:2px solid var(--or);object-fit:cover;display:grid;place-items:center;background:#000;font:400 clamp(1.6rem,4vw,3.4rem) var(--font-head),Impact,sans-serif;color:var(--or)}
.tm-vs{position:absolute;right:50%;bottom:-1.2rem;transform:translateX(50%);z-index:2;font-style:normal;font-weight:900;font-size:.8rem;letter-spacing:.2em;background:var(--or);color:#000;padding:.25em .8em;border-radius:99px}
.tm-line{text-align:center;font-weight:800;color:var(--gold);font-size:clamp(1.1rem,2.4vw,2.4rem);margin-top:.6rem!important}
.tm-sub{text-align:center;color:var(--mut);font-size:clamp(.9rem,1.4vw,1.4rem)}
.tm-grid{max-width:1600px;margin:2vh auto 0;padding:0 clamp(1rem,3vw,3rem);display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:1.2rem;align-items:start}
.tm-grid.one{grid-template-columns:1fr}
.tm-col{display:grid;gap:1.2rem;min-width:0}
.tm-feed{position:sticky;top:5.5rem}.tm-feed .tm-card{max-height:calc(100vh - 7rem);overflow-y:auto}
.tm-card{background:linear-gradient(160deg,#10141f,#0a0c13);border:1px solid #ffffff1a;border-radius:18px;padding:1.2rem 1.4rem}
.tm-card h2{margin:0 0 .8rem;font-family:var(--font-head),Impact,sans-serif;font-weight:400;letter-spacing:.06em;text-transform:uppercase;font-size:clamp(1.1rem,1.8vw,1.8rem);color:var(--gold)}
.mut{color:var(--mut);font-size:clamp(.85rem,1.2vw,1.2rem);margin-top:.5rem!important}
.tm-now{border-bottom:4px solid #e11d2e}
.tm-now-g{display:grid;grid-template-columns:1fr 1fr;gap:1rem;font-size:clamp(1rem,1.7vw,1.8rem)}.tm-now-g p{margin:.3rem 0}.tm-now-g span{color:var(--gold);font-weight:800;margin-left:.4em}
.tm-chips{display:flex;gap:.4rem;flex-wrap:wrap}.tm-chips i{font-style:normal;font-weight:800;min-width:2.3rem;height:2.3rem;display:grid;place-items:center;padding:0 .5rem;border-radius:99px;background:#ffffff18}.tm-chips i.b{background:#16a34a}.tm-chips i.w{background:#e11d2e}.tm-chips i.x{background:#7c5cff}
.tm-tabs{display:flex;gap:.6rem;flex-wrap:wrap}.tm-tabs button{flex:1;min-width:150px;background:#ffffff10;color:#fff;border:1px solid #ffffff25;border-radius:12px;padding:.8rem 1rem;font-weight:800;font-size:clamp(.95rem,1.4vw,1.4rem);cursor:pointer}.tm-tabs button.on{background:var(--or);color:#000;border-color:var(--or)}.tm-tabs button:disabled{opacity:.35;cursor:default}
.tm-tbl{display:grid}
.tm-r{display:grid;grid-template-columns:minmax(0,3fr) repeat(5,minmax(2.2rem,1fr));gap:.4rem;align-items:center;padding:.65rem 0;border-bottom:1px solid #ffffff12;font-size:clamp(.95rem,1.5vw,1.5rem);text-align:right}
.tm-r>span:first-child{text-align:left}.tm-r b{display:block}.tm-r small{display:block;color:var(--mut);font-size:.65em}
.tm-r.h{color:var(--mut);font-size:clamp(.7rem,1vw,1rem);letter-spacing:.1em;text-transform:uppercase;padding:.2rem 0}
.tm-r.on b{color:var(--gold)}.tm-r .n{font-weight:900;color:#fff}
.tm-tot{margin-top:.8rem!important;font-size:clamp(1.1rem,1.8vw,1.8rem)}
.tm-fow{display:grid;gap:.4rem;font-size:clamp(.9rem,1.4vw,1.4rem)}.tm-fow small{color:var(--mut)}
.tm-ov{display:grid;grid-template-columns:5rem 1fr auto;gap:.8rem;align-items:center;padding:.5rem 0;border-bottom:1px solid #ffffff12}.tm-ov em{font-style:normal;color:var(--gold);font-weight:800}
.tm-feed ul{list-style:none;margin:0;padding:0;display:grid;gap:.7rem}
.tm-feed li{display:flex;gap:.8rem;align-items:flex-start;padding:.7rem .8rem;border-radius:12px;background:#ffffff08;border-left:4px solid #ffffff25}
.tm-feed li.b{border-left-color:#16a34a;background:#16a34a18}.tm-feed li.w{border-left-color:#e11d2e;background:#e11d2e18}.tm-feed li.ov{border-left-color:#22d3ee;background:#22d3ee10}.tm-feed li.res{border-left-color:var(--gold);background:#ffb34720}
.tm-feed small{color:var(--mut);letter-spacing:.08em;font-size:.72rem}.tm-feed li p{font-size:clamp(1rem,1.5vw,1.5rem);line-height:1.35;margin-top:.15rem}
.tm-lab{font-style:normal;font-weight:900;min-width:2.6rem;height:2.6rem;display:grid;place-items:center;border-radius:99px;background:#ffffff18;flex:none;font-size:.9rem}
li.b .tm-lab{background:#16a34a}li.w .tm-lab{background:#e11d2e}
.tm-set{display:grid;grid-template-columns:6rem 1fr auto 1fr auto;gap:1rem;align-items:center;padding:.9rem 0;border-bottom:1px solid #ffffff12;font-size:clamp(1.2rem,2.4vw,2.6rem)}.tm-set span{text-align:center;font-weight:900;color:var(--mut)}.tm-set span.w{color:#fff;text-shadow:0 0 20px rgba(255,106,0,.6)}.tm-set em{font-style:normal;font-size:.5em;color:var(--gold);font-weight:800}
@media (max-width:900px){
 .tm-grid{grid-template-columns:1fr}.tm-feed{position:static}.tm-feed .tm-card{max-height:none}
 .tm-now-g{grid-template-columns:1fr}.tm-team{grid-template-columns:auto 1fr auto;padding:1rem}.tm-tabs button{min-width:120px}
 .tm-set{grid-template-columns:4rem 1fr auto 1fr}.tm-set em{grid-column:1/-1;text-align:center}
}
@media (prefers-reduced-motion:reduce){.tm-badge.on{animation:none}}
`;
