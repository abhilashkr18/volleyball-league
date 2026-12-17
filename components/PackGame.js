'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Avatar from '@/components/Avatar';
import Link from 'next/link';
import GzCard, { CARD_CSS, RAR_LABEL } from '@/components/GzCard';
import { openPack, exchangeDupes, claimGift } from '@/app/arena/actions';

const FX = { bronze: '#d99a5b', silver: '#dfe6f2', gold: '#FFD84D', icon: '#c77dff' };
export default function PackGame({ players, init, gifts, claims }) {
  const [owned, setOwned] = useState(init.cards || {});
  const [canOpen, setCanOpen] = useState(!!init.canOpen);
  const [bonus, setBonus] = useState(init.bonus || 0);
  const [view, setView] = useState('home');
  const [pack, setPack] = useState([]);
  const [fresh, setFresh] = useState({});
  const [qtys, setQtys] = useState({});
  const [idx, setIdx] = useState(0);
  const [flip, setFlip] = useState(false);
  const [fx, setFx] = useState(0);
  const [filter, setFilter] = useState('all');
  const [big, setBig] = useState(null);
  const [left, setLeft] = useState('');
  const [tilt, setTilt] = useState([0, 0]);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [myClaims, setMyClaims] = useState(claims || []);
  const [party, setParty] = useState(false);
  const stage = useRef(null);
  const byCode = useMemo(() => Object.fromEntries(players.map((p) => [p.code, p])), [players]);

  useEffect(() => {
    const t = setInterval(() => {
      const d = new Date(), end = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) - d;
      setLeft(`${String(Math.floor(end / 3600000)).padStart(2, '0')}:${String(Math.floor((end % 3600000) / 60000)).padStart(2, '0')}:${String(Math.floor((end % 60000) / 1000)).padStart(2, '0')}`);
      if (end < 1500) setCanOpen(true);
    }, 1000);
    return () => clearInterval(t);
  }, []);

  const counts = useMemo(() => {
    const c = { all: players.length, bronze: 0, silver: 0, gold: 0, icon: 0, own: 0, ownBy: { bronze: 0, silver: 0, gold: 0, icon: 0 } };
    players.forEach((p) => { c[p.rar]++; if (owned[p.code]) { c.own++; c.ownBy[p.rar]++; } });
    c.dup = players.reduce((a, p) => a + Math.max(0, (owned[p.code] || 0) - 1), 0);
    c.done = c.own === c.all && c.all > 0;
    return c;
  }, [players, owned]);

  useEffect(() => {
    if (!counts.done) return;
    try { if (localStorage.getItem('gz_done_seen') !== '1') { setParty(true); localStorage.setItem('gz_done_seen', '1'); } } catch {}
  }, [counts.done]);

  async function open(useBonus = false) {
    if (busy || (!useBonus && !canOpen) || (useBonus && bonus < 1)) return;
    setBusy(true); setErr('');
    const res = await openPack(useBonus);
    setBusy(false);
    if (!res || res.error || !res.picks) { setErr(res?.error || 'Kuch gadbad hui.'); if (res?.error && /khul chuka/i.test(res.error)) setCanOpen(false); return; }
    const cards = res.picks.map((x) => byCode[x.code]).filter(Boolean).sort((a, b) => a.rating - b.rating);
    const nf = {}, q = {}, next = { ...owned };
    res.picks.forEach((x) => { q[x.code] = x.qty; if (x.qty === 1) nf[x.code] = true; next[x.code] = x.qty; });
    setOwned(next); setQtys(q); setFresh(nf); setPack(cards); setIdx(0); setFlip(false);
    if (useBonus) setBonus((b) => b - 1); else setCanOpen(false);
    setView('tear');
    setTimeout(() => setView('reveal'), 1250);
  }
  async function exchange() {
    if (busy || counts.dup < 5) return;
    setBusy(true); setErr('');
    const res = await exchangeDupes();
    setBusy(false);
    if (!res || res.error) { setErr(res?.error || 'Kuch gadbad hui.'); return; }
    setBonus((b) => b + 1);
    setOwned((o) => {
      const n = { ...o }; let need = 5;
      Object.keys(n).sort((a, b) => n[b] - n[a] || (a < b ? -1 : 1)).forEach((k) => { if (need > 0 && n[k] > 1) { const t = Math.min(n[k] - 1, need); n[k] -= t; need -= t; } });
      return n;
    });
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

      <GiftBox gifts={gifts} counts={counts} claims={myClaims} onClaimed={(c) => setMyClaims((m) => [...m, c])} />
      {view === 'home' && (
        <section className="pg-home">
          <div className="pk-wrap" onPointerMove={move} onPointerLeave={() => setTilt([0, 0])}>
            <div className="pk" style={{ transform: `rotateX(${tilt[0]}deg) rotateY(${tilt[1]}deg)` }} onClick={() => open(false)}>
              <div className="pk-edge t" /><div className="pk-body"><b>GZ</b><small>ARENA</small><em>DAILY PACK</em><span>3 PLAYER CARDS</span><i /></div><div className="pk-edge" />
            </div>
          </div>
          {canOpen
            ? <button className="pg-cta" onClick={() => open(false)} disabled={busy}>{busy ? 'OPENING...' : "🎁 OPEN TODAY'S PACK"}</button>
            : <div className="pg-wait"><small>NEXT FREE PACK IN</small><b>{left || '--:--:--'}</b></div>}
          {bonus > 0 && <div><button className="pg-bonus" onClick={() => open(true)} disabled={busy}>⚡ OPEN BONUS PACK ({bonus})</button></div>}
          {err && <p className="pg-err">{err}</p>}
          <p className="pg-note">Roz ek free pack. Har pack mein 3 player cards. Rarity asli stats se aati hai.</p>
          <Exchange counts={counts} busy={busy} onGo={exchange} />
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
                {flip && !fresh[cur.code] && <b className="pg-dup">DUPLICATE x{qtys[cur.code] || owned[cur.code]}</b>}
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
          <Exchange counts={counts} busy={busy} onGo={exchange} />
          {err && <p className="pg-err">{err}</p>}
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

      {party && (
        <div className="pg-party" onClick={() => setParty(false)}>
          {Array.from({ length: 70 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 14) * 0.18}s`, background: ['#FFE27A', '#c77dff', '#38BDF8', '#22E58B', '#FF6A00', '#fff'][i % 6] }} />)}
          <div><span>🏆</span><h2>ALBUM COMPLETE!</h2><p>Tumne saare GZ cards collect kar liye. Neeche gift claim karo!</p><b>Tap to continue</b></div>
        </div>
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

function Exchange({ counts, busy, onGo }) {
  if (counts.dup < 1) return null;
  return (
    <div className="pg-ex">
      <span>♻ Duplicate cards: <b>{counts.dup}</b> (5 ke badle 1 bonus pack)</span>
      <button onClick={onGo} disabled={busy || counts.dup < 5}>Exchange</button>
    </div>
  );
}

function GiftBox({ gifts, counts, claims, onClaimed }) {
  const [f, setF] = useState({ name: '', code: '', phone: '' });
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  if (!gifts || !gifts.length) return null;
  const g = gifts[0];
  const mine = (claims || []).find((c) => String(c.gift_id) === String(g.id));
  const slotsLeft = g.max_winners ? Math.max(0, g.max_winners - g.taken) : null;
  async function submit(e) {
    e.preventDefault(); setBusy(true); setMsg('');
    const res = await claimGift(g.id, f.name, f.code, f.phone);
    setBusy(false);
    if (res?.ok) onClaimed({ id: res.id, gift_id: g.id, status: 'pending' });
    else setMsg(res?.error || 'Kuch gadbad hui.');
  }
  return (
    <section className="gb">
      <div className="gb-h">
        {g.image_url ? <Avatar thumb="md" src={g.image_url} alt="" /> : <span className="gb-e">🎁</span>}
        <div>
          <small>GROUND ZERO GIFT</small>
          <h3>{g.title}</h3>
          {g.description && <p>{g.description}</p>}
        </div>
      </div>
      <div className="gb-rule">Poora album complete karo aur ye gift jeeto! {slotsLeft !== null && <b>{slotsLeft > 0 ? `Sirf ${slotsLeft} gift bache hain` : 'Sabhi gifts claim ho chuke'}</b>}</div>
      <div className="gb-bar"><i style={{ width: `${counts.all ? (counts.own / counts.all) * 100 : 0}%` }} /><em>{counts.own} / {counts.all}</em></div>
      {mine ? (
        <div className="gb-ok">✅ Claim #{mine.id} mil gaya. Status: <b>{mine.status === 'delivered' ? 'Gift de diya gaya 🎉' : 'Management tumse contact karegi'}</b></div>
      ) : counts.done && slotsLeft !== 0 ? (
        <form className="gb-form" onSubmit={submit}>
          <b>🎉 Tum jeet gaye! Gift claim karo:</b>
          <input placeholder="Poora naam" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required maxLength={60} />
          <input placeholder="GZM ID (agar hai, jaise GZM-000001)" value={f.code} onChange={(e) => setF({ ...f, code: e.target.value })} maxLength={12} />
          <input placeholder="Phone number" inputMode="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} required maxLength={16} />
          <button disabled={busy}>{busy ? 'Sending...' : '🎁 CLAIM MY GIFT'}</button>
          {msg && <p className="pg-err">{msg}</p>}
        </form>
      ) : null}
    </section>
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

.pg-bonus{all:unset;cursor:pointer;margin-top:.7rem;padding:.6rem 1.4rem;border-radius:14px;font-family:var(--font-head),Impact,sans-serif;letter-spacing:.08em;color:#04170d;background:linear-gradient(180deg,#A7F8D2,#22E58B);border-bottom:5px solid #0b6b3f;box-shadow:0 0 18px rgba(34,229,139,.6)}
.pg-cta:disabled,.pg-bonus:disabled{opacity:.6}
.pg-err{color:#ff8fa3;font-weight:700;margin:.6rem 1rem}
.pg-ex{display:flex;gap:.6rem;align-items:center;justify-content:space-between;margin:.8rem 0;padding:.6rem .9rem;border-radius:14px;background:#0d0a18;border:1.5px dashed #6b2bd9;font-size:.9rem;text-align:left}
.pg-ex b{color:#c77dff}.pg-ex button{all:unset;cursor:pointer;flex:none;padding:.45rem .9rem;border-radius:10px;background:#c77dff;color:#1a0a2e;font-weight:800}.pg-ex button:disabled{opacity:.35;cursor:default}
.gb{margin:0 0 1.2rem;padding:1rem;border-radius:22px;border:2px solid #F5B820;border-bottom:6px solid #8f6700;background:linear-gradient(160deg,#2a1d05,#0c0903 70%);box-shadow:0 0 30px rgba(245,184,32,.25)}
.gb-h{display:flex;gap:.9rem;align-items:center}
.gb-h img{width:84px;height:84px;object-fit:cover;border-radius:14px;border:2px solid #FFE27A}
.gb-e{font-size:3.4rem;width:84px;text-align:center}
.gb-h small{letter-spacing:.35em;color:#F5B820;font-weight:800;font-size:.65rem}
.gb-h h3{font-family:var(--font-head),Impact,sans-serif;font-weight:400;font-size:1.7rem;margin:.1rem 0;color:#fff;text-shadow:0 3px 0 #6b4c00;text-transform:uppercase}
.gb-h p{margin:0;color:#d8c89a;font-size:.9rem}
.gb-rule{margin:.8rem 0 .5rem;color:#e9dca8;font-size:.92rem}.gb-rule b{color:#FFE27A;margin-left:.3rem}
.gb-bar{position:relative;height:22px;border-radius:99px;background:#000;border:2px solid #3a2b08;overflow:hidden}
.gb-bar i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(90deg,#FFE27A,#F5B820);box-shadow:0 0 14px rgba(245,184,32,.8)}
.gb-bar em{position:absolute;inset:0;display:grid;place-items:center;font-style:normal;font-weight:900;font-size:.8rem;color:#fff;text-shadow:0 1px 3px #000}
.gb-ok{margin-top:.8rem;padding:.7rem .9rem;border-radius:12px;background:rgba(34,229,139,.12);border:1.5px solid #22E58B;color:#cffff0}
.gb-form{display:flex;flex-direction:column;gap:.5rem;margin-top:.9rem}
.gb-form b{color:#FFE27A}
.gb-form input{font:inherit;padding:.65rem .8rem;border-radius:10px;border:1.5px solid #6b4c00;background:#0a0804;color:#fff}
.gb-form button{all:unset;cursor:pointer;text-align:center;padding:.8rem;border-radius:14px;font-family:var(--font-head),Impact,sans-serif;font-size:1.25rem;letter-spacing:.08em;color:#1a1200;background:linear-gradient(180deg,#FFE27A,#F5B820 60%,#C98A00);border-bottom:5px solid #8f6700;box-shadow:0 0 22px rgba(245,184,32,.6)}
.pg-party{position:fixed;inset:0;z-index:10000;background:rgba(5,2,15,.88);display:grid;place-items:center;text-align:center;overflow:hidden;padding:1rem}
.pg-party i{position:absolute;top:-20px;width:10px;height:18px;border-radius:2px;animation:conf 3.2s linear infinite}
@keyframes conf{to{transform:translateY(110vh) rotate(720deg)}}
.pg-party div{position:relative}.pg-party span{font-size:5rem;display:block;animation:pop .6s}
.pg-party h2{font-family:var(--font-head),Impact,sans-serif;font-weight:400;font-size:2.6rem;margin:.3rem 0;color:#FFE27A;text-shadow:0 4px 0 #6b4c00,0 0 30px rgba(245,184,32,.8)}
.pg-party p{color:#e9dca8;max-width:300px;margin:0 auto 1rem}.pg-party b{letter-spacing:.3em;font-size:.75rem;color:#b9a8ff}
`;
