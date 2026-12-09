'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import GzCard, { CARD_CSS, RAR_LABEL } from '@/components/GzCard';

const W = { bronze: 50, silver: 30, gold: 16, icon: 4 };
const FX = { bronze: '#d99a5b', silver: '#dfe6f2', gold: '#FFD84D', icon: '#c77dff' };
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const load = () => { try { return JSON.parse(localStorage.getItem('gz_cards') || '{}'); } catch { return {}; } };
const lastDay = () => { try { return localStorage.getItem('gz_pack_day') || ''; } catch { return ''; } };

function drawPack(players, owned) {
  const by = { bronze: [], silver: [], gold: [], icon: [] };
  players.forEach((p) => by[p.rar].push(p));
  const rollRar = () => {
    const ok = Object.keys(W).filter((r) => by[r].length);
    let t = ok.reduce((a, r) => a + W[r], 0), x = Math.random() * t;
    for (const r of ok) { if ((x -= W[r]) < 0) return r; }
    return ok[0];
  };
  const pick = (rar, taken) => {
    const pool = by[rar].filter((p) => !taken.has(p.code));
    const base = pool.length ? pool : players.filter((p) => !taken.has(p.code));
    let c = base[Math.floor(Math.random() * base.length)];
    if (owned[c.code] && Math.random() < 0.4) { const fresh = base.filter((p) => !owned[p.code]); if (fresh.length) c = fresh[Math.floor(Math.random() * fresh.length)]; }
    return c;
  };
  const taken = new Set(), out = [];
  for (let i = 0; i < 3; i++) { let rar = rollRar(); if (i === 2 && out.every((c) => c.rar === 'bronze') && rar === 'bronze' && by.silver.length) rar = 'silver'; const c = pick(rar, taken); taken.add(c.code); out.push(c); }
  return out.sort((a, b) => a.rating - b.rating);
}

export default function PackGame({ players }) {
  const [owned, setOwned] = useState({});
  const [ready, setReady] = useState(false);
  const [canOpen, setCanOpen] = useState(false);
  const [view, setView] = useState('home');
  const [pack, setPack] = useState([]);
  const [fresh, setFresh] = useState({});
  const [idx, setIdx] = useState(0);
  const [flip, setFlip] = useState(false);
  const [fx, setFx] = useState(0);
  const [filter, setFilter] = useState('all');
  const [big, setBig] = useState(null);
  const [left, setLeft] = useState('');
  const [tilt, setTilt] = useState([0, 0]);
  const stage = useRef(null);

  useEffect(() => { setOwned(load()); setCanOpen(lastDay() !== today()); setReady(true); }, []);
  useEffect(() => {
    const t = setInterval(() => {
      const d = new Date(), end = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) - d;
      setLeft(`${String(Math.floor(end / 3600000)).padStart(2, '0')}:${String(Math.floor((end % 3600000) / 60000)).padStart(2, '0')}:${String(Math.floor((end % 60000) / 1000)).padStart(2, '0')}`);
      if (lastDay() !== today()) setCanOpen(true);
    }, 1000);
    return () => clearInterval(t);
  }, []);

  const counts = useMemo(() => {
    const c = { all: players.length, bronze: 0, silver: 0, gold: 0, icon: 0, own: 0, ownBy: { bronze: 0, silver: 0, gold: 0, icon: 0 } };
    players.forEach((p) => { c[p.rar]++; if (owned[p.code]) { c.own++; c.ownBy[p.rar]++; } });
    return c;
  }, [players, owned]);

  function open() {
    if (!canOpen || !players.length) return;
    const cards = drawPack(players, owned);
    const nf = {}; cards.forEach((c) => { if (!owned[c.code]) nf[c.code] = true; });
    const next = { ...owned }; cards.forEach((c) => { next[c.code] = (next[c.code] || 0) + 1; });
    try { localStorage.setItem('gz_cards', JSON.stringify(next)); localStorage.setItem('gz_pack_day', today()); } catch {}
    setOwned(next); setCanOpen(false); setPack(cards); setFresh(nf); setIdx(0); setFlip(false);
    setView('tear');
    setTimeout(() => setView('reveal'), 1250);
  }
  function tap() {
    const c = pack[idx];
    if (!flip) {
      setFlip(true); setFx((x) => x + 1);
      if ((c.rar === 'gold' || c.rar === 'icon') && stage.current) { stage.current.classList.remove('shake'); void stage.current.offsetWidth; stage.current.classList.add('shake'); }
    } else if (idx < pack.length - 1) { setIdx(idx + 1); setFlip(false); }
    else setView('sum');
  }
  async function share() {
    const text = `Meri GZ Arena collection: ${counts.own}/${counts.all} cards, ${counts.ownBy.icon} Icon, ${counts.ownBy.gold} Gold! Tum bhi pack kholo 👇`;
    const url = `${location.origin}/arena/packs`;
    try { if (navigator.share) await navigator.share({ title: 'GZ Arena', text, url }); else { await navigator.clipboard.writeText(`${text} ${url}`); alert('Copied!'); } } catch {}
  }
  const move = (e) => { const r = e.currentTarget.getBoundingClientRect(); setTilt([(0.5 - (e.clientY - r.top) / r.height) * 18, ((e.clientX - r.left) / r.width - 0.5) * 22]); };
  const cur = pack[idx];
  const list = players.filter((p) => filter === 'all' || p.rar === filter);

  return (
    <div className="pg">
      <style dangerouslySetInnerHTML={{ __html: CARD_CSS + CSS }} />
      <div className="pg-tabs">
        <button className={view !== 'album' ? 'on' : ''} onClick={() => view === 'album' && setView('home')}>🎁 Open Pack</button>
        <button className={view === 'album' ? 'on' : ''} onClick={() => setView('album')}>📚 Album <small>{counts.own}/{counts.all}</small></button>
      </div>

      {view === 'home' && (
        <section className="pg-home">
          <div className="pk-wrap" onPointerMove={move} onPointerLeave={() => setTilt([0, 0])}>
            <div className="pk" style={{ transform: `rotateX(${tilt[0]}deg) rotateY(${tilt[1]}deg)` }} onClick={open}>
              <div className="pk-edge t" /><div className="pk-body"><b>GZ</b><small>ARENA</small><em>DAILY PACK</em><span>3 PLAYER CARDS</span><i /></div><div className="pk-edge" />
            </div>
          </div>
          {ready && (canOpen
            ? <button className="pg-cta" onClick={open}>🎁 OPEN TODAY&apos;S PACK</button>
            : <div className="pg-wait"><small>NEXT FREE PACK IN</small><b>{left || '--:--:--'}</b></div>)}
          <p className="pg-note">Roz ek free pack. Har pack mein 3 player cards. Rarity asli stats se aati hai.</p>
          <div className="pg-prog"><div className="pg-bar"><i style={{ width: `${counts.all ? (counts.own / counts.all) * 100 : 0}%` }} /></div><span>{counts.own} / {counts.all} cards collected</span></div>
          <div className="pg-rar">{['icon', 'gold', 'silver', 'bronze'].map((r) => <span key={r} className={`rr-${r}`}><b>{counts.ownBy[r]}/{counts[r]}</b>{RAR_LABEL[r]}</span>)}</div>
        </section>
      )}

      {(view === 'tear' || view === 'reveal') && (
        <section className="pg-stage" ref={stage} onClick={view === 'reveal' ? tap : undefined}>
          {view === 'tear' && (
            <div className="pk-wrap"><div className="pk tear"><div className="pk-edge t" /><div className="pk-body"><b>GZ</b><small>ARENA</small><i /></div><div className="pk-edge" /></div><div className="pg-flash" style={{ '--fx': '#fff' }} /></div>
          )}
          {view === 'reveal' && cur && (
            <>
              <div className="pg-count">{idx + 1} / {pack.length}</div>
              <div className={`fl ${flip ? 'on' : ''}`}>
                <div className="fl-f fl-back"><GzCard back s={1.3} /></div>
                <div className={`fl-f fl-front ${flip && (cur.rar === 'icon' || cur.rar === 'gold') ? 'big-' + cur.rar : ''}`}><GzCard p={cur} s={1.3} /></div>
              </div>
              <div className="pg-hint">
                {!flip && 'TAP TO REVEAL'}
                {flip && fresh[cur.code] && <b className="pg-new">NEW!</b>}
                {flip && !fresh[cur.code] && <b className="pg-dup">DUPLICATE x{owned[cur.code]}</b>}
              </div>
              {flip && (cur.rar === 'icon' || cur.rar === 'gold') && <div className={`pg-ban b-${cur.rar}`}>{cur.rar === 'icon' ? '💀 ICON WALKOUT! 💀' : '⭐ GOLD PULL! ⭐'}</div>}
              {flip && <div className="pg-next">{idx < pack.length - 1 ? 'Next card →' : 'See all cards →'}</div>}
              {fx > 0 && flip && <div key={fx} className="pg-flash" style={{ '--fx': FX[cur.rar] }} />}
            </>
          )}
        </section>
      )}

      {view === 'sum' && (
        <section className="pg-sum">
          <h2>Aaj ka pack</h2>
          <div className="pg-row">{pack.map((c) => <div key={c.code} className="pg-pop"><GzCard p={c} s={0.5} />{fresh[c.code] && <em>NEW</em>}</div>)}</div>
          <p className="pg-note">{counts.own} / {counts.all} cards collected. Kal naya free pack milega!</p>
          <div className="pg-btns"><button onClick={() => setView('album')}>📚 Open album</button><button onClick={share}>📤 Share</button><button onClick={() => setView('home')}>← Back</button></div>
        </section>
      )}

      {view === 'album' && (
        <section className="pg-album">
          <div className="pg-prog"><div className="pg-bar"><i style={{ width: `${counts.all ? (counts.own / counts.all) * 100 : 0}%` }} /></div><span>{counts.own} / {counts.all} collected</span></div>
          <div className="pg-chips">
            {[['all', 'All', '#fff'], ['icon', 'Icon', '#c77dff'], ['gold', 'Gold', '#F5B820'], ['silver', 'Silver', '#cfd6e4'], ['bronze', 'Bronze', '#d99a5b']].map(([k, l, c]) => (
              <button key={k} className={filter === k ? 'on' : ''} style={{ '--c': c }} onClick={() => setFilter(k)}>{l}</button>
            ))}
          </div>
          <div className="pg-grid">
            {list.map((p) => owned[p.code]
              ? <div key={p.code} className="pg-it" onClick={() => setBig(p)}><GzCard p={p} s={0.54} />{owned[p.code] > 1 && <em>x{owned[p.code]}</em>}</div>
              : <div key={p.code} className="pg-it"><GzCard locked s={0.54} /></div>)}
          </div>
          <p className="pg-note">Cards is device mein save hote hain. Naya phone ya browser = nayi collection.</p>
        </section>
      )}

      {big && (
        <div className="pg-modal" onClick={() => setBig(null)}>
          <div onClick={(e) => e.stopPropagation()}>
            <GzCard p={big} s={1.3} />
            <p><Link href={`/players/${big.code}`}>View {big.name} profile →</Link></p>
            <button onClick={() => setBig(null)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}

const CSS = `
.pg{max-width:520px;margin:0 auto;padding-bottom:2rem}
.pg-tabs{display:flex;gap:.5rem;justify-content:center;margin:.2rem 0 1.2rem}
.pg-tabs button{all:unset;cursor:pointer;padding:.6rem 1.2rem;border-radius:14px;font-family:var(--font-head),Impact,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#c77dff;border:2px solid #c77dff;border-bottom-width:5px;background:#0d0a18}
.pg-tabs button.on{background:linear-gradient(180deg,#e0b8ff,#c77dff);color:#1a0a2e;box-shadow:0 0 20px rgba(199,125,255,.7)}
.pg-tabs small{opacity:.8;font-family:var(--font-body),sans-serif}
.pg-home,.pg-sum{text-align:center}
.pk-wrap{perspective:900px;display:grid;place-items:center;padding:1rem 0 .6rem;position:relative}
.pk{position:relative;width:210px;height:310px;transform-style:preserve-3d;transition:transform .15s;cursor:pointer;filter:drop-shadow(0 28px 30px rgba(0,0,0,.75)) drop-shadow(0 0 30px rgba(199,125,255,.45));animation:pkf 3.5s ease-in-out infinite}
@keyframes pkf{50%{translate:0 -8px}}
.pk-edge{height:22px;background:linear-gradient(90deg,#9f6bff,#38BDF8,#9f6bff);-webkit-mask:conic-gradient(from -45deg at bottom,#0000,#000 1deg 89deg,#0000 90deg) 50%/14px 100%;mask:conic-gradient(from -45deg at bottom,#0000,#000 1deg 89deg,#0000 90deg) 50%/14px 100%}
.pk-edge.t{-webkit-mask:conic-gradient(from 135deg at top,#0000,#000 1deg 89deg,#0000 90deg) 50%/14px 100%;mask:conic-gradient(from 135deg at top,#0000,#000 1deg 89deg,#0000 90deg) 50%/14px 100%}
.pk-body{position:relative;height:266px;display:flex;flex-direction:column;align-items:center;justify-content:center;overflow:hidden;background:linear-gradient(135deg,#2b1263,#6b2bd9 35%,#c77dff 50%,#38BDF8 70%,#2b1263);background-size:220% 220%;animation:pkh 5s linear infinite;color:#fff}
@keyframes pkh{to{background-position:220% 220%}}
.pk-body b{font-family:var(--font-head),Impact,sans-serif;font-weight:400;font-size:5.4rem;line-height:.9;background:linear-gradient(180deg,#fff,#FFE27A 60%,#F5B820);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 4px 0 #000)}
.pk-body small{letter-spacing:.6em;font-weight:800;font-size:.8rem;margin-top:.2rem}
.pk-body em{font-style:normal;margin-top:1.4rem;padding:.25rem .8rem;border-radius:99px;background:#000a;border:1px solid #FFE27A;color:#FFE27A;font-weight:800;letter-spacing:.2em;font-size:.72rem}
.pk-body span{margin-top:.5rem;font-size:.65rem;letter-spacing:.25em;opacity:.85}
.pk-body i{position:absolute;inset:0;background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.5) 48%,transparent 62%);background-size:260% 100%;animation:gcsh 3.6s ease-in-out infinite;mix-blend-mode:overlay}
.pk.tear{animation:pkt 1.2s ease-in forwards;cursor:default}
.pk.tear .pk-edge.t{animation:pkt1 1.2s ease-in forwards}
@keyframes pkt{0%{transform:scale(1)}15%{transform:scale(1.07) rotate(-3deg)}30%{transform:scale(1.07) rotate(3deg)}45%{transform:scale(1.1) rotate(-2deg)}100%{transform:scale(1.5);opacity:0}}
@keyframes pkt1{0%,40%{transform:none}100%{transform:translate(60px,-220px) rotate(35deg);opacity:0}}
.pg-cta{all:unset;cursor:pointer;display:inline-block;margin-top:1rem;padding:.9rem 2rem;border-radius:16px;font-family:var(--font-head),Impact,sans-serif;font-size:1.4rem;letter-spacing:.08em;color:#1a1200;background:linear-gradient(180deg,#FFE27A,#F5B820 60%,#C98A00);border:2px solid #fff3b0;border-bottom:6px solid #8f6700;box-shadow:0 0 28px rgba(245,184,32,.6);animation:kplGlow 2.2s ease-in-out infinite}
.pg-wait{margin-top:1rem}.pg-wait small{display:block;letter-spacing:.3em;font-weight:800;font-size:.7rem;color:#b9a8ff}
.pg-wait b{font-family:var(--font-head),Impact,sans-serif;font-weight:400;font-size:2.6rem;color:#fff;text-shadow:0 3px 0 #6b2bd9,0 0 24px rgba(199,125,255,.7)}
.pg-note{color:#b9b2cf;font-size:.9rem;margin:.8rem 1rem}
.pg-prog{margin:1rem 0 .4rem;text-align:center}
.pg-bar{height:16px;border-radius:99px;background:#000;border:2px solid #2b2540;overflow:hidden;margin:0 1rem .4rem}
.pg-bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#c77dff,#38BDF8,#22E58B);box-shadow:0 0 16px rgba(199,125,255,.7);transition:width .8s}
.pg-prog span{font-weight:800;letter-spacing:.08em;font-size:.85rem}
.pg-rar{display:flex;justify-content:center;gap:.5rem;flex-wrap:wrap;margin-top:.6rem}
.pg-rar span{display:flex;flex-direction:column;min-width:74px;padding:.4rem .5rem;border-radius:12px;background:#0d0a18;border:2px solid;font-size:.65rem;letter-spacing:.14em;font-weight:800}
.pg-rar b{font-family:var(--font-head),Impact,sans-serif;font-weight:400;font-size:1.2rem;letter-spacing:.04em}
.rr-icon{border-color:#c77dff;color:#c77dff}.rr-gold{border-color:#F5B820;color:#F5B820}.rr-silver{border-color:#cfd6e4;color:#cfd6e4}.rr-bronze{border-color:#d99a5b;color:#d99a5b}
.pg-stage{position:relative;min-height:520px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1rem;text-align:center;cursor:pointer;-webkit-tap-highlight-color:transparent;overflow:hidden;border-radius:24px;background:radial-gradient(circle at 50% 40%,#2b1263,#07050f 70%)}
.pg-stage.shake{animation:shk .5s}
@keyframes shk{20%{transform:translate(-8px,4px)}40%{transform:translate(8px,-4px)}60%{transform:translate(-6px,-3px)}80%{transform:translate(5px,3px)}}
.pg-count{position:absolute;top:.8rem;right:1rem;font-weight:800;letter-spacing:.15em;color:#b9a8ff}
.fl{position:relative;width:260px;height:377px;perspective:1000px}
.fl-f{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;transition:transform .7s cubic-bezier(.3,1.3,.5,1)}
.fl-front{transform:rotateY(180deg)}
.fl.on .fl-back{transform:rotateY(-180deg)}.fl.on .fl-front{transform:rotateY(0)}
.fl .gc{position:absolute;left:0;top:0;transform-origin:0 0}
.big-icon .gc{box-shadow:0 0 60px 10px rgba(199,125,255,.8)}.big-gold .gc{box-shadow:0 0 50px 8px rgba(245,184,32,.8)}
.pg-hint{height:1.6rem;font-weight:800;letter-spacing:.3em;color:#b9a8ff;font-size:.8rem}
.pg-new,.pg-dup{display:inline-block;padding:.15rem .8rem;border-radius:99px;letter-spacing:.2em}
.pg-new{background:#22E58B;color:#04170d;animation:pop .4s}.pg-dup{background:#2b2540;color:#d4cbff}
@keyframes pop{from{transform:scale(.3)}to{transform:scale(1)}}
.pg-ban{position:absolute;top:1.2rem;left:0;right:0;font-family:var(--font-head),Impact,sans-serif;font-size:1.7rem;letter-spacing:.08em;animation:ban .6s cubic-bezier(.2,1.5,.4,1)}
.b-icon{color:#e0b8ff;text-shadow:0 0 22px #c77dff,0 3px 0 #000}.b-gold{color:#FFE27A;text-shadow:0 0 22px #F5B820,0 3px 0 #000}
@keyframes ban{from{transform:scale(2.4);opacity:0}to{transform:scale(1);opacity:1}}
.pg-next{position:absolute;bottom:1rem;left:0;right:0;font-weight:800;letter-spacing:.15em;color:#fff;opacity:.8;animation:wrh 1.6s infinite}
@keyframes wrh{50%{opacity:.3}}
.pg-flash{position:absolute;inset:0;background:radial-gradient(circle,var(--fx),transparent 65%);pointer-events:none;animation:fl .7s ease-out forwards}
@keyframes fl{0%{opacity:.95;transform:scale(.4)}100%{opacity:0;transform:scale(2.2)}}
.pg-sum h2{font-family:var(--font-head),Impact,sans-serif;font-weight:400;font-size:2.2rem;letter-spacing:.06em;text-transform:uppercase;margin:.2rem 0 1rem;text-shadow:0 3px 0 #6b2bd9}
.pg-row{display:flex;justify-content:center;gap:.5rem}
.pg-pop{position:relative;animation:pop .5s backwards}.pg-pop:nth-child(2){animation-delay:.15s}.pg-pop:nth-child(3){animation-delay:.3s}
.pg-pop em,.pg-it em{position:absolute;top:-6px;right:-4px;z-index:5;font-style:normal;font-weight:900;font-size:.62rem;padding:.12rem .45rem;border-radius:99px;background:#22E58B;color:#04170d;letter-spacing:.1em}
.pg-it em{background:#c77dff;color:#1a0a2e;font-size:.7rem}
.pg-btns{display:flex;gap:.5rem;justify-content:center;flex-wrap:wrap;margin-top:.8rem}
.pg-btns button,.pg-modal button{all:unset;cursor:pointer;padding:.65rem 1.1rem;border-radius:999px;background:#fff;color:#111;font-weight:800;box-shadow:0 4px 0 rgba(0,0,0,.4)}
.pg-chips{display:flex;gap:.4rem;justify-content:center;flex-wrap:wrap;margin:.6rem 0 1rem}
.pg-chips button{all:unset;cursor:pointer;padding:.4rem 1rem;border-radius:12px;font-family:var(--font-head),Impact,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--c);border:2px solid var(--c);border-bottom-width:4px;background:#0d0a18}
.pg-chips button.on{background:var(--c);color:#111;box-shadow:0 0 16px var(--c)}
.pg-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(108px,1fr));gap:.7rem .4rem;justify-items:center}
.pg-it{position:relative;width:calc(200px*.54);height:calc(290px*.54);cursor:pointer}
.pg-modal{position:fixed;inset:0;z-index:9999;background:rgba(3,0,10,.85);backdrop-filter:blur(8px);display:grid;place-items:center;text-align:center;overflow:auto;padding:1rem}
.pg-modal>div{display:flex;flex-direction:column;align-items:center;gap:.7rem}
.pg-modal .gc{margin-bottom:.4rem}.pg-modal a{color:#c9b8ff;font-weight:700}
`;
