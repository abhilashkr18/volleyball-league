'use client';
import { useState } from 'react';

export default function OverlayBuilder({ origin, matches }) {
  const [pos, setPos] = useState('bottom');
  const [theme, setTheme] = useState('fire');
  const [scale, setScale] = useState('1');
  const [sponsor, setSponsor] = useState('');
  const [done, setDone] = useState('');
  const url = (id, preview) => {
    const q = new URLSearchParams();
    if (pos !== 'bottom') q.set('pos', pos);
    if (theme !== 'fire') q.set('theme', theme);
    if (scale !== '1') q.set('scale', scale);
    if (sponsor.trim()) q.set('sponsor', sponsor.trim());
    if (preview) q.set('preview', '1');
    const s = q.toString();
    return `${origin}/overlay/${id}${s ? `?${s}` : ''}`;
  };
  const copy = async (id) => { try { await navigator.clipboard.writeText(url(id)); setDone(id); setTimeout(() => setDone(''), 2000); } catch {} };
  const box = { padding: '.6rem', borderRadius: 8, border: '1px solid #444', background: '#0a0a0b', color: 'inherit', font: 'inherit' };
  return (
    <div>
      <div className="panel" style={{ display: 'grid', gap: '.6rem' }}>
        <b>Overlay ki settings</b>
        <label>Kahan dikhe<select style={box} value={pos} onChange={(e) => setPos(e.target.value)}><option value="bottom">Neeche (bottom-left)</option><option value="top">Upar (top-left)</option></select></label>
        <label>Rang<select style={box} value={theme} onChange={(e) => setTheme(e.target.value)}><option value="fire">🔥 Fire (orange-yellow)</option><option value="neon">💜 Neon (purple-cyan)</option><option value="gold">🏆 Gold</option><option value="blue">💙 Blue</option></select></label>
        <label>Size<select style={box} value={scale} onChange={(e) => setScale(e.target.value)}><option value="0.8">Chhota</option><option value="1">Normal</option><option value="1.25">Bada</option><option value="1.5">Bahut bada</option></select></label>
        <label>Sponsor ka naam (optional)<input style={box} value={sponsor} maxLength={40} onChange={(e) => setSponsor(e.target.value)} placeholder="jaise: Raju Electronics" /></label>
      </div>
      {matches.length === 0 && <p className="muted">Abhi koi cricket match nahi mila.</p>}
      {matches.map((m) => (
        <div className="panel" key={m.id}>
          <b>{m.title}</b> <small className="muted">· {m.status}</small>
          <input readOnly style={{ ...box, width: '100%', marginTop: '.5rem' }} value={url(m.id)} onFocus={(e) => e.target.select()} />
          <p style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap', margin: '.5rem 0 0' }}>
            <button type="button" onClick={() => copy(m.id)}>{done === m.id ? '✅ Copy ho gaya' : '📋 Link copy karo'}</button>
            <a className="btn" href={url(m.id, true)} target="_blank" rel="noreferrer">👁️ Preview</a>
          </p>
        </div>
      ))}
    </div>
  );
}
