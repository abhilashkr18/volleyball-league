'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Avatar from '@/components/Avatar';
import { buildLines, seededShuffle } from '@/lib/roastLines';

const short = (n) => n.replace(/\s*\(.*?\)\s*/g, ' ').trim();
const first = (n) => short(n).split(' ')[0];
const pick = (a, i) => a[((i % a.length) + a.length) % a.length];
const shuffle = (a) => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const num = (s) => parseInt(String(s).replace(/[^0-9]/g, ''), 10) || 0;
const getStat = (p, k) => { const x = p.stats.find((s) => s[0] === k); return x ? num(x[1]) : 0; };

/* ---------- ROAST & TOAST ---------- */
function lines(p, mode) {
  const s = {
    n: first(p.name), m: getStat(p, 'MAT'), runs: getStat(p, 'RUNS'), w: getStat(p, 'WKTS'), g: getStat(p, 'GOALS'), a: getStat(p, 'ASSISTS'),
    vb: getStat(p, 'VB WINS'), mom: getStat(p, 'MOM'), kpl: getStat(p, 'KPL'), sp: p.sports.length, rar: p.rar, rating: p.rating || 0,
  };
  return buildLines(s, mode);
}
const RC = { bronze: ['#e0a36b', '#6b3a15'], silver: ['#e8edf5', '#6f7889'], gold: ['#FFE27A', '#a86b00'], icon: ['#c77dff', '#38BDF8'] };

function wrap(ctx, text, x, y, maxW, lh) {
  const words = text.split(' '); let line = ''; const rows = [];
  words.forEach((w) => { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { rows.push(line); line = w; } else line = t; });
  rows.push(line);
  rows.forEach((r, i) => ctx.fillText(r, x, y + i * lh));
  return rows.length;
}
function loadImg(src) {
  return new Promise((res) => { if (!src) return res(null); const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
}
async function drawCard(canvas, p, mode, text) {
  const W = 1080, H = 1350, ctx = canvas.getContext('2d'); canvas.width = W; canvas.height = H;
  const roast = mode === 'roast';
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, roast ? '#2a0600' : '#1b1400'); g.addColorStop(1, '#050505'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W / 2, 430, 40, W / 2, 430, 700);
  glow.addColorStop(0, roast ? 'rgba(255,90,20,.55)' : 'rgba(245,184,32,.5)'); glow.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = '400 120px Anton, Impact, sans-serif';
  ctx.shadowColor = roast ? '#FF3B1D' : '#F5B820'; ctx.shadowBlur = 40; ctx.fillText(roast ? '🔥 ROAST' : '🏆 TOAST', W / 2, 150); ctx.shadowBlur = 0;
  const im = await loadImg(p.photo);
  ctx.save(); ctx.beginPath(); ctx.arc(W / 2, 430, 220, 0, Math.PI * 2); ctx.clip();
  if (im) { const s = Math.max(440 / im.width, 440 / im.height); ctx.drawImage(im, W / 2 - (im.width * s) / 2, 430 - 220 - (im.height * s - 440) * 0.1, im.width * s, im.height * s); }
  else { ctx.fillStyle = '#222'; ctx.fillRect(W / 2 - 220, 210, 440, 440); ctx.fillStyle = '#555'; ctx.font = '400 260px Anton, Impact, sans-serif'; ctx.fillText(short(p.name)[0], W / 2, 520); }
  ctx.restore();
  const c = RC[p.rar]; ctx.lineWidth = 14; const rg = ctx.createLinearGradient(0, 200, W, 660); rg.addColorStop(0, c[0]); rg.addColorStop(1, c[1]); ctx.strokeStyle = rg;
  ctx.beginPath(); ctx.arc(W / 2, 430, 226, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = '400 92px Anton, Impact, sans-serif'; ctx.fillText(short(p.name).toUpperCase().slice(0, 22), W / 2, 760);
  ctx.fillStyle = c[0]; ctx.font = '800 36px Barlow, Arial, sans-serif'; ctx.fillText(`${p.rar.toUpperCase()} · ${p.rating} OVR`, W / 2, 815);
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
  const quote = `"${text}"`;
  let fs = 54;
  for (const size of [54, 48, 42, 37]) {
    ctx.font = `700 ${size}px Barlow, Arial, sans-serif`; fs = size;
    const probe = []; let ln = '';
    quote.split(' ').forEach((wd) => { const t = ln ? ln + ' ' + wd : wd; if (ctx.measureText(t).width > 900 && ln) { probe.push(ln); ln = wd; } else ln = t; });
    probe.push(ln);
    if (probe.length * Math.round(size * 1.3) <= 350) break;
  }
  ctx.font = `700 ${fs}px Barlow, Arial, sans-serif`;
  wrap(ctx, quote, W / 2, 920, 900, Math.round(fs * 1.3));
  ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.font = '700 34px Barlow, Arial, sans-serif'; ctx.fillText('GROUND ZERO MURI · GZ ARENA', W / 2, 1290);
}

export function Roast({ players }) {
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(null);
  const [mode, setMode] = useState('roast');
  const [lvl, setLvl] = useState(0);
  const [i, setI] = useState(0);
  const cv = useRef(null);
  const list = useMemo(() => players.filter((p) => !q || p.name.toLowerCase().includes(q.toLowerCase())).slice(0, 12), [players, q]);
  const opts = useMemo(() => {
    if (!sel) return [];
    const all = lines(sel, mode).filter((x) => mode !== 'roast' || !lvl || x.l === lvl);
    return seededShuffle(all, `${sel.code}|${mode}|${lvl}`);
  }, [sel, mode, lvl]);
  const text = opts.length ? pick(opts, i).t : '';
  useEffect(() => { if (sel && cv.current && text) drawCard(cv.current, sel, mode, text); }, [sel, mode, text]);
  const out = async () => {
    cv.current.toBlob(async (b) => {
      if (!b) return;
      const f = new File([b], `gz-${mode}.png`, { type: 'image/png' });
      try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: 'Ground Zero Arena' }); return; } } catch (e) { return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = f.name; a.click();
    }, 'image/png');
  };
  return (
    <div className="gr">
      <style dangerouslySetInnerHTML={{ __html: CSS('#FF6A00', '#FF3B6B') }} />
      <h1 className="gr-h">ROAST <i>&amp;</i> TOAST</h1>
      <p className="gr-s">Player chuno, roast ya toast dabao, card share karo. Sab mazaak ke liye hai. 😄</p>
      <input className="gr-in" placeholder="Naam search karo..." value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="gr-chips">{list.map((p) => <button key={p.code} className={sel?.code === p.code ? 'on' : ''} onClick={() => { setSel(p); setI(Math.floor(Math.random() * 400)); }}>{first(p.name)}</button>)}</div>
      {sel && (
        <>
          <div className="gr-tog"><button className={mode === 'roast' ? 'on' : ''} onClick={() => { setMode('roast'); setI(Math.floor(Math.random() * 400)); }}>🔥 Roast</button><button className={mode === 'toast' ? 'on' : ''} onClick={() => { setMode('toast'); setI(Math.floor(Math.random() * 200)); }}>🏆 Toast</button></div>
          {mode === 'roast' && (
            <div className="gr-tog">
              {[[0, '🎲 Sab'], [1, '😏 Halka'], [2, '🌶️ Teekha'], [3, '☠️ Khatarnaak']].map(([v, label]) => <button key={v} className={lvl === v ? 'on' : ''} onClick={() => { setLvl(v); setI(Math.floor(Math.random() * 400)); }}>{label}</button>)}
            </div>
          )}
          <canvas ref={cv} className="gr-cv" />
          <div className="gr-row"><button className="gr-b" onClick={() => setI(i + 1)}>🔁 Doosri line</button><button className="gr-b gr-b2" onClick={out}>📤 Share / Save</button></div>
        </>
      )}
    </div>
  );
}

/* ---------- GUESS THE PLAYER ---------- */
const BEST = 'gz_guess_best';
export function Guess({ players }) {
  const pool = useMemo(() => players.filter((p) => p.name), [players]);
  const [round, setRound] = useState(0);
  const [qs, setQs] = useState(null);
  const [clue, setClue] = useState(1);
  const [res, setRes] = useState(null);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const start = () => {
    const ps = shuffle(pool).slice(0, Math.min(10, pool.length));
    setQs(ps.map((p) => ({ p, opts: shuffle([p, ...shuffle(pool.filter((x) => x.code !== p.code)).slice(0, 3)]) })));
    setRound(0); setClue(1); setRes(null); setScore(0);
  };
  useEffect(() => { try { setBest(Number(localStorage.getItem(BEST)) || 0); } catch (e) {} }, []);
  const finished = qs && round >= qs.length;
  useEffect(() => { if (finished) { try { if (score > best) { localStorage.setItem(BEST, String(score)); setBest(score); } } catch (e) {} } }, [finished]);
  if (pool.length < 4) return <p className="muted">Abhi game ke liye players kam hain.</p>;
  const cur = qs && qs[round];
  const answer = (o) => {
    const ok = o.code === cur.p.code; const pts = ok ? 6 - clue : 0;
    setRes({ ok, pts, pick: o.code }); if (ok) setScore((s) => s + pts);
  };
  const next = () => { setRound(round + 1); setClue(1); setRes(null); };
  const p = cur?.p;
  const clues = p ? [
    `Ye ${p.sports.length ? p.sports.join(' / ') : 'Ground Zero'} khelta hai ${p.icons}`,
    `Card: ${p.rar.toUpperCase()} · rating ${Math.floor(p.rating / 10) * 10}+`,
    p.stats.length ? `Stats: ${p.stats.map(([k, v]) => `${v} ${k}`).join(' · ')}` : 'Stats abhi khaali hain',
    `Naam ${short(p.name).replace(/\s/g, '').length} letters ka, shuru hota hai "${short(p.name)[0]}" se`,
    'Photo ab saaf hai. Ab to pehchan lo! 😄',
  ] : [];
  const blur = res ? 0 : [26, 20, 13, 7, 0][clue - 1];
  return (
    <div className="gr">
      <style dangerouslySetInnerHTML={{ __html: CSS('#38BDF8', '#22E58B') }} />
      <h1 className="gr-h">GUESS <i>THE</i> PLAYER</h1>
      {!qs && (<><p className="gr-s">10 players, har ek ke 5 clue. Jitna kam clue, utne zyada points (max 5).</p>{best > 0 && <p className="gr-s">🏅 Tumhara best: {best}</p>}<button className="gr-b gr-b2" onClick={start}>▶ Start</button></>)}
      {cur && (
        <>
          <div className="gr-top"><span>Round {round + 1}/{qs.length}</span><span>⭐ {score}</span></div>
          <div className="gr-ph">{p.photo ? <Avatar thumb="md" src={p.photo} alt="" style={{ filter: `blur(${blur}px)` }} /> : <i>?</i>}</div>
          <div className="gr-cl">{clues.slice(0, clue).map((c, k) => <p key={k}>{k + 1}. {c}</p>)}</div>
          {!res && clue < 5 && <button className="gr-b" onClick={() => setClue(clue + 1)}>💡 Agla clue (points kam)</button>}
          <div className="gr-op">{cur.opts.map((o) => (
            <button key={o.code} disabled={!!res} className={res ? (o.code === p.code ? 'ok' : o.code === res.pick ? 'bad' : '') : ''} onClick={() => answer(o)}>{short(o.name)}</button>
          ))}</div>
          {res && <><p className="gr-s">{res.ok ? `✅ Sahi! +${res.pts} points` : `❌ Galat. Ye tha ${short(p.name)}`}</p><button className="gr-b gr-b2" onClick={next}>{round + 1 >= qs.length ? 'Result dekho' : 'Next →'}</button></>}
        </>
      )}
      {finished && (<><h2 className="gr-big">{score}/{qs.length * 5}</h2><p className="gr-s">{score >= 40 ? 'Ground Zero ke asli encyclopedia! 🔥' : score >= 25 ? 'Badhiya! Dost-yaaron ko jaante ho. 👏' : 'Thoda aur ground par aao bhai! 😄'}</p>{best > 0 && <p className="gr-s">🏅 Best: {best}</p>}<button className="gr-b gr-b2" onClick={start}>🔁 Phir se khelo</button></>)}
    </div>
  );
}

/* ---------- TIME MACHINE ---------- */
export function TimeMachine({ items, players }) {
  const ref = useRef(null);
  useEffect(() => {
    const els = ref.current ? ref.current.querySelectorAll('.tm-it') : [];
    if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.2 });
    els.forEach((e) => io.observe(e)); return () => io.disconnect();
  }, [items]);
  const yrs = items.length ? items[items.length - 1].y - items[0].y : 0;
  return (
    <div className="gr tm" ref={ref}>
      <style dangerouslySetInnerHTML={{ __html: CSS('#F5B820', '#FF6A00') + TM }} />
      <h1 className="gr-h">TIME <i>MACHINE</i></h1>
      <p className="gr-s">Ground Zero ki kahani, scroll karte jao.</p>
      <div className="tm-sum"><span><b>{players}</b>Players</span><span><b>{items.length}</b>Pal</span>{yrs > 0 && <span><b>{yrs}+</b>Saal</span>}</div>
      {items.length === 0 && <p className="muted">Abhi koi milestone nahi hai. Admin se add karo.</p>}
      <div className="tm-line">
        {items.map((it, k) => (
          <div key={k} className={`tm-it ${k % 2 ? 'r' : 'l'}`}>
            <div className="tm-y">{it.y}</div>
            <div className="tm-c"><small>{it.k}</small><h3>{it.t}</h3>{it.b && <p>{it.b}</p>}</div>
          </div>
        ))}
        {items.length > 0 && <div className="tm-end">AUR KAHANI ABHI JAARI HAI... 🔥</div>}
      </div>
    </div>
  );
}

const CSS = (a, b) => `
.gr{--a:${a};--b:${b};text-align:center;padding-bottom:3rem}
.gr-h{font-family:var(--font-head),Impact,sans-serif;font-weight:400;font-size:clamp(2.4rem,11vw,4rem);line-height:1;margin:.3rem 0;text-transform:uppercase;background:linear-gradient(180deg,#fff,var(--a) 55%,var(--b));-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 3px 0 rgba(0,0,0,.7)) drop-shadow(0 0 18px color-mix(in srgb,var(--a) 55%,transparent))}
.gr-h i{font-style:normal;font-family:var(--font-script),cursive;font-size:.6em}
.gr-s{opacity:.85;margin:.5rem 0}
.gr-in{width:100%;padding:.8rem 1rem;border-radius:12px;border:1px solid color-mix(in srgb,var(--a) 50%,#333);background:#0a0a0b;color:inherit;font:inherit;margin:.6rem 0}
.gr-chips{display:flex;flex-wrap:wrap;gap:.45rem;justify-content:center;margin-bottom:.8rem}
.gr-chips button,.gr-tog button,.gr-op button{font:inherit;font-weight:800;padding:.55rem .9rem;border-radius:999px;border:1px solid color-mix(in srgb,var(--a) 55%,#222);background:#111;color:#fff;cursor:pointer}
.gr-chips button.on,.gr-tog button.on{background:linear-gradient(135deg,var(--a),var(--b));color:#111;border-color:transparent}
.gr-tog{display:flex;gap:.5rem;justify-content:center;margin:.4rem 0 .8rem}
.gr-cv{width:100%;max-width:420px;height:auto;border-radius:18px;box-shadow:0 18px 40px -10px #000,0 0 40px -10px var(--a)}
.gr-row{display:flex;gap:.6rem;justify-content:center;flex-wrap:wrap;margin-top:.9rem}
.gr-b{font:inherit;font-weight:900;letter-spacing:.04em;padding:.8rem 1.2rem;border-radius:14px;border:1px solid var(--a);background:#111;color:#fff;cursor:pointer;margin:.4rem 0}
.gr-b2{background:linear-gradient(135deg,var(--a),var(--b));color:#111;border-color:transparent;box-shadow:0 6px 0 rgba(0,0,0,.5),0 0 22px -4px var(--a)}
.gr-top{display:flex;justify-content:space-between;font-weight:800;margin:.5rem 0}
.gr-ph{width:220px;height:220px;margin:.4rem auto;border-radius:50%;overflow:hidden;border:4px solid var(--a);box-shadow:0 0 30px -6px var(--a);background:#111;display:grid;place-items:center}
.gr-ph img{width:100%;height:100%;object-fit:cover;object-position:50% 20%;transition:filter .5s}
.gr-ph i{font:400 6rem var(--font-head),Impact,sans-serif;font-style:normal;opacity:.4}
.gr-cl{text-align:left;background:rgba(255,255,255,.05);border-left:4px solid var(--a);border-radius:10px;padding:.6rem .9rem;margin:.8rem 0}
.gr-cl p{margin:.25rem 0}
.gr-op{display:grid;grid-template-columns:1fr 1fr;gap:.6rem;margin:.8rem 0}
.gr-op button{border-radius:14px;padding:.85rem .5rem}
.gr-op button.ok{background:#16a34a;border-color:#16a34a}.gr-op button.bad{background:#b91c1c;border-color:#b91c1c}
.gr-big{font-family:var(--font-head),Impact,sans-serif;font-weight:400;font-size:5rem;margin:.5rem 0;color:var(--a);text-shadow:0 4px 0 #000}
`;
const TM = `
.tm-sum{display:flex;justify-content:center;gap:.7rem;margin:1rem 0 2rem}
.tm-sum span{background:rgba(255,255,255,.06);border:1px solid color-mix(in srgb,var(--a) 40%,transparent);border-radius:14px;padding:.5rem 1rem;font-size:.8rem;font-weight:800;letter-spacing:.1em}
.tm-sum b{display:block;font-family:var(--font-head),Impact,sans-serif;font-weight:400;font-size:1.8rem;color:var(--a)}
.tm-line{position:relative;padding:1rem 0}
.tm-line:before{content:"";position:absolute;left:50%;top:0;bottom:0;width:4px;margin-left:-2px;background:linear-gradient(180deg,var(--a),var(--b),transparent);box-shadow:0 0 16px var(--a)}
.tm-it{position:relative;display:flex;align-items:center;margin:2.2rem 0;opacity:0;transform:translateY(40px) scale(.96);transition:all .8s cubic-bezier(.2,.8,.2,1)}
.tm-it.in{opacity:1;transform:none}
.tm-it.l{flex-direction:row-reverse}
.tm-y,.tm-c{width:50%;box-sizing:border-box}
.tm-y{font-family:var(--font-head),Impact,sans-serif;font-size:clamp(2.4rem,12vw,4.4rem);line-height:1;padding:0 1rem;background:linear-gradient(180deg,#fff,var(--a) 60%,var(--b));-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 3px 0 #000)}
.tm-it.l .tm-y{text-align:left}.tm-it.r .tm-y{text-align:right}
.tm-c{text-align:left;padding:.8rem 1rem;background:linear-gradient(160deg,rgba(255,255,255,.08),rgba(255,255,255,.02));border:1px solid color-mix(in srgb,var(--a) 40%,transparent);border-radius:16px;box-shadow:0 12px 30px -12px #000}
.tm-c small{color:var(--a);font-weight:800;letter-spacing:.14em;font-size:.65rem}
.tm-c h3{margin:.15rem 0;font-size:1.05rem}
.tm-c p{margin:.2rem 0 0;opacity:.8;font-size:.88rem}
.tm-it:after{content:"";position:absolute;left:50%;top:50%;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;background:var(--a);box-shadow:0 0 0 5px #000,0 0 18px var(--a)}
.tm-end{text-align:center;font-family:var(--font-head),Impact,sans-serif;color:var(--a);margin-top:2rem;position:relative;background:#050505;padding:.6rem}
`;
