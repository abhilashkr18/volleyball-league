'use client';
import { useEffect, useState } from 'react';
import { getCommentary } from '@/app/auction/commentary-actions';
import { rupee } from '@/lib/auction';

export default function PlayerHistory({ lotId }) {
  const [h, setH] = useState(null);
  useEffect(() => {
    let dead = false;
    setH(null);
    getCommentary(String(lotId)).then((d) => { if (!dead) setH(d?.hist || null); }).catch(() => {});
    return () => { dead = true; };
  }, [lotId]);
  if (!h) return null;
  const last = h.prices[h.prices.length - 1];
  const items = [
    h.rank && ['Rank', `#${h.rank}`],
    h.rating && ['Rating', h.rating],
    h.value && ['Market bhav', `${rupee(h.value)}${last ? (h.value >= last.price ? ' 📈' : ' 📉') : ''}`],
    h.stats && ['KPL', `${h.stats.matches} match · ${h.stats.runs} run · ${h.stats.wickets} wkt`],
    h.stats?.motm > 0 && ['Player of match', `${h.stats.motm} baar`],
  ].filter(Boolean);
  if (!items.length && !last) return null;
  return (
    <div style={{ margin: '.8rem 0', padding: '.7rem', border: '1px solid #FFC83D66', borderRadius: 12 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.4rem 1.2rem' }}>
        {items.map(([k, v]) => <div key={k}><small className="muted">{k}</small><div style={{ fontWeight: 800 }}>{v}</div></div>)}
      </div>
      {h.prices.length > 0 && <div style={{ marginTop: '.5rem' }}><small className="muted">Purani boli: </small><b>{h.prices.map((p) => `${p.comp} ${rupee(p.price)}${p.team ? ` (${p.team})` : ''}`).join(' · ')}</b></div>}
    </div>
  );
}
