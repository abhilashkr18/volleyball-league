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
.vcb{display:flex;align-items:center;gap:8px;padding:4px 8px;background:#0b0f1d;color:#fff;border-bottom:2px solid;border-image:linear-gradient(90deg,#ff2d95,#00e5ff,#7CFF4F,#ff9a1f) 1}
.vcb .vc-live{font-size:.62rem;flex:none}
.vcb-t{flex:1;min-width:0;font-weight:800;font-size:.82rem;line-height:1.2;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.vcb select{flex:none;background:#0b0f1d;color:#fff;border:2px solid #00e5ff;border-radius:8px;font-weight:800;font-size:.75rem;padding:2px 4px}
.vcb .vc-snd{flex:none;padding:2px 8px;font-size:.72rem}
@media (prefers-reduced-motion:reduce){.vc::before,.vc-live i{animation:none}}
`;

const ls = {
  get(k, d) { try { const v = window.localStorage.getItem(k); return v == null ? d : v; } catch { return d; } },
  set(k, v) { try { window.localStorage.setItem(k, v); } catch {} },
};

export default function VolleyCommentary({ matchId, bestOf = 3, setNo, teamA, teamB, players = [], rallies = [], events = [], sets = [], setsWon, defaultLang = 'bho', compact = false, variant = 'card' }) {
  const [lang, setLang] = useState(defaultLang);
  const [voice, setVoice] = useState(false);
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

  useEffect(() => { setLang(ls.get('vbLang', defaultLang)); setVoice(ls.get('vbVoice', '0') === '1'); }, [defaultLang]);

  const speak = (text) => {
    try {
      const synth = window.speechSynthesis;
      if (!synth) return;
      const L = LANGS.find((x) => x.id === lang) || LANGS[3];
      const u = new SpeechSynthesisUtterance(text);
      u.lang = L.voice;
      u.rate = 1.05;
      const v = synth.getVoices().find((x) => x.lang === L.voice) || synth.getVoices().find((x) => x.lang.startsWith(L.voice.slice(0, 2)));
      if (v) u.voice = v;
      if (synth.pending) synth.cancel();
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
    const nv = !voice;
    setVoice(nv);
    ls.set('vbVoice', nv ? '1' : '0');
    if (nv) { try { window.speechSynthesis.cancel(); } catch {} speak(lang === 'en' ? 'Commentary on' : 'कमेंट्री चालू'); } else { try { window.speechSynthesis.cancel(); } catch {} }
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
        <button type="button" className={`vc-snd${voice ? ' on' : ''}`} onClick={toggleVoice} aria-pressed={voice}>{voice ? '🔊' : '🔇'}</button>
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
      {feed.length === 0 ? <p className="vc-empty">...</p> : <p className="vc-now">{feed[0].text}</p>}
      {!compact && feed.length > 1 && <ul className="vc-list">{feed.slice(1).map((l, i) => (<li key={`${l.key}-${i}`}>{l.text}</li>))}</ul>}
    </section>
  );
}
