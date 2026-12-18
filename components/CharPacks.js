'use client';
import { useEffect, useState } from 'react';
import { CHAR_CSS, Fx, CharCard } from '@/components/CharTags';

const KEY = 'gz_char_album_v1';
const RAR = {
  common: { name: 'COMMON', c: '#94a3b8', f: ['#64748b', '#cbd5e1'], w: 55 },
  rare: { name: 'RARE', c: '#38bdf8', f: ['#0284c7', '#7dd3fc'], w: 28 },
  epic: { name: 'EPIC', c: '#a855f7', f: ['#7e22ce', '#e9d5ff'], w: 12 },
  legendary: { name: 'LEGENDARY', c: '#facc15', f: ['#ff8a00', '#fff3a0'], w: 4 },
  mythic: { name: 'MYTHIC', c: '#f43f5e', f: ['#ff1744', '#ffd54a'], w: 1 },
};
const today = () => new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
const load = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || '{}'); return { owned: v.owned || {}, last: v.last || '' }; } catch { return { owned: {}, last: '' }; } };
const save = (s) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };

function roll(chars) {
  const by = {}; chars.forEach((c) => (by[c.tier] ||= []).push(c));
  const picks = [];
  for (let i = 0; i < 3; i++) {
    const keys = Object.keys(RAR).filter((k) => by[k]?.length);
    let r = Math.random() * keys.reduce((t, k) => t + RAR[k].w, 0); let k = keys[0];
    for (const x of keys) { r -= RAR[x].w; if (r <= 0) { k = x; break; } }
    let c; let guard = 0;
    do { c = by[k][Math.floor(Math.random() * by[k].length)]; guard++; } while (picks.some((p) => p.id === c.id) && guard < 20);
    picks.push(c);
  }
  return picks;
}

export default function CharPacks({ chars }) {
  const [st, setSt] = useState({ owned: {}, last: '' });
  const [ready, setReady] = useState(false);
  const [drop, setDrop] = useState(null);
  const [msg, setMsg] = useState('');
  useEffect(() => { setSt(load()); setReady(true); }, []);
  const can = ready && st.last !== today();
  const have = chars.filter((c) => st.owned[c.id]).length;
  const open = () => {
    if (!can) return;
    const picks = roll(chars);
    const owned = { ...st.owned }; picks.forEach((c) => { owned[c.id] = (owned[c.id] || 0) + 1; });
    const ns = { owned, last: today() };
    setSt(ns); save(ns); setDrop(picks.map((c) => ({ ...c, isNew: !st.owned[c.id] })));
  };
  const share = async (c) => {
    const text = `Maine GZ Character Pack se ${c.e} ${c.name} (${RAR[c.tier].name}) nikala! 🔥 Ground Zero Muri`;
    try { if (navigator.share) await navigator.share({ text, url: location.origin + '/arena/characters' }); else { await navigator.clipboard.writeText(text + ' ' + location.origin + '/arena/characters'); setMsg('Copy ho gaya ✓'); } } catch {}
  };
  const unis = [...new Set(chars.map((c) => c.uni))];
  return (
    <div className="cp">
      <style>{CHAR_CSS + `
.cp h1{text-align:center;letter-spacing:.12em;text-transform:uppercase;margin:.4rem 0;background:linear-gradient(90deg,#ff3d00,#ffd54a,#ff3d00);-webkit-background-clip:text;background-clip:text;color:transparent}
.cp-sub{text-align:center;opacity:.85}
.cp-pack{display:block;margin:1.6rem auto;width:210px;height:290px;border:0;cursor:pointer;border-radius:18px;position:relative;color:#fff;font-weight:900;letter-spacing:.12em;
 background:linear-gradient(160deg,#ff3d00,#7a1d00 55%,#220a00);box-shadow:0 0 40px #ff3d0088,inset 0 0 0 3px #ffd54a;animation:cpf 2.4s ease-in-out infinite alternate}
.cp-pack:disabled{filter:grayscale(.8);opacity:.5;animation:none;cursor:default}
.cp-pack span{display:block;font-size:4rem;margin-bottom:.4rem}
@keyframes cpf{from{transform:translateY(0) rotate(-1.5deg)}to{transform:translateY(-8px) rotate(1.5deg)}}
.cp-bar{height:14px;border-radius:7px;background:#ffffff14;overflow:hidden;max-width:420px;margin:.5rem auto 1rem}.cp-bar i{display:block;height:100%;background:linear-gradient(90deg,#ff3d00,#ffd54a)}
.cp-drop{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:2.4rem 1.2rem;padding:56px 0 20px;max-width:760px;margin:0 auto}
.cp-in{animation:cpin .7s cubic-bezier(.2,1.4,.4,1) both}
@keyframes cpin{from{opacity:0;transform:scale(.4) rotateY(90deg)}to{opacity:1;transform:none}}
.cp-r{text-align:center;font-weight:900;letter-spacing:.25em;font-size:.68rem;margin-bottom:34px}
.cp-new{display:inline-block;background:#22c55e;color:#000;padding:.05rem .4rem;border-radius:4px;margin-left:.4rem;letter-spacing:.1em}
.cp-sh{display:block;margin:1.4rem auto 0;border:0;background:#ffffff1c;color:#fff;border-radius:8px;padding:.35rem .8rem;cursor:pointer;font-weight:800}
.cp h2{margin:1.6rem 0 .6rem;font-size:.95rem;letter-spacing:.22em;text-transform:uppercase;border-bottom:2px solid #ffffff22;padding-bottom:.3rem;display:flex;justify-content:space-between}
.cp-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:.6rem}
.cp-t{--c1:#fff;padding:.6rem .5rem;border-radius:12px;border:2px solid var(--c1);text-align:center;background:linear-gradient(160deg,color-mix(in srgb,var(--c1) 28%,#000),#07070f 80%);box-shadow:0 0 14px color-mix(in srgb,var(--c1) 40%,transparent);position:relative}
.cp-t .e{font-size:1.7rem}.cp-t .n{font-weight:900;font-size:.76rem;text-transform:uppercase}.cp-t .r{font-size:.55rem;letter-spacing:.2em;font-weight:900;margin-top:.15rem}
.cp-t .x{position:absolute;top:4px;right:6px;font-size:.65rem;opacity:.8;font-weight:900}
.cp-t.lock{filter:grayscale(1) brightness(.5);border-style:dashed;box-shadow:none}
.cp-t.lock .e{filter:brightness(0)}
`}</style>
      <h1>🎭 Character Packs</h1>
      <p className="cp-sub">Roz ek free pack, 3 characters. Album: <b>{have} / {chars.length}</b></p>
      <div className="cp-bar"><i style={{ width: `${(have / chars.length) * 100}%` }} /></div>
      {!drop && (
        <button type="button" className="cp-pack" onClick={open} disabled={!can}>
          <span>🎁</span>{!ready ? '...' : can ? 'TAP TO OPEN' : 'KAL PHIR AANA'}
        </button>
      )}
      {drop && (
        <>
          <div className="cp-drop">
            {drop.map((c, i) => {
              const R = RAR[c.tier];
              return (
                <div key={c.id} className="cp-in" style={{ animationDelay: `${i * 0.55}s` }}>
                  <div className="cp-r" style={{ color: R.c }}>{R.name}{c.isNew && <span className="cp-new">NEW</span>}</div>
                  <Fx c={c} kind="sm" f={R.f}><CharCard c={{ ...c, reason: '' }} /></Fx>
                  <button type="button" className="cp-sh" onClick={() => share(c)}>📤 Share</button>
                </div>
              );
            })}
          </div>
          <p className="cp-sub">{msg || 'Kal naya pack milega. Album me dekho 👇'}</p>
          <p style={{ textAlign: 'center' }}><button type="button" className="cp-sh" style={{ display: 'inline-block' }} onClick={() => setDrop(null)}>Theek hai</button></p>
        </>
      )}
      {unis.map((u) => {
        const list = chars.filter((c) => c.uni === u); const n = list.filter((c) => st.owned[c.id]).length;
        return (
          <section key={u}>
            <h2><span>{u}</span><span>{n === list.length ? '🔥 COMPLETE' : `${n} / ${list.length}`}</span></h2>
            <div className="cp-g">
              {list.map((c) => st.owned[c.id]
                ? <div key={c.id} className="cp-t" style={{ '--c1': RAR[c.tier].c }}><span className="x">x{st.owned[c.id]}</span><div className="e">{c.e}</div><div className="n">{c.name}</div><div className="r" style={{ color: RAR[c.tier].c }}>{RAR[c.tier].name}</div></div>
                : <div key={c.id} className="cp-t lock"><div className="e">{c.e}</div><div className="n">???</div><div className="r">{RAR[c.tier].name}</div></div>)}
            </div>
          </section>
        );
      })}
    </div>
  );
}
