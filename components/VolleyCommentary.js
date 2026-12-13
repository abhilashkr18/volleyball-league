'use client';
// Live volleyball commentary strip: language picker, optional voice, scrolling feed.
import { useEffect, useMemo, useRef, useState } from 'react';
import { LANGS } from '@/lib/volleyPhrases';
import { newLines } from '@/lib/volleyVoice';

const CSS = `
.vc{--g1:#ff2d95;--g2:#00e5ff;--g3:#7CFF4F;position:relative;border-radius:16px;padding:12px;margin:10px 0;background:#0b0f1d;color:#fff;isolation:isolate}
.vc::before{content:'';position:absolute;inset:0;border-radius:16px;padding:2px;background:conic-gradient(from var(--vca,0deg),var(--g1),var(--g2),var(--g3),#ff9a1f,var(--g1));-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;animation:vcs 5s linear infinite;pointer-events:none;z-index:-1}
@property --vca{syntax:'<angle>';inherits:false;initial-value:0deg}
@keyframes vcs{to{--vca:360deg}}
@keyframes vcp{50%{opacity:.35}}
.vc-top{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px}
.vc-live{font-weight:900;letter-spacing:.1em;font-size:.72rem;display:inline-flex;align-items:center;gap:6px;color:var(--g1)}
.vc-live i{width:8px;height:8px;border-radius:50%;background:var(--g1);animation:vcp 1.1s infinite}
.vc-langs{display:flex;gap:6px;flex-wrap:wrap;margin-left:auto}
.vc-langs button,.vc-snd{border:2px solid var(--g2);background:transparent;color:#fff;border-radius:999px;padding:3px 10px;font-weight:800;font-size:.78rem;cursor:pointer}
.vc-langs button.on{background:var(--g2);color:#04121a}
.vc-snd.on{background:var(--g3);border-color:var(--g3);color:#06210b}
.vc-now{font-size:1.15rem;font-weight:900;line-height:1.35;margin:6px 0 4px;background:linear-gradient(90deg,#fff,var(--g2),var(--g1));-webkit-background-clip:text;background-clip:text;color:transparent}
.vc-list{list-style:none;margin:6px 0 0;padding:0;max-height:210px;overflow:auto}
.vc-list li{padding:5px 0;border-top:1px solid rgba(255,255,255,.12);font-size:.9rem;opacity:.85;font-weight:600}
.vc-empty{opacity:.6;font-size:.9rem;margin:4px 0}
.vcb{display:flex;align-items:center;gap:6px;box-sizing:border-box;width:100%;max-width:100%;overflow:hidden;padding:4px 8px;background:#0b0f1d;color:#fff;border-bottom:2px solid;border-image:linear-gradient(90deg,#ff2d95,#00e5ff,#7CFF4F,#ff9a1f) 1}
.vcb .vc-live{font-size:.62rem;flex:none}
.vcb .vcb-t{flex:1 1 0;min-width:0;font-weight:800;font-size:.8rem;line-height:1.2;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.vcb select{flex:0 0 auto !important;width:auto !important;min-width:0 !important;max-width:92px !important;margin:0 !important;background:#0b0f1d !important;color:#fff !important;border:2px solid #00e5ff !important;border-radius:8px !important;font-weight:800 !important;font-size:.72rem !important;padding:3px 4px !important;height:auto !important;box-shadow:none !important}
.vcb button.vc-snd,.vc button.vc-snd,.vc .vc-langs button{width:auto !important;min-width:0 !important;margin:0 !important;box-shadow:none !important;text-transform:none !important;letter-spacing:0 !important;background:transparent !important;color:#fff !important;border:2px solid #00e5ff !important;border-radius:999px !important;font-weight:800 !important;font-size:.74rem !important;padding:3px 9px !important;line-height:1.2 !important}
.vcb button.vc-snd{flex:0 0 auto !important;font-size:.9rem !important;padding:2px 8px !important}
.vc button.vc-snd.on,.vcb button.vc-snd.on{background:#7CFF4F !important;border-color:#7CFF4F !important;color:#06210b !important}
.vc .vc-langs button.on{background:#00e5ff !important;color:#04121a !important}
@media (prefers-reduced-motion:reduce){.vc::before,.vc-live i{animation:none}}
`;

const ls = {
  get(k, d) { try { const v = window.localStorage.getItem(k); return v == null ? d : v; } catch { return d; } },
  set(k, v) { try { window.localStorage.setItem(k, v); } catch {} },
};

export default function VolleyCommentary({ matchId, bestOf = 3, setNo, teamA, teamB, players = [], rallies = [], events = [], sets = [], setsWon, defaultLang = 'bho', compact = false, variant = 'card' }) {
  const [lang, setLang] = useState(defaultLang);
  const [voice, setVoice] = useState(false);
  const [noVoice, setNoVoice] = useState(false);
  const queued = useRef(0);
  const [feed, setFeed] = useState([]);
  const lastKey = useRef(-1);
  const ready = useRef(false);
  const byId = useMemo(() => Object.fromEntries(players.map((p) => [p.id, p])), [players]);
  const name = (id) => { const p = byId[id]; return p ? p.name : ''; };
  const teams = useMemo(() => ({ a: teamA, b: teamB }), [teamA, teamB]);
  const before = useMemo(() => {
    if (!setsWon) return { a: 0, b: 0 };
    if (Array.isArray(setsWon)) return { a: setsWon[0] || 0, b: setsWon[1] || 0 };
    return { a: setsWon.a || setsWon[teamA.id] || 0, b: setsWon.b || setsWon[teamB.id] || 0 };
  }, [setsWon, teamA.id, teamB.id]);

  // The sound always starts OFF: a browser only speaks after a tap on this page.
  useEffect(() => {
    setLang(ls.get('vbLang', defaultLang));
    if (typeof window === 'undefined' || !window.speechSynthesis) return undefined;
    const check = () => setNoVoice(!window.speechSynthesis.getVoices().some((v) => /^(hi|en)/i.test(v.lang)));
    check();
    window.speechSynthesis.addEventListener && window.speechSynthesis.addEventListener('voiceschanged', check);
    return () => { window.speechSynthesis.removeEventListener && window.speechSynthesis.removeEventListener('voiceschanged', check); };
  }, [defaultLang]);

  const pickVoice = (want) => {
    const vs = window.speechSynthesis.getVoices();
    const base = want.split('-')[0];
    const list = vs.filter((v) => v.lang.replace('_', '-').toLowerCase().startsWith(base));
    return list.find((v) => v.lang.replace('_', '-') === want) || list[0] || null;
  };
  const speak = (text, langId = lang) => {
    try {
      const synth = window.speechSynthesis;
      if (!synth || !text) return;
      const L = LANGS.find((x) => x.id === langId) || LANGS[3];
      const u = new SpeechSynthesisUtterance(text);
      const v = pickVoice(L.voice);
      u.lang = v ? v.lang : L.voice;
      if (v) u.voice = v;
      u.rate = 1.02;
      u.onend = () => { queued.current = Math.max(0, queued.current - 1); };
      u.onerror = u.onend;
      if (queued.current >= 3) { synth.cancel(); queued.current = 0; }
      queued.current += 1;
      synth.resume();
      synth.speak(u);
    } catch {}
  };

  // rebuild when language changes: show the recent history without speaking it
  useEffect(() => {
    ready.current = false;
    lastKey.current = -1;
    setFeed([]);
  }, [lang, matchId]);

  useEffect(() => {
    const all = newLines({ match: { id: matchId }, bestOf, setNo, teams, rallies, events, sets, setsBefore: before, lang, name, afterKey: -1 });
    if (!ready.current) {
      const hist = all.slice(-6);
      lastKey.current = all.length ? all[all.length - 1].key : -1;
      ready.current = true;
      setFeed(hist.reverse());
      return;
    }
    const fresh = all.filter((l) => l.key > lastKey.current);
    if (!fresh.length) return;
    lastKey.current = fresh[fresh.length - 1].key;
    setFeed((f) => [...fresh.slice().reverse(), ...f].slice(0, 40));
    if (voice) fresh.forEach((l) => speak(l.text));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rallies, events, sets, lang, matchId, setNo]);

  const pickLang = (id) => { setLang(id); ls.set('vbLang', id); };
  const toggleVoice = () => {
    if (voice) { try { window.speechSynthesis.cancel(); } catch {} queued.current = 0; setVoice(false); return; }
    setVoice(true);
    speak(lang === 'en' ? 'Commentary is on' : 'कमेंट्री चालू है');
  };

  if (variant === 'bar') {
    return (
      <div className="vcb" aria-live="polite">
        <style>{CSS}</style>
        <span className="vc-live"><i />LIVE</span>
        <span className="vcb-t">{feed.length ? feed[0].text : '...'}</span>
        <select value={lang} onChange={(e) => pickLang(e.target.value)} aria-label="Commentary language">
          {LANGS.map((l) => (<option key={l.id} value={l.id}>{l.label}</option>))}
        </select>
        <button type="button" className={`vc-snd${voice ? ' on' : ''}`} onClick={toggleVoice} aria-pressed={voice} title={noVoice ? 'No Hindi or English voice found on this phone' : 'Sound'}>{voice ? '🔊' : '🔇'}{noVoice ? '⚠' : ''}</button>
      </div>
    );
  }

  return (
    <section className="vc" aria-live="polite">
      <style>{CSS}</style>
      <div className="vc-top">
        <span className="vc-live"><i />COMMENTARY</span>
        <button type="button" className={`vc-snd${voice ? ' on' : ''}`} onClick={toggleVoice} aria-pressed={voice}>{voice ? '🔊 ON' : '🔇 OFF'}</button>
        <div className="vc-langs">
          {LANGS.map((l) => (<button key={l.id} type="button" className={l.id === lang ? 'on' : ''} onClick={() => pickLang(l.id)}>{l.label}</button>))}
        </div>
      </div>
      {noVoice && <p className="vc-empty">⚠ No Hindi or English voice was found on this phone, so it may stay silent. Install Hindi voice in the phone's text-to-speech settings.</p>}
      {feed.length === 0 ? <p className="vc-empty">...</p> : <p className="vc-now">{feed[0].text}</p>}
      {!compact && feed.length > 1 && <ul className="vc-list">{feed.slice(1).map((l, i) => (<li key={`${l.key}-${i}`}>{l.text}</li>))}</ul>}
    </section>
  );
}
