'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { buildIntro } from '@/lib/playerIntro';

const FEMALE = /female|woman|swara|kalpana|neerja|lekha|heera|aditi|priya|veena|kajal|google (हिन्दी|hindi)/i;
const MALE = /(^|[^e])male|hemant|madhur|ravi|prabhat|kunal|rishi|sagar|rajesh|arjun/i;

function pickVoice(gender, chosen) {
  const vs = window.speechSynthesis.getVoices().filter((v) => v.lang.replace('_', '-').toLowerCase().startsWith('hi'));
  if (!vs.length) return null;
  if (chosen) { const c = vs.find((v) => v.name === chosen); if (c) return { voice: c, sure: true }; }
  if (gender === 'm') {
    const m = vs.find((v) => MALE.test(v.name) && !FEMALE.test(v.name));
    return m ? { voice: m, sure: true } : { voice: vs.find((v) => !FEMALE.test(v.name)) || vs[0], sure: false };
  }
  return { voice: vs.find((v) => FEMALE.test(v.name)) || vs[0], sure: true };
}

const pref = (k, d) => { try { return window.localStorage.getItem(k) || d; } catch (e) { return d; } };

// Spoken hero-style introduction. Starts by itself in Hindi. If the browser blocks sound
// until the person touches the page, the first tap anywhere starts it. Bhojpuri is a button.
export default function PlayerIntroVoice({ facts }) {
  const [status, setStatus] = useState('idle'); // idle | playing | blocked | done | stopped
  const [lang, setLang] = useState('hi');
  const [supported, setSupported] = useState(true);
  const cleanup = useRef(() => {});
  const live = useRef(0);
  const lines = useMemo(() => ({ hi: buildIntro(facts, 'hi'), bho: buildIntro(facts, 'bho') }), [facts]);

  const stopNow = () => { live.current += 1; cleanup.current(); cleanup.current = () => {}; try { window.speechSynthesis.cancel(); } catch (e) { /* ignore */ } };

  const waitVoices = () => new Promise((resolve) => {
    const ss = window.speechSynthesis;
    if (ss.getVoices().length) { resolve(); return; }
    const done = () => { ss.removeEventListener?.('voiceschanged', done); resolve(); };
    ss.addEventListener?.('voiceschanged', done);
    setTimeout(done, 1200);
  });

  const play = async (which) => {
    const ss = window.speechSynthesis;
    stopNow();
    const id = live.current;
    setLang(which);
    setStatus('playing');
    await waitVoices();
    if (id !== live.current) return;
    const gender = pref('cricketVoiceGender', 'm');
    const pv = pickVoice(gender, pref('cricketVoiceName', ''));
    const list = lines[which];
    let blocked = false;
    const arm = () => {
      if (blocked || id !== live.current) return;
      blocked = true;
      setStatus('blocked');
      const go = () => { events.forEach((e) => window.removeEventListener(e, go, true)); cleanup.current = () => {}; play(which); };
      const events = ['pointerdown', 'touchend', 'keydown'];
      events.forEach((e) => window.addEventListener(e, go, true));
      cleanup.current = () => events.forEach((e) => window.removeEventListener(e, go, true));
    };
    const first = setTimeout(() => { if (id === live.current && !ss.speaking && !ss.pending && status !== 'done') arm(); }, 1500);
    const prev = cleanup.current;
    cleanup.current = () => { clearTimeout(first); prev(); };
    list.forEach((text, i) => {
      const u = new SpeechSynthesisUtterance(text);
      if (pv?.voice) { u.voice = pv.voice; u.lang = pv.voice.lang; } else u.lang = 'hi-IN';
      u.rate = i === 0 || i === list.length - 1 ? 0.88 : 0.95;
      u.pitch = gender === 'm' ? (pv?.sure ? 1 : 0.85) : 1.05;
      if (i === 0) u.onstart = () => { clearTimeout(first); if (id === live.current) setStatus('playing'); };
      if (i === list.length - 1) u.onend = () => { if (id === live.current) setStatus('done'); };
      u.onerror = (e) => { if (e.error === 'not-allowed') { clearTimeout(first); arm(); } };
      ss.speak(u);
    });
  };

  useEffect(() => {
    if (!('speechSynthesis' in window)) { setSupported(false); return undefined; }
    play('hi');
    const hide = () => { if (document.hidden) { stopNow(); setStatus('stopped'); } };
    document.addEventListener('visibilitychange', hide);
    return () => { document.removeEventListener('visibilitychange', hide); stopNow(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!supported) return null;
  const msg = status === 'blocked' ? '🔊 सुनने के लिए स्क्रीन पर कहीं भी टैप करें'
    : status === 'playing' ? `🎙️ ${lang === 'bho' ? 'भोजपुरी' : 'हिंदी'} में परिचय चल रहा है…`
      : status === 'done' ? '✅ परिचय पूरा हुआ' : status === 'stopped' ? '⏹ रोका गया' : '🎙️ तैयार हो रहा है…';
  const btn = { padding: '.45rem .85rem', borderRadius: 999, fontWeight: 800, fontSize: '.85rem', boxShadow: 'none', whiteSpace: 'nowrap' };
  return (
    <div role="region" aria-label="Player introduction" style={{
      position: 'fixed', left: 12, right: 12, bottom: 'calc(12px + env(safe-area-inset-bottom, 0px))', zIndex: 60, maxWidth: 560, margin: '0 auto',
      background: 'rgba(6,32,44,.94)', border: '2px solid #37D6FF', borderRadius: 18, padding: '.6rem .8rem', backdropFilter: 'blur(8px)',
      boxShadow: '0 0 24px rgba(55,214,255,.45)', color: '#e6faff',
    }}>
      <div style={{ fontWeight: 800, fontSize: '.92rem', marginBottom: '.45rem' }}>{msg}</div>
      <div style={{ display: 'flex', gap: '.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <button type="button" onClick={() => play('bho')} style={{ ...btn, background: lang === 'bho' && status === 'playing' ? '#37D6FF' : 'transparent', color: lang === 'bho' && status === 'playing' ? '#06202c' : '#e6faff', border: '2px solid #37D6FF' }}>🎙️ भोजपुरी में सुनें</button>
        <button type="button" onClick={() => play('hi')} style={{ ...btn, background: 'transparent', color: '#e6faff', border: '2px solid #a78bfa' }}>हिंदी में फिर से</button>
        <button type="button" aria-label="Stop" onClick={() => { stopNow(); setStatus('stopped'); }} style={{ ...btn, marginLeft: 'auto', background: 'transparent', color: '#e6faff', border: '2px solid #86b7c7' }}>⏹</button>
      </div>
    </div>
  );
}
