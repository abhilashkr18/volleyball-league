'use client';
import { useState } from 'react';

// Makes the player's story poster and opens the phone's share sheet (Instagram, WhatsApp...).
export default function ShareStory({ code }) {
  const [file, setFile] = useState(null);
  const [state, setState] = useState('idle');
  const url = `/players/${code}/story`;

  async function share() {
    try {
      let f = file;
      if (!f) {
        setState('busy');
        const res = await fetch(url);
        if (!res.ok) throw new Error('failed');
        f = new File([await res.blob()], `${code}-GZM-story.png`, { type: 'image/png' });
        setFile(f);
      }
      if (navigator.canShare?.({ files: [f] })) {
        await navigator.share({ files: [f], title: 'Ground Zero Muri' });
        setState('idle');
        return;
      }
      const link = document.createElement('a');
      link.href = URL.createObjectURL(f);
      link.download = f.name;
      link.click();
      setState('saved');
    } catch (e) {
      if (e?.name === 'AbortError') setState('idle');
      else if (e?.name === 'NotAllowedError') setState('again');
      else setState('error');
    }
  }

  const label = { idle: '📸 Share to Insta Story', busy: 'Making your poster…', again: '✅ Poster ready! Tap again to share', saved: '✅ Poster saved to your phone', error: 'Could not share. Open poster instead' }[state];
  return (
    <div style={{ display: 'flex', gap: '.6rem', flexWrap: 'wrap', marginTop: '1rem' }}>
      <button type="button" className="btn" onClick={share} disabled={state === 'busy'}>{label}</button>
      <a className="btn btn-line" href={url} target="_blank" rel="noopener">View poster</a>
    </div>
  );
}
