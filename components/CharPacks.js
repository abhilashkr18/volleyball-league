'use client';
import { useState } from 'react';
import { CHAR_CSS, Fx, CharCard } from '@/components/CharTags';
import { openCharPack, claimMilestone } from '@/app/arena/char-actions';

const RAR = {
  common: { name: 'COMMON', c: '#94a3b8', f: ['#64748b', '#cbd5e1'], w: 55 },
  rare: { name: 'RARE', c: '#38bdf8', f: ['#0284c7', '#7dd3fc'], w: 28 },
  epic: { name: 'EPIC', c: '#a855f7', f: ['#7e22ce', '#e9d5ff'], w: 12 },
  legendary: { name: 'LEGENDARY', c: '#facc15', f: ['#ff8a00', '#fff3a0'], w: 4 },
  mythic: { name: 'MYTHIC', c: '#f43f5e', f: ['#ff1744', '#ffd54a'], w: 1 },
};
const MILESTONES = [25, 50, 100, 150, 207];
const ERR = { done: 'Aaj ka pack khul chuka hai. Kal aana!', config: 'Setup adhura hai (admin ko batao).', db: 'Kuch gadbad hui, dobara try karo.', auth: 'Setup adhura hai (admin ko batao).' };

export default function CharPacks({ chars, init }) {
  const [owned, setOwned] = useState(init.owned || {});
  const [canOpen, setCanOpen] = useState(!init.last || init.last !== init.today);
  const [claimed, setClaimed] = useState(init.claimed || []);
  const [drop, setDrop] = useState(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ m: 0, name: '', phone: '' });
  const have = chars.filter((c) => owned[c.id]).length;
  const byId = Object.fromEntries(chars.map((c) => [c.id, c]));
  const open = async () => {
    if (!canOpen || busy) return;
    setBusy(true); setMsg('');
    try {
      const r = await openCharPack();
      if (r.ok) { setOwned(r.owned); setCanOpen(false); setDrop(r.drop.map((d) => ({ ...byId[d.id], isNew: d.isNew }))); }
      else { setMsg(ERR[r.e] || ERR.db); if (r.e === 'done') setCanOpen(false); }
    } catch { setMsg(ERR.db); }
    setBusy(false);
  };
  const share = async (c) => {
    const text = `Maine GZ Character Pack se ${c.e} ${c.name} (${RAR[c.tier].name}) nikala! 🔥 Ground Zero Muri`;
    try { if (navigator.share) await navigator.share({ text, url: location.origin + '/arena/characters' }); else { await navigator.clipboard.writeText(text + ' ' + location.origin + '/arena/characters'); setMsg('Copy ho gaya ✓'); } } catch {}
  };
  const claim = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      const r = await claimMilestone(form.m, form.name, form.phone);
      if (r.ok) { setClaimed([...claimed, form.m]); setForm({ m: 0, name: '', phone: '' }); setMsg('🎁 Claim ho gaya! Admin aapse contact karega.'); }
      else setMsg(r.e === 'phone' ? 'Phone number sahi likho (10 digit).' : r.e === 'name' ? 'Naam likho.' : r.e === 'notyet' ? 'Abhi itne characters nahi hue.' : ERR.db);
    } catch { setMsg(ERR.db); }
    setBusy(false);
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
.cp-form{display:grid;gap:.5rem;max-width:380px;margin:1rem auto;padding:1rem;border:2px solid #ffd54a;border-radius:12px;background:#0008}.cp-form input{padding:.6rem;border-radius:8px;border:1px solid #444;background:#0a0a0b;color:#fff;font:inherit}.cp-form button{padding:.7rem;font-weight:900;border:0;border-radius:8px;background:linear-gradient(135deg,#ff3d00,#ffb300);cursor:pointer}
.cp-t.lock{filter:grayscale(1) brightness(.5);border-style:dashed;box-shadow:none}
.cp-t.lock .e{filter:brightness(0)}
`}</style>
      <h1>🎭 Character Packs</h1>
      <p className="cp-sub">Roz ek free pack, 3 characters. Album: <b>{have} / {chars.length}</b></p>
      <div className="cp-bar"><i style={{ width: `${(have / chars.length) * 100}%` }} /></div>
      {!drop && (
        <button type="button" className="cp-pack" onClick={open} disabled={!canOpen || busy}>
          <span>🎁</span>{busy ? '...' : canOpen ? 'TAP TO OPEN' : 'KAL PHIR AANA'}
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
      {msg && !drop && <p className="cp-sub" style={{ color: '#ffd54a' }}>{msg}</p>}
      <section className="cp-ms">
        <h2><span>🎁 Gift Milestones</span><span>{have} / {chars.length}</span></h2>
        <div className="cp-g">
          {MILESTONES.map((m) => {
            const done = claimed.includes(m); const ok = have >= m;
            return (
              <div key={m} className={`cp-t${ok ? '' : ' lock'}`} style={{ '--c1': '#ffd54a' }}>
                <div className="e">{m === 207 ? '👑' : '🎁'}</div><div className="n">{m === 207 ? 'POORA ALBUM' : `${m} Characters`}</div>
                {done ? <div className="r" style={{ color: '#22c55e' }}>✅ CLAIMED</div>
                  : ok ? <button type="button" className="cp-sh" style={{ margin: '.4rem auto 0' }} onClick={() => setForm({ m, name: '', phone: '' })}>CLAIM</button>
                  : <div className="r">{m - have} aur chahiye</div>}
              </div>
            );
          })}
        </div>
        {form.m > 0 && (
          <form onSubmit={claim} className="cp-form">
            <b>{form.m} characters ka gift claim karo</b>
            <input required minLength={2} maxLength={60} placeholder="Aapka naam" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <input required inputMode="tel" placeholder="Phone number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <button type="submit" disabled={busy}>Claim bhejo</button>
          </form>
        )}
      </section>
      {unis.map((u) => {
        const list = chars.filter((c) => c.uni === u); const n = list.filter((c) => owned[c.id]).length;
        return (
          <section key={u}>
            <h2><span>{u}</span><span>{n === list.length ? '🔥 COMPLETE' : `${n} / ${list.length}`}</span></h2>
            <div className="cp-g">
              {list.map((c) => owned[c.id]
                ? <div key={c.id} className="cp-t" style={{ '--c1': RAR[c.tier].c }}><span className="x">x{owned[c.id]}</span><div className="e">{c.e}</div><div className="n">{c.name}</div><div className="r" style={{ color: RAR[c.tier].c }}>{RAR[c.tier].name}</div></div>
                : <div key={c.id} className="cp-t lock"><div className="e">{c.e}</div><div className="n">???</div><div className="r">{RAR[c.tier].name}</div></div>)}
            </div>
          </section>
        );
      })}
    </div>
  );
}
