'use client';
import { useEffect, useMemo, useRef, useState } from 'react';

const short = (n) => n.replace(/\s*\(.*?\)\s*/g, ' ').trim();
const first = (n) => short(n).split(' ')[0];
const pick = (a, i) => a[((i % a.length) + a.length) % a.length];
const shuffle = (a) => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const num = (s) => parseInt(String(s).replace(/[^0-9]/g, ''), 10) || 0;
const getStat = (p, k) => { const x = p.stats.find((s) => s[0] === k); return x ? num(x[1]) : 0; };

/* ---------- ROAST & TOAST ---------- */
function lines(p, mode) {
  const n = first(p.name), m = getStat(p, 'MAT'), runs = getStat(p, 'RUNS'), w = getStat(p, 'WKTS'), g = getStat(p, 'GOALS'), a = getStat(p, 'ASSISTS'), vb = getStat(p, 'VB WINS'), mom = getStat(p, 'MOM'), kpl = getStat(p, 'KPL');
  const out = [];
  const add = (c, ...t) => { if (c) out.push(...t); };
  if (mode === 'roast') {
    add(true, `${n} ka card dekh ke lagta hai stats nahi, attendance register hai.`, `${n} ki entry ke baad ground ka paani bhi bolta hai: "ab to chai le aao."`, `${n} bolta bahut hai, scoreboard bas muskura ke dekhta rehta hai.`);
    add(p.rar === 'bronze', `Bronze card? ${n}, tumhara card dekh ke printer bhi sharma gaya.`, `${n} ko pack me dekh ke log bolte hain: "arre ye bhi hai kya?"`);
    add(p.rar === 'icon', `${n} Icon hai, par ego us se bhi bada Icon hai.`, `${n} khud ko legend bolta hai, aur ye card bhi uski baat se sehmat hai. Dukh ki baat.`);
    add(m >= 100, `${m} matches khel liye ${n} ne, par form ab bhi guest appearance deti hai.`, `${m} matches ke baad bhi ${n} ko pitch ka rasta Google Maps se dhundna padta hai.`);
    add(m > 0 && m < 25, `Sirf ${m} matches me ${n} ne itna attitude le liya, jaise Virat ka bhai ho.`, `${n} ke ${m} matches: kam khela, zyada bola. Perfect commentator material.`);
    add(runs >= 500, `${runs} runs banaye ${n} ne, aur har run ke baad 10 minute ka celebration.`);
    add(runs > 0 && runs < 500, `${runs} runs me ${n} ne team ko itna impress kiya ki selector ne bola "next time dekhte hain".`);
    add(w >= 30, `${w} wickets, aur appeal itni zor se ki umpire ka kaan retire ho gaya.`);
    add(g > 0, `${g} goals, aur baaki sab ye soch ke nikle: "ye to ${n} ka din hai, hum bas audience hain."`);
    add(a >= 10, `${a} assists dene wala ${n}: khud goal marne ka dum nahi, to doosron ko hero bana deta hai.`);
    add(vb > 0, `${n} volleyball me ${vb} jeet ka dawa karta hai, net bhi gawah nahi dene aaya.`);
    add(p.sports.length >= 3, `${n} ${p.sports.length} sports khelta hai: kisi me pro nahi, par teeno me bahane pakke.`);
    add(kpl >= 3, `${n} ${kpl} KPL season khel gaya, aur auction me abhi bhi "main to sasta bik gaya" ka rona jaari hai.`);
  } else {
    add(true, `${n} jab ground me aata hai to team ka mood automatically upgrade ho jata hai.`, `${n} ko sirf stats se mat napo, ye dost aisa hai jo bina bole sabka match jeet leta hai.`, `${n}: jis team me hota hai, wahan WhatsApp group bhi active rehta hai.`);
    add(p.rar === 'icon', `${n} ICON hai, kyunki Ground Zero ke itihas me kuch log nahi, kuch naam likhe jaate hain.`, `Icon card ka asli maalik: ${n}. Baaki sab sirf pack me hain.`);
    add(p.rar === 'gold', `Gold card yun hi nahi mila ${n} ko, har match me mehnat chamakti hai.`);
    add(m >= 100, `${m} matches! ${n} ne Ground Zero ko apna ghar bana liya hai.`);
    add(runs >= 500, `${runs} runs ka ye ambaar ${n} ki mehnat ka saboot hai. Salute!`);
    add(w >= 30, `${w} wickets: ${n} ki gend aati hai to batsman ke chehre pe tension chhap jata hai.`);
    add(g > 0, `${g} goals ke saath ${n} ne saabit kiya ki ground sirf dekhne ke liye nahi, jeetne ke liye hota hai.`);
    add(a >= 10, `${a} assists: ${n} sirf khilaadi nahi, asli team man hai.`);
    add(vb > 0, `${n} ne volleyball me ${vb} baar jeet ka jhanda gaada. Net bhi salaam karta hai.`);
    add(mom > 0, `${mom} baar Man of the Match! ${n} pe sabki nazar hamesha tikti hai.`);
    add(kpl >= 3, `${kpl} KPL seasons, ${n} league ka asli yodha hai.`);
    add(p.sports.length >= 3, `${p.sports.length} sports me haath aazmane wala ${n}: sachcha all-rounder.`);
  }
  return out;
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
  ctx.fillStyle = '#fff'; ctx.font = '700 54px Barlow, Arial, sans-serif'; ctx.textAlign = 'center';
  wrap(ctx, `"${text}"`, W / 2, 920, 900, 70);
  ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.font = '700 34px Barlow, Arial, sans-serif'; ctx.fillText('GROUND ZERO MURI · GZ ARENA', W / 2, 1290);
}

export function Roast({ players }) {
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(null);
  const [mode, setMode] = useState('roast');
  const [i, setI] = useState(0);
  const cv = useRef(null);
  const list = useMemo(() => players.filter((p) => !q || p.name.toLowerCase().includes(q.toLowerCase())).slice(0, 12), [players, q]);
  const opts = useMemo(() => (sel ? lines(sel, mode) : []), [sel, mode]);
  const text = opts.length ? pick(opts, i) : '';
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
      <div className="gr-chips">{list.map((p) => <button key={p.code} className={sel?.code === p.code ? 'on' : ''} onClick={() => { setSel(p); setI(Math.floor(Math.random() * 50)); }}>{first(p.name)}</button>)}</div>
      {sel && (
        <>
          <div className="gr-tog"><button className={mode === 'roast' ? 'on' : ''} onClick={() => { setMode('roast'); setI(0); }}>🔥 Roast</button><button className={mode === 'toast' ? 'on' : ''} onClick={() => { setMode('toast'); setI(0); }}>🏆 Toast</button></div>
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
          <div className="gr-ph">{p.photo ? <img src={p.photo} alt="" style={{ filter: `blur(${blur}px)` }} /> : <i>?</i>}</div>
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
