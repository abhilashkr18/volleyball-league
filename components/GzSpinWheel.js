'use client';
import { useEffect, useMemo, useRef, useState } from 'react';

const RC = { common: '#22D3EE', rare: '#A78BFA', epic: '#F472B6', legend: '#FBBF24' };
const SEG = ['#3b0764', '#701a75', '#4c1d95', '#86198f'];
const MILES = [[3, '🥉', '3 Din'], [7, '🥈', '7 Din'], [14, '🥇', '14 Din'], [30, '🏆', '30 Din'], [60, '💎', '60 Din'], [100, '👑', '100 Din']];
const KEY = 'gz_spin_me';

function polar(cx, cy, r, deg) { const a = ((deg - 90) * Math.PI) / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }

export default function GzSpinWheel({ prizes, board }) {
  const [step, setStep] = useState('boot'); // boot | digits | pick | main
  const [two, setTwo] = useState('');
  const [list, setList] = useState([]);
  const [me, setMe] = useState(null);
  const [st, setSt] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [rot, setRot] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [won, setWon] = useState(null);
  const [left, setLeft] = useState('');
  const spun = useRef(0);

  const N = prizes.length;
  const seg = N ? 360 / N : 360;
  const byId = useMemo(() => Object.fromEntries(prizes.map((p) => [p.id, p])), [prizes]);

  async function api(body) {
    const r = await fetch('/api/gzspin', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || 'Kuch gadbad');
    return j;
  }
  async function enter(p) {
    setErr(''); setBusy(true);
    try {
      const s = await api({ a: 'state', code: p.code });
      setMe(p); setSt(s); setStep('main'); setList([]);
      try { localStorage.setItem(KEY, JSON.stringify(p)); } catch {}
    } catch (e) { setErr(e.message); }
    setBusy(false);
  }
  useEffect(() => {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch {}
    if (saved && saved.code) enter(saved).then(() => {}); else setStep('digits');
    // eslint-disable-next-line
  }, []);
  useEffect(() => {
    const t = () => {
      const now = Date.now() + 5.5 * 3600e3;
      const next = Math.floor(now / 864e5) * 864e5 + 864e5;
      const s = Math.max(0, Math.floor((next - now) / 1000));
      setLeft(`${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`);
    };
    t(); const id = setInterval(t, 1000); return () => clearInterval(id);
  }, []);

  async function find() {
    setErr(''); if (!/^\d{2}$/.test(two)) { setErr('2 digit daalo (jaise 52)'); return; }
    setBusy(true);
    try {
      const j = await api({ a: 'find', two });
      if (!j.list.length) setErr('Is number ka koi player nahi mila');
      else if (j.list.length === 1) await enter(j.list[0]);
      else { setList(j.list); setStep('pick'); }
    } catch (e) { setErr(e.message); }
    setBusy(false);
  }
  function other() { try { localStorage.removeItem(KEY); } catch {} setMe(null); setSt(null); setTwo(''); setWon(null); setStep('digits'); }

  async function spin() {
    if (busy || spinning || !me || st?.spunToday) return;
    setErr(''); setBusy(true); setWon(null);
    try {
      const j = await api({ a: 'spin', code: me.code });
      const idx = Math.max(0, prizes.findIndex((p) => p.id === j.prizeId));
      const isNew = !(st?.got || []).includes(j.prizeId);
      spun.current += 1;
      const target = 360 * (6 + spun.current * 2) - (idx + 0.5) * seg;
      setSpinning(true); setRot(target);
      setTimeout(() => { setSpinning(false); setSt(j); setWon(j.didSpin && byId[j.prizeId] ? { ...byId[j.prizeId], isNew } : null); }, 5300);
    } catch (e) { setErr(e.message); }
    setBusy(false);
  }

  const got = new Set(st?.got || []);
  const streak = st?.streak || 0;

  return (
    <div className="gs">
      {step === 'boot' && <p className="gs-mut">Ruko…</p>}

      {(step === 'digits' || step === 'pick') && (
        <div className="gs-card">
          <h2>🎡 Spin karne ke liye</h2>
          <p className="gs-mut">Apni GZM ID ke <b>last 2 digit</b> daalo. Jaise ID GZM-0000<b>52</b> hai to <b>52</b>.</p>
          <div className="gs-row">
            <input className="gs-in" inputMode="numeric" maxLength={2} value={two} placeholder="52" onChange={(e) => setTwo(e.target.value.replace(/\D/g, '').slice(0, 2))} onKeyDown={(e) => e.key === 'Enter' && find()} />
            <button className="gs-btn" onClick={find} disabled={busy}>{busy ? '…' : 'Dhundo'}</button>
          </div>
          {step === 'pick' && (
            <div className="gs-pick">
              <p className="gs-mut">Kai players mile. Apne ko chuno 👇</p>
              {list.map((p) => (
                <button key={p.code} className="gs-p" onClick={() => enter(p)}>
                  {p.photo ? <img src={p.photo} alt="" /> : <span className="gs-av">{(p.name || '?')[0]}</span>}
                  <span><b>{p.name}</b><small>{p.code}</small></span>
                </button>
              ))}
            </div>
          )}
          {err && <p className="gs-err">{err}</p>}
        </div>
      )}

      {step === 'main' && me && (
        <>
          <div className="gs-me">
            {me.photo ? <img src={me.photo} alt="" /> : <span className="gs-av">{(me.name || '?')[0]}</span>}
            <div><b>{me.name}</b><small>{me.code}</small></div>
            <button className="gs-link" onClick={other}>Koi aur?</button>
          </div>

          <div className="gs-streak">
            <div className="gs-flame">{streak > 0 ? '🔥' : '🧊'}</div>
            <div className="gs-sn">{streak}</div>
            <div className="gs-sl">DIN KI STREAK</div>
            <div className="gs-sm">Best: {st?.best || 0} din · Total spin: {st?.spins || 0}</div>
            {streak === 0 && <div className="gs-sm">Aaj spin karo, streak 1 se shuru hogi</div>}
          </div>

          <div className="gs-miles">
            {MILES.map(([d, e, t]) => (
              <div key={d} className={'gs-mi' + ((st?.best || 0) >= d ? ' on' : '')}><span>{e}</span><small>{t}</small></div>
            ))}
          </div>

          {N > 0 && (
            <div className="gs-wheelbox">
              <div className="gs-ptr">▼</div>
              <svg viewBox="0 0 300 300" className="gs-wheel" style={{ transform: `rotate(${rot}deg)`, transition: spinning ? 'transform 5.2s cubic-bezier(.12,.7,.1,1)' : 'none' }}>
                <circle cx="150" cy="150" r="148" fill="#1a0628" stroke="#F0ABFC" strokeWidth="4" />
                {prizes.map((p, i) => {
                  const a0 = i * seg, a1 = (i + 1) * seg;
                  const [x0, y0] = polar(150, 150, 140, a0), [x1, y1] = polar(150, 150, 140, a1);
                  const [tx, ty] = polar(150, 150, 100, a0 + seg / 2);
                  const big = seg > 180 ? 1 : 0;
                  return (
                    <g key={p.id}>
                      <path d={N === 1 ? 'M150 10 A140 140 0 1 1 149.9 10 Z' : `M150 150 L${x0} ${y0} A140 140 0 ${big} 1 ${x1} ${y1} Z`} fill={SEG[i % SEG.length]} stroke={RC[p.rarity] || '#22D3EE'} strokeWidth="2" />
                      <text x={tx} y={ty} fontSize={N > 10 ? 22 : 28} textAnchor="middle" dominantBaseline="central" transform={`rotate(${a0 + seg / 2} ${tx} ${ty})`}>{p.emoji}</text>
                    </g>
                  );
                })}
                <circle cx="150" cy="150" r="22" fill="#FBBF24" stroke="#fff" strokeWidth="3" />
                <text x="150" y="151" fontSize="13" fontWeight="900" textAnchor="middle" dominantBaseline="central" fill="#4a044e">GZ</text>
              </svg>
            </div>
          )}

          {st?.spunToday && !spinning ? (
            <div className="gs-done">✅ Aaj ka spin ho gaya<br /><small>Agla spin: <b>{left}</b> baad</small></div>
          ) : (
            <button className="gs-spin" onClick={spin} disabled={busy || spinning}>{spinning ? 'GHUUM RHA H…' : '🎡 SPIN KARO'}</button>
          )}
          {err && <p className="gs-err">{err}</p>}

          {won && !spinning && (
            <div className="gs-won" style={{ borderColor: RC[won.rarity] || '#22D3EE' }}>
              <div className="gs-we">{won.emoji}</div>
              <div className="gs-wt">{won.title}</div>
              <div className="gs-wr" style={{ color: RC[won.rarity] }}>{String(won.rarity).toUpperCase()} TITLE</div>
              <small>{won.isNew ? 'Nayi title collection me jud gayi ✅' : 'Ye title pehle se hai, streak badhti rahe 🔥'}</small>
            </div>
          )}

          <h3 className="gs-h">🎒 Meri Collection ({prizes.filter((p) => got.has(p.id)).length}/{N})</h3>
          <div className="gs-col">
            {prizes.map((p) => (
              <div key={p.id} className={'gs-c' + (got.has(p.id) ? ' on' : '')} style={got.has(p.id) ? { borderColor: RC[p.rarity] } : {}}>
                <span>{got.has(p.id) ? p.emoji : '❓'}</span><small>{got.has(p.id) ? p.title : '???'}</small>
              </div>
            ))}
          </div>
        </>
      )}

      <h3 className="gs-h">🏆 Streak Leaderboard</h3>
      {board.length === 0 ? <p className="gs-mut">Abhi kisi ne spin nahi kiya. Pehle tum bano!</p> : (
        <div className="gs-board">
          {board.map((b, i) => (
            <div key={b.code} className={'gs-bd' + (me && me.code === b.code ? ' me' : '')}>
              <span className="gs-rk">{i + 1}</span>
              {b.photo ? <img src={b.photo} alt="" /> : <span className="gs-av">{(b.name || '?')[0]}</span>}
              <b>{b.name}</b>
              <span className="gs-bs">🔥 {b.streak}<small> (best {b.best})</small></span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
