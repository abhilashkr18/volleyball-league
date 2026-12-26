'use client';
import { useMemo, useState } from 'react';
import GzMap from '@/components/GzMap';

function parseLL(t) {
  const s = String(t || '');
  const pats = [/@(-?\d+\.\d+),(-?\d+\.\d+)/, /!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/, /[?&](?:q|ll|query)=(-?\d+\.\d+)(?:,|%2C)(-?\d+\.\d+)/, /^\s*(-?\d{1,2}\.\d+)\s*[, ]\s*(-?\d{1,3}\.\d+)\s*$/];
  for (const p of pats) { const m = s.match(p); if (m) { const lat = Number(m[1]), lng = Number(m[2]); if (Math.abs(lat) <= 90 && Math.abs(lng) <= 180) return { lat, lng }; } }
  return null;
}

export default function GzMapAdmin({ players, pins, save, hide, del }) {
  const [q, setQ] = useState('');
  const [code, setCode] = useState('');
  const [picked, setPicked] = useState(null);
  const [note, setNote] = useState('');
  const [paste, setPaste] = useState('');
  const [msg, setMsg] = useState('');
  const [fly, setFly] = useState(null);

  const pm = useMemo(() => new Map(players.map((p) => [p.code, p])), [players]);
  const have = useMemo(() => new Map(pins.map((p) => [p.code, p])), [pins]);
  const hits = useMemo(() => {
    const t = q.trim().toLowerCase();
    return t ? players.filter((p) => p.name.toLowerCase().includes(t) || p.code.toLowerCase().includes(t)).slice(0, 8) : [];
  }, [q, players]);
  const mapPins = pins.filter((p) => pm.has(p.code)).map((p) => ({ code: p.code, lat: p.lat, lng: p.lng, note: p.note || '', name: pm.get(p.code).name, photo: pm.get(p.code).photo }));

  function choose(p) {
    setCode(p.code); setQ(''); setMsg('');
    const h = have.get(p.code);
    if (h) { setPicked({ lat: h.lat, lng: h.lng }); setNote(h.note || ''); setFly({ lat: h.lat, lng: h.lng, zoom: 18, t: Date.now() }); }
    else { setPicked(null); setNote(''); }
  }
  function usePaste() {
    const r = parseLL(paste);
    if (!r) { setMsg('Ye link/number samajh nahi aaya. Google Maps ka lamba link (address bar wala) ya "23.3601, 85.8801" paste karo. Chhota maps.app.goo.gl link nahi chalega.'); return; }
    setPicked(r); setMsg('✅ Location mil gayi'); setFly({ ...r, zoom: 18, t: Date.now() });
  }

  const me = code ? pm.get(code) : null;
  return (
    <div className="ma">
      <div className="ma-card">
        <b>1️⃣ Player chuno</b>
        <input className="ma-in" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Naam ya GZM ID likho…" />
        {hits.map((p) => <button key={p.code} className="ma-hit" onClick={() => choose(p)}>{p.name} <small>{p.code}{have.has(p.code) ? ' · pin laga hai' : ''}</small></button>)}
        {me && <div className="ma-me">{me.photo ? <img src={me.photo} alt="" /> : null}<b>{me.name}</b><small>{me.code}</small></div>}
      </div>

      <div className="ma-card">
        <b>2️⃣ Ghar ki jagah batao</b>
        <p className="ma-s">Neeche map par ghar par <b>ek baar tap</b> karo (zoom karke satellite me ghar pehchano). Ya Google Maps ka link / coordinates yahan paste karo:</p>
        <div className="ma-r"><input className="ma-in" value={paste} onChange={(e) => setPaste(e.target.value)} placeholder="23.3601, 85.8801  ya Google Maps link" /><button className="ma-b" onClick={usePaste}>Lo</button></div>
        {msg && <p className="ma-s">{msg}</p>}
      </div>

      <GzMap pins={mapPins} mode="pick" picked={picked} onPick={(lat, lng) => { setPicked({ lat, lng }); setMsg(''); }} flyTo={fly} height="62vh" />

      <form action={save} className="ma-card">
        <b>3️⃣ Save karo</b>
        <input type="hidden" name="code" value={code} />
        <input type="hidden" name="lat" value={picked ? picked.lat : ''} />
        <input type="hidden" name="lng" value={picked ? picked.lng : ''} />
        <input className="ma-in" name="note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Chhota note (jaise: Muri Bazaar ke paas) – optional" maxLength={80} />
        <p className="ma-s">{me ? <>Player: <b>{me.name}</b></> : 'Pehle player chuno'} · {picked ? `📍 ${picked.lat}, ${picked.lng}` : 'Map par jagah chuno'}</p>
        <button className="ma-b big" disabled={!code || !picked}>📍 Pin lagao / badlo</button>
        <p className="ma-s">⚠️ Pin public map par sabko dikhega. Sirf unhi players ka lagao jinhone ok bola ho.</p>
      </form>

      <div className="ma-card">
        <b>📋 Lage hue pins ({pins.length})</b>
        {pins.length === 0 && <p className="ma-s">Abhi koi pin nahi.</p>}
        {pins.map((p) => (
          <div key={p.code} className="ma-li">
            <span className="ma-nm">{pm.get(p.code)?.name || p.code}{!p.visible && <em> (chhupa)</em>}</span>
            <button className="ma-b" onClick={() => { choose(pm.get(p.code) || { code: p.code }); }}>Dekho</button>
            <form action={hide}><input type="hidden" name="code" value={p.code} /><input type="hidden" name="to" value={p.visible ? '0' : '1'} /><button className="ma-b">{p.visible ? 'Chhupao' : 'Dikhao'}</button></form>
            <form action={del}><input type="hidden" name="code" value={p.code} /><button className="ma-b d">Hatao</button></form>
          </div>
        ))}
      </div>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
    </div>
  );
}

const CSS = `
.ma{display:grid;gap:.8rem}
.ma-card{padding:.9rem;border-radius:16px;border:2px solid #0e7490;background:#06222e;display:grid;gap:.5rem}
.ma-in{width:100%;padding:.65rem .8rem;border-radius:12px;border:2px solid #155e75;background:#04121a;color:#fff;font-size:1rem}
.ma-hit{text-align:left;padding:.55rem .7rem;border-radius:10px;border:2px solid #155e75;background:#0a2f3d;color:#fff;font-weight:800;cursor:pointer}
.ma-hit small{color:#7dd3fc;font-weight:500}
.ma-me{display:flex;align-items:center;gap:.6rem}.ma-me img{width:44px;height:44px;border-radius:50%;object-fit:cover;border:2px solid #22D3EE}
.ma-me small,.ma-s{color:#a5f3fc;font-size:.82rem;margin:0}
.ma-r{display:flex;gap:.5rem}
.ma-b{padding:.5rem .9rem;border-radius:10px;border:2px solid #22D3EE;background:#0e7490;color:#fff;font-weight:900;cursor:pointer}
.ma-b.d{border-color:#f87171;background:#450a0a}
.ma-b.big{padding:.8rem;font-size:1.05rem}
.ma-b:disabled{opacity:.45}
.ma-li{display:flex;align-items:center;gap:.4rem;flex-wrap:wrap;padding:.4rem 0;border-top:1px solid #155e75}
.ma-nm{flex:1;min-width:8rem;font-weight:800}.ma-nm em{color:#fbbf24;font-weight:500}
`;
