'use client';
import { useEffect, useState } from 'react';
import Avatar from '@/components/Avatar';
import Link from 'next/link';

const THEMES = [['#7C3AED', '#DB2777'], ['#F5B820', '#FF6A00'], ['#06B6D4', '#2563EB'], ['#10B981', '#065F46'], ['#EF4444', '#7C2D12'], ['#A855F7', '#F5B820']];

function Count({ to }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const t0 = performance.now(); let raf;
    const f = (t) => { const p = Math.min(1, (t - t0) / 1500); setV(Math.round(to * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return <>{v.toLocaleString('en-IN')}</>;
}

export default function Wrapped({ p, slides }) {
  const all = [{ kind: 'intro' }, ...slides, { kind: 'outro' }];
  const [i, setI] = useState(0);
  const [msg, setMsg] = useState('');
  const last = all.length - 1;
  const go = (d) => setI((x) => Math.max(0, Math.min(last, x + d)));

  useEffect(() => {
    if (i >= last) return;
    const t = setTimeout(() => setI((x) => Math.min(last, x + 1)), 6500);
    return () => clearTimeout(t);
  }, [i, last]);
  useEffect(() => {
    const k = (e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });

  async function share() {
    const url = `${location.origin}/players/${p.code}/wrapped`;
    try {
      if (navigator.share) await navigator.share({ title: `${p.name} · GZ Wrapped`, text: `Check my Ground Zero Muri story!`, url });
      else { await navigator.clipboard.writeText(url); setMsg('Link copied!'); }
    } catch {}
  }

  const s = all[i];
  const th = THEMES[i % THEMES.length];
  return (
    <div className="wr" style={{ '--a': th[0], '--b': th[1] }}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <i className="wr-blob b1" /><i className="wr-blob b2" /><i className="wr-grid" />
      <div className="wr-bars">{all.map((_, n) => <span key={n} className={n < i ? 'on' : n === i ? 'cur' : ''}><b key={i + '-' + n} /></span>)}</div>
      <Link className="wr-x" href={`/players/${p.code}`} aria-label="Close">✕</Link>
      <div className="wr-tap"><button onClick={() => go(-1)} aria-label="Previous" /><button onClick={() => go(1)} aria-label="Next" /></div>

      <div className="wr-stage" key={i}>
        {s.kind === 'intro' && (
          <>
            <small className="wr-k">GROUND ZERO MURI</small>
            {p.photo ? <div className="wr-ph"><Avatar thumb="md" src={p.photo} alt={p.name} /></div> : <div className="wr-ph"><div className="wr-ini">{p.name[0]}</div></div>}
            <h1 className="wr-t">GZ<br />Wrapped</h1>
            <p className="wr-l"><b>{p.name}</b>, ye hai teri Ground Zero kahani.</p>
            <span className="wr-hint">Tap to continue →</span>
          </>
        )}
        {s.kind === 'big' && (
          <>
            <small className="wr-k">{s.kicker}</small>
            <div className="wr-emo">{s.emoji}</div>
            <div className="wr-n">{typeof s.value === 'number' ? <Count to={s.value} /> : s.value}</div>
            {s.unit && <div className="wr-u">{s.unit}</div>}
            <p className="wr-l">{s.line}</p>
          </>
        )}
        {s.kind === 'trio' && (
          <>
            <small className="wr-k">{s.kicker}</small>
            <div className="wr-emo">{s.emoji}</div>
            <div className="wr-trio">
              {s.items.map(([l, v]) => (
                <div key={l}><div className="wr-n sm">{typeof v === 'number' ? <Count to={v} /> : v}</div><div className="wr-u">{l}</div></div>
              ))}
            </div>
            <p className="wr-l">{s.line}</p>
          </>
        )}
        {s.kind === 'outro' && (
          <>
            <small className="wr-k">YOUR GROUND ZERO STORY</small>
            <div className="wr-sum">
              {p.photo ? <Avatar thumb="md" src={p.photo} alt="" /> : <div className="wr-ini2">{p.name[0]}</div>}
              <h2>{p.name}</h2>
              <em>{p.code}</em>
              <div className="wr-sg">{p.summary.map(([l, v]) => <div key={l}><b>{v}</b><span>{l}</span></div>)}</div>
              <div className="wr-tags">{p.sports.join(' • ')}</div>
            </div>
            <div className="wr-btns">
              <button onClick={share}>📤 Share</button>
              <Link href={`/players/${p.code}/card`}>🃏 My card</Link>
              <button onClick={() => setI(0)}>↺ Replay</button>
            </div>
            {msg && <p className="wr-l">{msg}</p>}
          </>
        )}
      </div>
    </div>
  );
}

const CSS = `
.wr{position:fixed;inset:0;z-index:9999;overflow:hidden;color:#fff;display:grid;place-items:center;background:linear-gradient(160deg,var(--a),#05050a 60%,var(--b));transition:background .6s;font-family:var(--font-body,Barlow),system-ui,sans-serif}
.wr-blob{position:absolute;width:70vmax;height:70vmax;border-radius:50%;filter:blur(70px);opacity:.45;animation:wrf 12s ease-in-out infinite alternate}
.wr-blob.b1{background:var(--a);top:-25vmax;left:-20vmax}.wr-blob.b2{background:var(--b);bottom:-30vmax;right:-20vmax;animation-delay:-6s}
@keyframes wrf{to{transform:translate(8vmax,6vmax) scale(1.15)}}
.wr-grid{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.05) 1px,transparent 1px);background-size:44px 44px;mask-image:radial-gradient(circle at 50% 45%,#000,transparent 75%)}
.wr-bars{position:absolute;top:12px;left:12px;right:60px;display:flex;gap:5px;z-index:5}
.wr-bars span{flex:1;height:4px;border-radius:4px;background:rgba(255,255,255,.25);overflow:hidden}
.wr-bars span b{display:block;height:100%;width:0;background:#fff}
.wr-bars span.on b{width:100%}.wr-bars span.cur b{animation:wrb 6.5s linear forwards}
.wr-bars span:last-child.cur b{animation:none;width:100%}
@keyframes wrb{to{width:100%}}
.wr-x{position:absolute;top:6px;right:12px;z-index:6;width:38px;height:38px;border-radius:50%;background:rgba(0,0,0,.4);display:grid;place-items:center;color:#fff;text-decoration:none;font-size:1.1rem}
.wr-tap{position:absolute;inset:0;display:grid;grid-template-columns:1fr 2fr;z-index:2}
.wr-tap button{all:unset;cursor:pointer}
.wr-stage{position:relative;z-index:3;width:100%;max-width:480px;padding:0 1.4rem;text-align:center;display:flex;flex-direction:column;align-items:center;gap:.5rem;pointer-events:none;animation:wrin .7s cubic-bezier(.2,1.2,.3,1)}
.wr-stage a,.wr-stage button{pointer-events:auto}
@keyframes wrin{from{opacity:0;transform:translateY(40px) scale(.94)}to{opacity:1;transform:none}}
.wr-k{letter-spacing:.45em;font-weight:800;font-size:.72rem;opacity:.85}
.wr-t{font-family:var(--font-head,Anton),Impact,sans-serif;font-weight:400;font-size:clamp(4rem,20vw,7.5rem);line-height:.95;margin:.3rem 0;text-transform:uppercase;text-shadow:0 1px 0 #ddd,0 2px 0 #bbb,0 3px 0 #999,0 4px 0 #777,0 5px 0 #555,0 14px 30px rgba(0,0,0,.6)}
.wr-ph{width:min(60vw,230px);aspect-ratio:1;border-radius:50%;padding:6px;background:conic-gradient(from 0deg,#fff,var(--a),var(--b),#fff);animation:wrs 6s linear infinite;box-shadow:0 20px 60px rgba(0,0,0,.5)}
.wr-ph img,.wr-ini{width:100%;height:100%;border-radius:50%;object-fit:cover;display:block;background:#111;animation:wrs 6s linear infinite reverse}
.wr-ini{display:grid;place-items:center;font:400 6rem var(--font-head,Anton),Impact}
@keyframes wrs{to{transform:rotate(360deg)}}
.wr-emo{font-size:3.4rem;filter:drop-shadow(0 8px 14px rgba(0,0,0,.5));animation:wrb2 2.4s ease-in-out infinite}
@keyframes wrb2{50%{transform:translateY(-10px) scale(1.08)}}
.wr-n{font-family:var(--font-head,Anton),Impact,sans-serif;font-size:clamp(4.2rem,24vw,8.5rem);line-height:1;text-shadow:0 1px 0 #ddd,0 2px 0 #bbb,0 3px 0 #999,0 4px 0 #777,0 5px 0 #555,0 6px 0 #333,0 16px 30px rgba(0,0,0,.6)}
.wr-n.sm{font-size:clamp(2.4rem,12vw,4rem);text-shadow:0 1px 0 #ccc,0 2px 0 #999,0 3px 0 #666,0 8px 16px rgba(0,0,0,.6)}
.wr-u{margin-top:.7rem;letter-spacing:.3em;font-weight:800;text-transform:uppercase;font-size:.85rem;opacity:.9}
.wr-trio{display:grid;gap:1.5rem;width:100%}
.wr-l{font-size:1.15rem;line-height:1.4;max-width:380px;opacity:.95;margin:.4rem 0 0;text-shadow:0 2px 8px rgba(0,0,0,.5)}
.wr-hint{margin-top:1rem;font-size:.8rem;letter-spacing:.2em;opacity:.7;animation:wrh 1.6s infinite}
@keyframes wrh{50%{opacity:.25}}
.wr-sum{width:100%;padding:1.2rem 1rem;border-radius:24px;background:linear-gradient(160deg,rgba(255,255,255,.22),rgba(255,255,255,.06));border:1px solid rgba(255,255,255,.4);backdrop-filter:blur(14px);box-shadow:0 24px 60px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.5)}
.wr-sum img,.wr-ini2{width:96px;height:96px;border-radius:50%;object-fit:cover;border:3px solid #fff;margin:0 auto;display:grid;place-items:center;background:#111;font:400 3rem var(--font-head,Anton),Impact}
.wr-sum h2{font-family:var(--font-head,Anton),Impact,sans-serif;font-weight:400;font-size:2rem;margin:.5rem 0 0;text-transform:uppercase}
.wr-sum em{font-style:normal;opacity:.8;font-size:.8rem;letter-spacing:.2em}
.wr-sg{display:grid;grid-template-columns:repeat(3,1fr);gap:.6rem;margin:.9rem 0}
.wr-sg b{display:block;font-family:var(--font-head,Anton),Impact,sans-serif;font-weight:400;font-size:1.5rem}
.wr-sg span{font-size:.62rem;letter-spacing:.15em;text-transform:uppercase;opacity:.85}
.wr-tags{font-size:.78rem;letter-spacing:.25em;font-weight:800;text-transform:uppercase}
.wr-btns{display:flex;gap:.5rem;flex-wrap:wrap;justify-content:center;margin-top:.8rem}
.wr-btns button,.wr-btns a{all:unset;cursor:pointer;padding:.7rem 1.1rem;border-radius:999px;background:#fff;color:#111;font-weight:800;box-shadow:0 4px 0 rgba(0,0,0,.35)}
`;
