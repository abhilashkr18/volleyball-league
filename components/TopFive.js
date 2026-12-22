'use client';
import { useEffect, useRef, useState } from 'react';

// top: sabse mehenga pehle. Screen par 5 se 1 tak khulta hai.
export default function TopFive({ top, comp }) {
  const [step, setStep] = useState(-1);
  const box = useRef(null), audio = useRef(null);
  const i = top.length - 1 - step;
  const p = step >= 0 ? top[i] : null;
  const done = step >= top.length;

  function beep(freqs, len) {
    const ac = audio.current;
    if (!ac) return;
    freqs.forEach((f, k) => {
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + k * 0.14;
      o.type = 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0.3, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + len);
    });
  }

  function next() {
    if (!audio.current) { const C = window.AudioContext || window.webkitAudioContext; if (C) audio.current = new C(); }
    audio.current?.resume();
    const n = done ? 0 : step + 1;
    if (n === top.length - 1) beep([523, 659, 784, 1047], 0.9);
    else if (n < top.length) beep([392, 587], 0.4);
    setStep(n);
  }
  function start() { box.current?.requestFullscreen?.().catch(() => {}); next(); }

  useEffect(() => {
    if (step < 0 || done) return;
    const t = setTimeout(next, 6000);
    return () => clearTimeout(t);
  }, [step]);

  return (
    <div ref={box} onClick={step >= 0 ? next : undefined} style={{ background: 'radial-gradient(circle at 50% 30%, #7c2d12, #0C0603 70%)', color: '#fff', minHeight: '75vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '1rem', borderRadius: 16, cursor: 'pointer' }}>
      <style>{'@keyframes t5{from{transform:scale(.3);opacity:0}to{transform:scale(1);opacity:1}}'}</style>
      {step < 0 && (
        <>
          <h1>{comp} · Top {top.length} buys</h1>
          <button type="button" onClick={start} style={{ fontSize: '1.4rem', padding: '1rem 2rem', borderRadius: 14 }}>▶ Reveal shuru karo</button>
        </>
      )}
      {p && (
        <div key={step} style={{ animation: 't5 .6s ease-out' }}>
          <div style={{ fontSize: '8vmin', fontWeight: 900, color: '#FFC83D' }}>{i === 0 ? '👑 #1' : `#${i + 1}`}</div>
          {p.photo && <img src={p.photo} alt="" style={{ width: '32vmin', height: '32vmin', objectFit: 'cover', borderRadius: '50%', border: '6px solid #FFC83D' }} />}
          <div style={{ fontSize: '7vmin', fontWeight: 900 }}>{p.name}</div>
          <div style={{ fontSize: '9vmin', fontWeight: 900, color: '#FFC83D' }}>{p.price}</div>
          <div style={{ fontSize: '4vmin' }}>{p.team}</div>
        </div>
      )}
      {done && (
        <>
          <h1>🏆 {comp} Top {top.length}</h1>
          {top.map((t, k) => <div key={k} style={{ fontSize: '3.5vmin' }}>{k + 1}. {t.name} · {t.price} · {t.team}</div>)}
        </>
      )}
    </div>
  );
}
