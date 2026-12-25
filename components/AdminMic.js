'use client';
import { useEffect, useRef, useState } from 'react';

// Admin phone ka mic seedha phone ke speaker / juda hua speaker me
export default function AdminMic() {
  const [on, setOn] = useState(false);
  const [err, setErr] = useState('');
  const ref = useRef(null);

  function stop() {
    const r = ref.current;
    ref.current = null;
    if (r) { clearInterval(r.hush); r.stream.getTracks().forEach((t) => t.stop()); r.ctx.close().catch(() => {}); }
    setOn(false);
  }
  useEffect(() => stop, []);

  async function start() {
    setErr('');
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      const ctx = new Ctx({ latencyHint: 'interactive' });
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: false } });
      await ctx.resume();
      const gain = ctx.createGain();
      gain.gain.value = 1;
      ctx.createMediaStreamSource(stream).connect(gain).connect(ctx.destination);
      // Jab tak mic ON hai, auto commentary chup
      const hush = setInterval(() => window.speechSynthesis?.cancel(), 200);
      ref.current = { ctx, stream, hush };
      setOn(true);
    } catch {
      setErr('Mic nahi khula. Browser me mic ki permission Allow karo.');
    }
  }

  return (
    <div style={{ margin: '.8rem 0' }}>
      <button type="button" onClick={on ? stop : start} style={{ width: '100%', padding: '1rem', fontSize: '1.3rem', fontWeight: 900, borderRadius: 14, border: 0, color: '#fff', background: on ? '#dc2626' : '#374151', boxShadow: on ? '0 0 24px #dc2626' : 'none' }}>
        {on ? '🔴 MIC ON · Turn off' : '🎙️ MIC OFF · Turn on'}
      </button>
      {err && <p>{err}</p>}
    </div>
  );
}
