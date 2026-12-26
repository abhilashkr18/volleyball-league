'use client';
import { useMemo, useState } from 'react';
import GzMap from '@/components/GzMap';

export default function GzMapSearch({ pins }) {
  const [q, setQ] = useState('');
  const [fly, setFly] = useState(null);
  const hits = useMemo(() => {
    const t = q.trim().toLowerCase();
    return t ? pins.filter((p) => p.name.toLowerCase().includes(t)).slice(0, 6) : [];
  }, [q, pins]);
  return (
    <div>
      <div style={{ position: 'relative', marginBottom: '.6rem' }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="🔍 Player ka naam dhundo…"
          style={{ width: '100%', padding: '.7rem .9rem', borderRadius: 14, border: '2px solid #22D3EE', background: '#06222e', color: '#fff', fontSize: '1rem' }} />
        {hits.length > 0 && (
          <div style={{ position: 'absolute', left: 0, right: 0, top: '100%', zIndex: 5000, background: '#06222e', border: '2px solid #22D3EE', borderRadius: 12, marginTop: 4 }}>
            {hits.map((h) => (
              <button key={h.code} onClick={() => { setFly({ lat: h.lat, lng: h.lng, code: h.code, zoom: 17.5, t: Date.now() }); setQ(''); }}
                style={{ display: 'block', width: '100%', textAlign: 'left', padding: '.6rem .8rem', background: 'none', border: 0, color: '#fff', fontWeight: 800, cursor: 'pointer' }}>{h.name}</button>
            ))}
          </div>
        )}
      </div>
      <GzMap pins={pins} flyTo={fly} height="70vh" />
      {pins.length === 0 && <p style={{ textAlign: 'center', color: '#a5f3fc', marginTop: '.8rem' }}>Abhi koi pin nahi laga. Admin jaldi hi players ko map par lagayega.</p>}
    </div>
  );
}
