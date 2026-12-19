'use client';
// Live volleyball commentary strip: language picker, optional voice, scrolling feed.
import { useEffect, useMemo, useRef, useState } from 'react';
import { LANGS } from '@/lib/volleyPhrases';
import { newLines, startLine } from '@/lib/volleyVoice';
import { speak as say, playCue, once, topCue } from '@/lib/audioEngine';
import { volleyCues, flavor } from '@/lib/soundCues';
import { SoundButton, VoiceOptions, useSound } from '@/components/SoundBits';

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
.vcb{flex-wrap:wrap;display:flex;align-items:center;gap:6px;box-sizing:border-box;width:100%;max-width:100%;overflow:hidden;padding:4px 8px;background:#0b0f1d;color:#fff;border-bottom:2px solid;border-image:linear-gradient(90deg,#ff2d95,#00e5ff,#7CFF4F,#ff9a1f) 1}
.vcb .vc-live{font-size:.62rem;flex:none}
.vcb .vcb-t{flex:1 1 120px;min-width:0;font-weight:800;font-size:.8rem;line-height:1.2;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.vcb select{flex:0 0 auto !important;width:auto !important;min-width:0 !important;max-width:92px !important;margin:0 !important;background:#0b0f1d !important;color:#fff !important;border:2px solid #00e5ff !important;border-radius:8px !important;font-weight:800 !important;font-size:.72rem !important;padding:3px 4px !important;height:auto !important;box-shadow:none !important}
.vc button.vc-snd,.vc .vc-langs button{width:auto !important;min-width:0 !important;margin:0 !important;box-shadow:none !important;text-transform:none !important;letter-spacing:0 !important;background:transparent !important;color:#fff !important;border:2px solid #00e5ff !important;border-radius:999px !important;font-weight:800 !important;font-size:.74rem !important;padding:3px 9px !important;line-height:1.2 !important}
.vc .vc-langs button.on{background:#00e5ff !important;color:#04121a !important}
@media (prefers-reduced-motion:reduce){.vc::before,.vc-live i{animation:none}}
`;

const ls = {
  get(k, d) { try { const v = window.localStorage.getItem(k); return v == null ? d : v; } catch { return d; } },
  set(k, v) { try { window.localStorage.setItem(k, v); } catch {} },
};

export default function VolleyCommentary({ matchId, bestOf = 3, setNo, teamA, teamB, players = [], rallies = [], events = [], sets = [], setsWon, defaultLang = 'bho', compact = false, variant = 'card' }) {
  const [lang, setLang] = useState(defaultLang);
  const snd = useSound();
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

  useEffect(() => { setLang(ls.get('vbLang', defaultLang)); }, [defaultLang]);
  const voiceLang = (LANGS.find((x) => x.id === lang) || LANGS[3]).voice;
  const live = sets.length === 0 || sets.some((x) => !x.completed);
  const soundOk = snd.on && snd.unlocked && live;

  // hello once per match, as soon as the sound is on
  useEffect(() => {
    if (!soundOk || !once(`hello-${matchId}`)) return;
    playCue('start');
    say(startLine({ match: { id: matchId }, lang, teams }), { lang: voiceLang, tone: 'fun', delay: 900 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [soundOk]);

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
    if (soundOk) {
      const { cues, items } = volleyCues(fresh.length > 6 ? fresh.slice(-2) : fresh, rallies, setNo);
      const top = topCue(cues);
      if (top) playCue(top);
      items.forEach((it, i) => say(flavor(it.text, it.kind, lang), { lang: voiceLang, tone: it.tone, delay: 350 + i * 0 }));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rallies, events, sets, lang, matchId, setNo]);

  const pickLang = (id) => { setLang(id); ls.set('vbLang', id); };
  if (variant === 'bar') {
    return (
      <div className="vcb" aria-live="polite">
        <style>{CSS}</style>
        <span className="vc-live"><i />LIVE</span>
        <span className="vcb-t">{feed.length ? feed[0].text : '...'}</span>
        <select value={lang} onChange={(e) => pickLang(e.target.value)} aria-label="Commentary language">
          {LANGS.map((l) => (<option key={l.id} value={l.id}>{l.label}</option>))}
        </select>
        <SoundButton variant="bar" />
      </div>
    );
  }

  return (
    <section className="vc" aria-live="polite">
      <style>{CSS}</style>
      <div className="vc-top">
        <span className="vc-live"><i />COMMENTARY</span>
        <div className="vc-langs">
          {LANGS.map((l) => (<button key={l.id} type="button" className={l.id === lang ? 'on' : ''} onClick={() => pickLang(l.id)}>{l.label}</button>))}
        </div>
      </div>
      <SoundButton variant="card" />
      {snd.on && <VoiceOptions />}
      {feed.length === 0 ? <p className="vc-empty">...</p> : <p className="vc-now">{feed[0].text}</p>}
      {!compact && feed.length > 1 && <ul className="vc-list">{feed.slice(1).map((l, i) => (<li key={`${l.key}-${i}`}>{l.text}</li>))}</ul>}
    </section>
  );
}
