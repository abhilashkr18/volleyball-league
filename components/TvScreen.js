'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Avatar from '@/components/Avatar';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createBrowserClient } from '@supabase/ssr';
import { matchState } from '@/lib/cricket';
import { LANGS } from '@/lib/cricketPhrases';
import { newLines, resultLine, startLine } from '@/lib/cricketVoice';
import { KINDS } from '@/lib/khabar';
import { POSTER } from '@/components/KhabarStyles';

const S = (x) => (x == null ? '' : String(x));
const SLIDE_MS = 11000;
const when = (d) => (d ? new Date(d).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : 'Time to be announced');

function Crest({ t, big }) {
  return t?.logo_url ? <Avatar thumb="sm" className={'tv-crest' + (big ? ' big' : '')} src={t.logo_url} alt="" /> : <span className={'tv-crest' + (big ? ' big' : '')}>{t?.name?.[0] || '?'}</span>;
}

export default function TvScreen({ match, initialBalls, names, initialSets, upcoming, recent, stories, ticker, auction }) {
  const router = useRouter();
  const [sb] = useState(() => createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY));
  const [balls, setBalls] = useState(initialBalls);
  const [sets, setSets] = useState(initialSets);
  const [status, setStatus] = useState(match?.status);
  const [lang, setLang] = useState('hi');
  const [sound, setSound] = useState(false);
  const [slide, setSlide] = useState(0);
  const [clock, setClock] = useState('');
  const spoken = useRef(0);

  useEffect(() => { setBalls(initialBalls); }, [initialBalls]);
  useEffect(() => { setSets(initialSets); }, [initialSets]);
  useEffect(() => { try { const l = window.localStorage.getItem('tvLang'); if (l && LANGS.some((x) => x.id === l)) setLang(l); } catch {} }, []);

  // clock + keep the whole screen fresh (new live match, new stories) once a minute
  useEffect(() => {
    const tick = () => setClock(new Date().toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit' }));
    tick();
    const a = setInterval(tick, 20000);
    const b = setInterval(() => router.refresh(), 60000);
    return () => { clearInterval(a); clearInterval(b); };
  }, [router]);

  // keep the screen awake
  useEffect(() => {
    let lock;
    const ask = async () => { try { lock = await navigator.wakeLock?.request('screen'); } catch {} };
    ask();
    const v = () => { if (document.visibilityState === 'visible') ask(); };
    document.addEventListener('visibilitychange', v);
    return () => { document.removeEventListener('visibilitychange', v); try { lock?.release(); } catch {} };
  }, []);

  // live data for the featured match
  useEffect(() => {
    if (!match || status === 'completed') return undefined;
    let alive = true;
    const load = async () => {
      if (match.cr_overs) {
        const [{ data: b }, { data: m }] = await Promise.all([
          sb.from('cricket_balls').select('*').eq('match_id', match.id).order('innings').order('seq'),
          sb.from('matches').select('status').eq('id', match.id).maybeSingle(),
        ]);
        if (!alive) return;
        if (b) setBalls(b);
        if (m) setStatus(m.status);
      } else {
        const [{ data: s }, { data: m }] = await Promise.all([
          sb.from('match_sets').select('set_number,points_a,points_b,completed').eq('match_id', match.id).order('set_number'),
          sb.from('matches').select('status').eq('id', match.id).maybeSingle(),
        ]);
        if (!alive) return;
        if (s) setSets(s);
        if (m) setStatus(m.status);
      }
    };
    let t;
    const soon = () => { clearTimeout(t); t = setTimeout(load, 250); };
    const ch = sb.channel(`tv-${match.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: match.cr_overs ? 'cricket_balls' : 'match_sets', filter: `match_id=eq.${match.id}` }, soon)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'matches', filter: `id=eq.${match.id}` }, soon)
      .subscribe();
    const poll = setInterval(load, 4000);
    return () => { alive = false; clearTimeout(t); clearInterval(poll); sb.removeChannel(ch); };
  }, [sb, match, status]);

  // ---------- cricket numbers
  const cr = useMemo(() => {
    if (!match?.cr_overs) return null;
    const A = match.team_a; const B = match.team_b;
    const teams = { [S(A.id)]: A, [S(B.id)]: B };
    const hasToss = match.toss_winner_team_id && match.cr_toss_choice;
    const tw = S(match.toss_winner_team_id);
    const other = tw === S(A.id) ? S(B.id) : S(A.id);
    const first = hasToss ? (match.cr_toss_choice === 'bat' ? tw : other) : S(A.id);
    const second = first === S(A.id) ? S(B.id) : S(A.id);
    const st = matchState(match, balls);
    const name = (id) => names[S(id)] || 'Player';
    return { teams, first, second, st, name, hasToss, tw };
  }, [match, balls, names]);

  const lines = useMemo(() => {
    if (!cr) return [];
    const l = newLines({ match, balls, lang, name: cr.name, teams: cr.teams, afterKey: 0 }).map((x) => x.text);
    if (!l.length) return [startLine(lang)];
    if (cr.st.result) l.push(resultLine({ lang, result: cr.st.result, teams: cr.teams }));
    return l;
  }, [cr, match, balls, lang]);

  // optional spoken commentary on this screen
  useEffect(() => {
    if (!sound || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (spoken.current === 0) { spoken.current = lines.length; return; }
    const fresh = lines.slice(spoken.current).slice(-2);
    spoken.current = lines.length;
    const want = LANGS.find((x) => x.id === lang)?.voice || 'hi-IN';
    fresh.forEach((t) => { const u = new SpeechSynthesisUtterance(t); u.lang = want; window.speechSynthesis.speak(u); });
  }, [lines, sound, lang]);
  const toggleSound = () => { if (sound) window.speechSynthesis?.cancel(); spoken.current = 0; setSound(!sound); };

  const chooseLang = (id) => { setLang(id); try { window.localStorage.setItem('tvLang', id); } catch {} };
  const sl = lang === 'en' ? 'en' : 'hi';

  // ---------- slides
  const slides = useMemo(() => {
    const s = stories.map((x) => ({ t: 'story', x }));
    if (upcoming.length) s.splice(Math.min(2, s.length), 0, { t: 'upcoming' });
    if (recent.length) s.splice(Math.min(5, s.length), 0, { t: 'recent' });
    if (auction) s.unshift({ t: 'auction' });
    return s.length ? s : [{ t: 'hello' }];
  }, [stories, upcoming, recent, auction]);
  useEffect(() => { const i = setInterval(() => setSlide((n) => n + 1), SLIDE_MS); return () => clearInterval(i); }, []);
  const cur = slides[slide % slides.length];

  const liveCricket = !!(match && cr && status !== 'completed');
  const liveVb = !!(match && !match.cr_overs && status === 'live');
  const showMatch = !!(match && (cr || liveVb));

  const fs = () => { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); } catch {} };
  const tickerItems = [...ticker, ...stories.slice(0, 5).map((x) => x.headline[sl] || x.headline.en)].filter(Boolean);

  return (
    <div className="tv">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <header className="tv-hd">
        <img src="/logo.jpg" alt="" className="tv-logo" />
        <div><b>GROUND ZERO MURI</b><span>{(liveCricket || liveVb) ? 'LIVE SCORE' : 'WELCOME TO THE GROUND'}</span></div>
        <div className="tv-ctl">
          <Link href="/" className="tv-back">← Site</Link>
          {LANGS.map((l) => <button key={l.id} type="button" className={lang === l.id ? 'on' : ''} onClick={() => chooseLang(l.id)}>{l.label}</button>)}
          <button type="button" className={sound ? 'on' : ''} onClick={toggleSound}>{sound ? '🔊' : '🔇'}</button>
          <button type="button" onClick={fs}>⛶</button>
        </div>
        <time className="tv-clock">{clock}</time>
      </header>

      <main className={'tv-main' + (showMatch ? ' with' : '')}>
        {showMatch && (
          <Link href={`/tv/${match.id}`} className="tv-score">
            <p className="tv-comp"><span className="tv-live">● LIVE</span>{match.competitions?.name || ''}{match.round_label ? ` · ${match.round_label}` : ''}{match.cr_overs ? ` · ${match.cr_overs} overs` : ''}</p>
            {cr ? <CricketBoard match={match} cr={cr} status={status} /> : <VolleyBoard match={match} sets={sets} />}
            <span className="tv-tap">TAP FOR FULL MATCH ▸</span>
          </Link>
        )}
        {cr && (
          <section className="tv-comm">
            <h2>🎙️ {LANGS.find((x) => x.id === lang)?.label}</h2>
            <p key={lines.length} className="tv-now">{lines[lines.length - 1]}</p>
            <ul>{lines.slice(-4, -1).reverse().map((t, i) => <li key={`${lines.length}-${i}`} style={{ opacity: 0.7 - i * 0.2 }}>{t}</li>)}</ul>
          </section>
        )}
        <section className={'tv-slide' + (showMatch ? ' compact' : '')}>
          <Slide s={cur} lang={lang} sl={sl} upcoming={upcoming} recent={recent} auction={auction} compact={showMatch} />
          <div className="tv-dots">{slides.map((_, i) => <i key={i} className={i === slide % slides.length ? 'on' : ''} />)}</div>
        </section>
      </main>

      <footer className="tv-tick"><span>{tickerItems.map((x, i) => <b key={i}><i>●</i>{x}</b>)}</span></footer>
    </div>
  );
}

function CricketBoard({ match, cr, status }) {
  const { st, teams, first, second, name } = cr;
  const A = match.team_a; const B = match.team_b;
  const started = !!st.innings1 && (st.innings1.legal > 0 || st.innings1.runs > 0 || st.innings2);
  const score = (tid) => (tid === first && started ? st.innings1 : tid === second && st.innings2 ? st.innings2 : null);
  const now = st.current === 1 ? st.innings1 : st.innings2;
  const battingId = now?.batting_team_id ? S(now.batting_team_id) : (st.current === 1 ? first : second);
  const bw = now?.bowler || now?.lastBowler;
  const bwf = bw && now?.bowlers?.[bw];
  const result = st.result
    ? st.result.by === 'tie' ? 'MATCH TIED' : `${teams[S(st.result.winner)]?.name} WON BY ${st.result.margin} ${st.result.by === 'runs' ? 'RUN' : 'WICKET'}${st.result.margin === 1 ? '' : 'S'}`.toUpperCase()
    : null;
  const line = result || (!started ? (cr.hasToss ? `${teams[cr.tw]?.name} won the toss and chose to ${match.cr_toss_choice}` : 'Match about to start')
    : st.current === 2 ? `${teams[second]?.name} need ${st.need} from ${st.ballsLeft} ball${st.ballsLeft === 1 ? '' : 's'}${st.requiredRate != null ? ` · RRR ${st.requiredRate}` : ''}`
      : `CRR ${now.runRate}${cr.hasToss ? ` · ${teams[cr.tw]?.name} won the toss` : ''}`);
  return (
    <>
      {[A, B].map((t) => {
        const s = score(S(t.id));
        const bat = !result && S(t.id) === battingId && started;
        return (
          <div key={t.id} className={'tv-row' + (bat ? ' bat' : '')}>
            <Crest t={t} big />
            <b className="tv-team">{t.name}{bat ? ' 🏏' : ''}</b>
            <span className="tv-big">{s ? `${s.runs}/${s.wickets}` : '–'}</span>
            <span className="tv-ov">{s ? `(${s.overs})` : ''}</span>
          </div>
        );
      })}
      <p className="tv-line">{line}</p>
      {!result && started && now && (
        <div className="tv-now2">
          <div>
            {[now.striker, now.nonStriker].filter(Boolean).map((id, i) => {
              const b = now.batters[id] || { runs: 0, balls: 0 };
              return <p key={id}>{i === 0 ? '🏏 ' : ''}<b>{name(id)}</b> <span>{b.runs} ({b.balls})</span></p>;
            })}
          </div>
          <div>
            {bwf && <p>⚾ <b>{name(bw)}</b> <span>{bwf.wickets}-{bwf.runs} ({Math.floor(bwf.legal / 6)}.{bwf.legal % 6})</span></p>}
            <p className="tv-chips">{(now.overBalls || []).map((x, i) => <i key={i} className={/W/.test(x) ? 'w' : x === '4' || x === '6' ? 'b' : ''}>{x}</i>)}</p>
          </div>
        </div>
      )}
      {!result && started && now && (
        <p className="tv-more">{(now.legal === 0 && now.runs === 0
          ? ['Innings break', 'Waiting for the first ball']
          : [`Partnership ${now.partnership.runs} (${now.partnership.balls})`, `Extras ${now.extras.total}`,
            now.fallOfWickets.length ? `Last wicket ${name(now.fallOfWickets[now.fallOfWickets.length - 1].player_id)} ${now.fallOfWickets[now.fallOfWickets.length - 1].runs}-${now.fallOfWickets[now.fallOfWickets.length - 1].wicket}` : null,
            st.target ? `Target ${st.target}` : null]).filter(Boolean).join(' · ')}</p>
      )}
    </>
  );
}

function VolleyBoard({ match, sets }) {
  const done = sets.filter((s) => s.completed);
  const wa = done.filter((s) => s.points_a > s.points_b).length;
  const wb = done.filter((s) => s.points_b > s.points_a).length;
  const cur = sets.find((s) => !s.completed) || sets[sets.length - 1];
  return (
    <>
      {[[match.team_a, wa, cur?.points_a], [match.team_b, wb, cur?.points_b]].map(([t, w, p]) => (
        <div key={t.id} className="tv-row">
          <Crest t={t} big /><b className="tv-team">{t.name}</b>
          <span className="tv-big">{p ?? 0}</span><span className="tv-ov">sets {w}</span>
        </div>
      ))}
      <p className="tv-line">{cur ? `Set ${cur.set_number}` : 'Match about to start'}{done.length ? ` · ${done.map((s) => `${s.points_a}-${s.points_b}`).join(', ')}` : ''}</p>
    </>
  );
}

function Slide({ s, lang, sl, upcoming, recent, auction, compact }) {
  if (s.t === 'story') {
    const x = s.x;
    const [c1, c2, em] = POSTER[x.sport] || POSTER[''];
    const k = KINDS[x.kind] || KINDS.feature;
    return (
      <div className="tv-st" key={x.key}>
        <div className="tv-pic" style={x.image ? { backgroundImage: `url(${x.image})` } : { '--c1': c1, '--c2': c2 }}>
          {!x.image && <em>{em}</em>}
          <small>{k.icon} {k[sl] || k.en}</small>
        </div>
        <div className="tv-tx">
          <p className="tv-kd">KASIGODA KHABAR · {x.date[sl] || x.date.en}</p>
          <h2>{x.headline[sl] || x.headline.en}</h2>
          {!compact && (x.summary[sl] || x.summary.en) && <p className="tv-sm">{x.summary[sl] || x.summary.en}</p>}
          {x.hero.name && <p className="tv-hero">★ {x.hero.name}{(x.hero.line[sl] || x.hero.line.en) ? ` · ${x.hero.line[sl] || x.hero.line.en}` : ''}</p>}
        </div>
      </div>
    );
  }
  if (s.t === 'upcoming') return <ListSlide title="UP NEXT" rows={upcoming.map((m) => ({ k: m.id, h: `/tv/${m.id}`, l: `${m.a.name} vs ${m.b.name}`, r: when(m.at), s: [m.comp, m.round].filter(Boolean).join(' · ') }))} />;
  if (s.t === 'recent') return <ListSlide title="RECENT RESULTS" rows={recent.map((m) => ({ k: m.id, h: `/tv/${m.id}`, l: `${m.a.name} vs ${m.b.name}`, r: m.winner ? `${m.winner === m.a.id ? m.a.name : m.b.name} won` : 'Result', s: [m.comp, m.sets.join(', ')].filter(Boolean).join(' · ') }))} />;
  if (s.t === 'auction') return <div className="tv-st"><div className="tv-tx"><p className="tv-kd">LIVE NOW</p><h2>🔨 AUCTION IS LIVE</h2><p className="tv-sm">Open the website and tap Auction to watch every bid.</p></div></div>;
  return <div className="tv-st"><div className="tv-tx"><h2>Welcome to Ground Zero Muri</h2><p className="tv-sm">Play hard. Dream big.</p></div></div>;
}
function ListSlide({ title, rows }) {
  return (
    <div className="tv-list"><h2>{title}</h2>
      {rows.slice(0, 5).map((r) => <Link key={r.k} href={r.h} className="tv-li"><div><b>{r.l}</b><span>{r.s}</span></div><em>{r.r}</em></Link>)}
    </div>
  );
}

const CSS = `
html,body{background:#05060a}
.tv{--or:#ff6a00;--gold:#ffb347;--tx:#f6f1e8;--mut:#9aa0ad;position:fixed;inset:0;z-index:99999;display:grid;grid-template-rows:auto 1fr auto;color:var(--tx);font-family:var(--font-body),system-ui,sans-serif;background:radial-gradient(circle at 15% 0%,#2a1204 0,transparent 45%),radial-gradient(circle at 100% 100%,#1b0f33 0,transparent 50%),#05060a;overflow:hidden}
.tv:hover{cursor:default}
.tv *{box-sizing:border-box}
.tv-hd{display:flex;align-items:center;gap:1.2vw;padding:1.1vh 2vw;border-bottom:2px solid #ffffff14;background:#0008}
.tv-logo{height:7vh;border-radius:8px}
.tv-hd b{display:block;font-family:var(--font-head),Impact,sans-serif;font-weight:400;font-size:clamp(1.1rem,2.6vw,2.4rem);letter-spacing:.1em}
.tv-hd span{font-size:clamp(.6rem,1vw,1rem);letter-spacing:.3em;color:var(--gold)}
.tv-ctl{margin-left:auto;display:flex;gap:.4vw;opacity:.25;transition:opacity .3s}
.tv-hd:hover .tv-ctl{opacity:1}
.tv-ctl button{font:700 clamp(.6rem,.9vw,.95rem) var(--font-body),sans-serif;background:#ffffff10;color:var(--tx);border:1px solid #ffffff30;border-radius:999px;padding:.35em .9em;cursor:pointer}
.tv-ctl button.on{background:var(--or);border-color:var(--or);color:#000}
.tv-clock{font:400 clamp(1.4rem,3.2vw,3rem) var(--font-head),Impact,sans-serif;letter-spacing:.06em;color:var(--gold)}
.tv-main{display:grid;gap:1.4vh 1.4vw;padding:1.6vh 2vw;min-height:0;grid-template-columns:1fr;grid-template-rows:1fr}
.tv-main.with{grid-template-columns:1.25fr 1fr;grid-template-rows:minmax(0,1.5fr) minmax(0,1fr)}
.tv-score{background:linear-gradient(160deg,#16110b,#0c0a08);border:1px solid #ffffff1a;border-bottom:.6vh solid var(--or);border-radius:2vh;padding:1.4vh 2vw;display:flex;flex-direction:column;justify-content:space-evenly;min-height:0;overflow:hidden;box-shadow:0 0 6vh rgba(255,106,0,.18)}
.tv-score{text-decoration:none;color:inherit;position:relative}.tv-score:hover{box-shadow:0 0 6vh rgba(255,106,0,.4)}
.tv-tap{align-self:flex-end;font-size:clamp(.7rem,1vw,1rem);font-weight:800;letter-spacing:.14em;color:var(--or)}
.tv-more{margin:.4vh 0 0;text-align:center;color:var(--mut);font-size:clamp(.8rem,1.3vw,1.4rem)}
.tv-back{color:#fff;text-decoration:none;font-weight:800;border:1px solid #ffffff40;border-radius:6px;padding:.3em .7em;font-size:clamp(.7rem,1vw,1rem)}
.tv-li{color:inherit;text-decoration:none}
.tv-comp{margin:0;color:var(--mut);font-size:clamp(.8rem,1.4vw,1.4rem);letter-spacing:.06em;text-transform:uppercase}
.tv-live{background:#e11d2e;color:#fff;font-weight:800;padding:.15em .6em;border-radius:999px;margin-right:.8em;animation:tvb 1.4s infinite}
@keyframes tvb{50%{opacity:.55}}
.tv-row{display:flex;align-items:center;gap:1.4vw;padding:.4vh 0;border-bottom:1px solid #ffffff10}
.tv-row.bat .tv-team{color:var(--gold)}
.tv-crest{width:7.5vh;height:7.5vh;border-radius:1.4vh;border:2px solid var(--or);object-fit:cover;display:grid;place-items:center;background:#000;font:400 4vh var(--font-head),Impact,sans-serif;color:var(--or);flex:none}
.tv-crest.big{width:7vh;height:7vh;font-size:3.4vh}
.tv-team{flex:1;min-width:0;font-family:var(--font-head),Impact,sans-serif;font-weight:400;font-size:clamp(1.2rem,3vw,3.4rem);letter-spacing:.03em;text-transform:uppercase;overflow-wrap:anywhere;line-height:1}
.tv-big{font:400 clamp(2rem,5.4vw,6.2rem) var(--font-head),Impact,sans-serif;line-height:1;color:#fff;text-shadow:0 0 3vh rgba(255,106,0,.45)}
.tv-ov{font-size:clamp(.9rem,1.7vw,1.9rem);color:var(--mut);min-width:5ch;text-align:right}
.tv-line{margin:.6vh 0;font-weight:800;font-size:clamp(.9rem,1.8vw,1.9rem);color:var(--gold);text-align:center}
.tv-now2{display:grid;grid-template-columns:1fr 1fr;gap:1.4vw;font-size:clamp(.8rem,1.35vw,1.5rem)}
.tv-now2 p{margin:.3vh 0}.tv-now2 span{color:var(--gold);font-weight:800;margin-left:.4em}
.tv-chips{display:flex;gap:.5vw;flex-wrap:wrap;margin-top:.4vh!important}
.tv-chips i{font-style:normal;font-weight:800;min-width:3vh;height:3vh;display:grid;place-items:center;padding:0 .6vh;border-radius:99px;background:#ffffff18;font-size:clamp(.8rem,1.4vw,1.4rem)}
.tv-chips i.b{background:#16a34a}.tv-chips i.w{background:#e11d2e}
.tv-comm{background:linear-gradient(160deg,#0f1a2b,#090d16);border:1px solid #ffffff1a;border-bottom:.6vh solid #22d3ee;border-radius:2vh;padding:2vh 2vw;min-height:0;overflow:hidden;display:flex;flex-direction:column}
.tv-comm h2{margin:0 0 1vh;font-size:clamp(.8rem,1.3vw,1.3rem);letter-spacing:.2em;color:#22d3ee}
.tv-now{margin:0;font-family:var(--font-deva),var(--font-body),sans-serif;font-weight:800;font-size:clamp(1.2rem,2.6vw,2.8rem);line-height:1.3;animation:tvin .6s ease}
@keyframes tvin{from{opacity:0;transform:translateY(2vh)}to{opacity:1;transform:none}}
.tv-comm ul{margin:1.4vh 0 0;padding:0;list-style:none;font-family:var(--font-deva),var(--font-body),sans-serif;font-size:clamp(.9rem,1.5vw,1.6rem);line-height:1.35;color:#cfd6e4}
.tv-comm li{margin:.6vh 0}
.tv-slide{position:relative;background:#0b0b10;border:1px solid #ffffff1a;border-radius:2vh;overflow:hidden;min-height:0}
.tv-main.with .tv-slide{grid-column:1 / -1}
.tv-st{display:grid;grid-template-columns:1.1fr 1fr;height:100%;animation:tvin .7s ease}
.tv-slide.compact .tv-st{grid-template-columns:.5fr 1fr}
.tv-pic{position:relative;background:radial-gradient(circle at 20% 15%,var(--c1,#ff6a00),transparent 55%),radial-gradient(circle at 90% 100%,var(--c2,#7b2cbf),transparent 55%),#0d0d12;background-size:cover;background-position:center}
.tv-pic em{position:absolute;right:2vw;bottom:-2vh;font-style:normal;font-size:22vh;opacity:.35}
.tv-pic small{position:absolute;left:1.4vw;top:1.6vh;background:#c1121f;font:800 clamp(.6rem,1vw,1rem) var(--font-body),sans-serif;letter-spacing:.16em;padding:.3em .8em;border-radius:4px;text-transform:uppercase}
.tv-tx{padding:2.4vh 2.4vw;display:flex;flex-direction:column;justify-content:center;gap:1vh;min-width:0}
.tv-kd{margin:0;color:var(--gold);font-weight:800;letter-spacing:.2em;font-size:clamp(.6rem,1vw,1rem)}
.tv-tx h2{margin:0;font-family:var(--font-deva),Georgia,serif;font-weight:900;font-size:clamp(1.3rem,3.2vw,3.6rem);line-height:1.15}
.tv-slide.compact .tv-tx h2{font-size:clamp(1.1rem,2.1vw,2.4rem)}
.tv-sm{margin:0;font-family:var(--font-deva),Georgia,serif;font-size:clamp(.9rem,1.7vw,1.9rem);line-height:1.45;color:#d9d3c4}
.tv-hero{margin:0;color:#fff;background:#ff6a0033;border-left:.6vh solid var(--or);padding:.8vh 1vw;font-weight:800;font-size:clamp(.8rem,1.4vw,1.5rem)}
.tv-dots{position:absolute;right:1.4vw;bottom:1.2vh;display:flex;gap:.4vw}
.tv-dots i{width:1vh;height:1vh;border-radius:50%;background:#ffffff40}.tv-dots i.on{background:var(--or)}
.tv-list{padding:2.4vh 2.4vw;height:100%;animation:tvin .7s ease}
.tv-list h2{margin:0 0 1.4vh;font:400 clamp(1.4rem,3vw,3.2rem) var(--font-head),Impact,sans-serif;letter-spacing:.1em;color:var(--or)}
.tv-li{display:flex;justify-content:space-between;gap:2vw;padding:1.1vh 0;border-bottom:1px solid #ffffff12;font-size:clamp(.9rem,1.9vw,2rem)}
.tv-li span{display:block;color:var(--mut);font-size:.6em}.tv-li em{font-style:normal;color:var(--gold);font-weight:800;text-align:right}
.tv-tick{overflow:hidden;white-space:nowrap;background:var(--or);color:#000;font-weight:800;font-size:clamp(.8rem,1.5vw,1.5rem)}
.tv-tick>span{display:inline-block;padding:.7vh 0 .7vh 100%;animation:tvt 70s linear infinite}
.tv-tick b{margin-right:3vw}.tv-tick i{font-style:normal;margin-right:.8vw}
@keyframes tvt{to{transform:translateX(-100%)}}
@media (max-width:900px){
 .tv{display:block;overflow-y:auto}.tv-main{min-height:60vh}.tv-tick{position:sticky;bottom:0}.tv-main.with{grid-template-columns:1fr;grid-template-rows:none}.tv-slide{min-height:34vh}.tv-st{grid-template-columns:1fr}.tv-pic{min-height:18vh}
 .tv-hd{flex-wrap:wrap}.tv-ctl{opacity:1;order:5;width:100%;flex-wrap:wrap}
 .tv-crest,.tv-crest.big{width:56px;height:56px;font-size:28px}.tv-logo{height:44px}.tv-chips i{min-width:30px;height:30px}.tv-team{font-size:1.2rem}.tv-big{font-size:2.4rem}
}
@media (prefers-reduced-motion:reduce){.tv-tick>span,.tv-live,.tv-now,.tv-st,.tv-list{animation:none}}
`;
