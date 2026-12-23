'use client';
import { useEffect, useState } from 'react';

// Small buttons for the analytics page: print/save PDF, and "do not count my own visits on this phone".
export default function AnalyticsTools() {
  const [off, setOff] = useState(false);
  useEffect(() => { try { setOff(!!localStorage.getItem('gz-no-track')); } catch {} }, []);
  function toggle() {
    try { if (off) localStorage.removeItem('gz-no-track'); else localStorage.setItem('gz-no-track', '1'); setOff(!off); } catch {}
  }
  return (
    <div className="an-noprint" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.5rem', margin: '0 0 1rem' }}>
      <button type="button" className="vl-btn" onClick={() => window.print()}>🖨 Print / Save PDF</button>
      <button type="button" className="vl-btn line" onClick={toggle}>{off ? '✔ My visits NOT counted (tap to count)' : 'Do not count my visits on this phone'}</button>
    </div>
  );
}
