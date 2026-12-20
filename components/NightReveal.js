'use client';
import { useState } from 'react';

export default function NightReveal({ cat, winner, others, total }) {
  const [st, setSt] = useState('idle'); // idle -> drum -> shown
  const [n, setN] = useState(3);

  function go() {
    if (st !== 'idle') return;
    setSt('drum');
    let k = 3;
    const t = setInterval(() => {
      k -= 1;
      if (k <= 0) { clearInterval(t); setSt('shown'); } else setN(k);
    }, 800);
  }
  async function share() {
    const text = `🏆 GZ Awards Night · ${cat.title}: ${winner.name} jeete! 🔥`;
    const url = typeof location !== 'undefined' ? location.origin + '/awards/night' : '';
    try {
      if (navigator.share) await navigator.share({ title: 'GZ Awards Night', text, url });
      else { await navigator.clipboard.writeText(text + ' ' + url); alert('Copy ho gaya!'); }
    } catch (e) {}
  }
  const pct = (v) => (total > 0 ? Math.round((v * 100) / total) : 0);
  const style = { '--a': cat.color };

  if (st === 'idle') {
    return (
      <div className="nt-env" style={style}>
        <div className="nt-seal">{cat.icon}</div>
        <div className="nt-q">And the winner is…</div>
        <button type="button" className="nt-btn" onClick={go}>🎬 Winner reveal karo</button>
      </div>
    );
  }
  if (st === 'drum') {
    return (
      <div className="nt-env drum" style={style}>
        <div className="nt-count" key={n}>{n}</div>
      </div>
    );
  }
  return (
    <div className="nt-win" style={style}>
      <div className="nt-conf" aria-hidden="true">
        {Array.from({ length: 26 }).map((_, i) => (
          <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 9) * 0.18}s`, animationDuration: `${2.4 + (i % 5) * 0.4}s` }}>{['✨', '🎉', '⭐', '🏆', '🎊'][i % 5]}</i>
        ))}
      </div>
      <div className="nt-crown">👑</div>
      {winner.photo ? <img className="nt-wav" src={winner.photo} alt="" /> : <div className="nt-wav ph">{winner.name[0]}</div>}
      <div className="nt-wname">{winner.name}</div>
      <div className="nt-wsub">{cat.title} · {winner.votes} vote{winner.votes === 1 ? '' : 's'}{total > 0 ? ` · ${pct(winner.votes)}%` : ''}</div>
      {others.length > 0 && (
        <div className="nt-bars">
          {others.map((o) => (
            <div key={o.code} className="nt-bar">
              <span>{o.name}</span>
              <div><b style={{ width: `${Math.max(pct(o.votes), 2)}%` }} /></div>
              <em>{pct(o.votes)}%</em>
            </div>
          ))}
        </div>
      )}
      <button type="button" className="nt-btn small" onClick={share}>📤 Share karo</button>
    </div>
  );
}
