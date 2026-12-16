'use client';
import { useState } from 'react';

export default function CharShare({ text }) {
  const [msg, setMsg] = useState('');
  const url = () => (typeof window !== 'undefined' ? window.location.href : '');
  const share = async () => {
    try {
      if (navigator.share) { await navigator.share({ title: 'GZ Character', text, url: url() }); return; }
      await navigator.clipboard.writeText(`${text} ${url()}`); setMsg('Link copy ho gaya ✓');
    } catch {}
  };
  const wa = () => window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url()}`)}`, '_blank');
  return (
    <div className="gcp-actions">
      <button type="button" onClick={share}>📤 Share</button>
      <button type="button" onClick={wa}>💬 WhatsApp</button>
      {msg && <span>{msg}</span>}
    </div>
  );
}
