'use client';
// The big SOUND button, voice options, and the hooks that make a match page make noise.
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ballKey, newLines, inningsEndLine, resultLine, startLine } from '@/lib/cricketVoice';
import {
  boot, subscribe, getState, getServerState, toggle, enableByTap, playCue, speak, once, topCue,
  setGender, setVoiceName, listVoices,
} from '@/lib/audioEngine';
import { ballCue, flavor, setCallout } from '@/lib/soundCues';

export function useSound() {
  const s = useSyncExternalStore(subscribe, getState, getServerState);
  useEffect(() => { boot(); }, []);
  return s;
}

const CSS = `
button.gzs{--c:#7CFF4F;position:relative;display:inline-flex !important;align-items:center;justify-content:center;gap:.5em;box-sizing:border-box;width:auto;min-width:0 !important;margin:0 !important;min-height:56px;padding:0 1.5rem !important;border-radius:999px !important;border:3px solid var(--c) !important;background:#06140a !important;color:#fff !important;font:900 1.05rem/1 system-ui,-apple-system,Segoe UI,sans-serif !important;letter-spacing:.07em !important;text-transform:uppercase !important;cursor:pointer;white-space:nowrap;-webkit-tap-highlight-color:transparent;box-shadow:0 0 14px var(--c),0 0 32px rgba(124,255,79,.25) !important;text-shadow:0 0 8px var(--c)}
button.gzs.on{--c:#7CFF4F}
button.gzs.off{--c:#ff2d95;background:#1a0612 !important;box-shadow:0 0 14px var(--c) !important}
button.gzs.lock{--c:#ffd400;background:#1d1700 !important;color:#ffd400 !important;animation:gzsp 1.1s ease-in-out infinite}
@keyframes gzsp{0%,100%{transform:scale(1);box-shadow:0 0 12px var(--c)}50%{transform:scale(1.06);box-shadow:0 0 30px var(--c),0 0 60px rgba(255,212,0,.45)}}
button.gzs-block{display:flex !important;width:100% !important}
button.gzs-bar{min-height:44px;padding:0 1rem !important;font-size:.85rem !important}
button.gzs-head{min-height:50px;font-size:1rem !important}
button.gzs-tv{position:fixed;right:2vw;bottom:9vh;z-index:100001;min-height:64px;font-size:clamp(.95rem,1.5vw,1.5rem) !important}
button.gzs-tv.on{animation:gzsd 1s 8s forwards}
@keyframes gzsd{to{opacity:.28}}
button.gzs-tv:hover,button.gzs-tv:focus{opacity:1 !important;animation:none}
@media (max-width:480px){button.gzs{font-size:.95rem !important;padding:0 1.1rem !important}button.gzs-tv{bottom:14vh;right:3vw}}
@media (prefers-reduced-motion:reduce){button.gzs.lock,button.gzs-tv.on{animation:none}}
.gzv{display:flex;flex-wrap:wrap;gap:.4rem;align-items:center;margin-top:.5rem}
.gzv button{border:2px solid #ff2d95;background:transparent;color:inherit;border-radius:999px;padding:.4rem .9rem;font-weight:800;cursor:pointer}
.gzv button.on{background:#ff2d95;color:#06202c}
.gzv select{flex:1 1 180px;min-width:0;max-width:100%}
.gzv small{flex:1 1 100%;opacity:.7}
`;

// variant: 'card' (full width, big) | 'bar' | 'head' | 'tv' (floats on the screen)
export function SoundButton({ variant = 'card' }) {
  const s = useSound();
  const locked = s.on && (!s.unlocked || s.voiceBlocked);
  const cls = !s.on ? 'off' : locked ? 'lock' : 'on';
  const label = !s.on ? '🔇 SOUND OFF' : locked ? '👆 TAP FOR SOUND' : '🔊 SOUND ON';
  const extra = variant === 'card' ? 'gzs-block' : `gzs-${variant}`;
  return (
    <>
      <style>{CSS}</style>
      <button type="button" className={`gzs ${extra} ${cls}`} onClick={() => (locked ? enableByTap() : toggle())} aria-pressed={s.on && !locked}>{label}</button>
    </>
  );
}

// 👩 / 👨 and the list of voices on this device
export function VoiceOptions({ onPick }) {
  const s = useSound();
  const [voices, setVoices] = useState([]);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return undefined;
    const f = () => setVoices(listVoices());
    f();
    window.speechSynthesis.addEventListener && window.speechSynthesis.addEventListener('voiceschanged', f);
    return () => { window.speechSynthesis.removeEventListener && window.speechSynthesis.removeEventListener('voiceschanged', f); };
  }, []);
  const pick = (fn, v) => { fn(v); if (onPick) setTimeout(onPick, 60); };
  return (
    <div className="gzv">
      <style>{CSS}</style>
      {[['f', '👩 महिला'], ['m', '👨 पुरुष']].map(([g, l]) => (
        <button key={g} type="button" className={s.gender === g ? 'on' : ''} onClick={() => pick(setGender, g)}>{l}</button>
      ))}
      {voices.length > 0 && (
        <select value={s.voiceName} onChange={(e) => pick(setVoiceName, e.target.value)} aria-label="Voice">
          <option value="">Best voice (auto)</option>
          {voices.map((v) => <option key={`${v.name}-${v.lang}`} value={v.name}>{v.name} ({v.lang})</option>)}
        </select>
      )}
      {voices.length > 0 && !voices.some((v) => /^hi/i.test(v.lang)) && <small>Is device me Hindi voice nahi mili. Text-to-speech settings me Hindi voice install karo, ya Edge/Chrome laptop use karo.</small>}
    </div>
  );
}

// ---------------------------------------------------------------- cricket pages (live page and both TV pages)
export function useCricketSound({ enabled = true, active = true, match, balls = [], st, name, teams, first, second, lang, voiceLang }) {
  const snd = useSound();
  const latest = balls.reduce((m, b) => Math.max(m, ballKey(b)), 0);
  const inn1 = !!(st && st.innings1 && st.innings1.done);
  const res = !!(st && st.result);
  const lastKey = useRef(latest);
  const inn1Done = useRef(inn1);
  const resDone = useRef(res);
  const ready = snd.on && snd.unlocked && enabled && active;

  // hello, once per match per visit, as soon as the sound is switched on
  useEffect(() => {
    if (!ready || !match || !once(`hello-${match.id}`)) return;
    playCue('start');
    speak(startLine(lang), { lang: voiceLang, tone: 'fun', delay: 900 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  useEffect(() => {
    if (enabled && st && ready) {
      const fresh = balls.filter((b) => ballKey(b) > lastKey.current);
      if (fresh.length) {
        const byKey = {};
        fresh.forEach((b) => { byKey[ballKey(b)] = ballCue(match, b); });
        let lines = newLines({ match, balls, lang, name, teams, afterKey: lastKey.current });
        if (lines.length > 6) lines = lines.slice(-2);
        const top = topCue(Object.values(byKey));
        if (top) playCue(top);
        lines.forEach((l, i) => {
          const c = byKey[l.key];
          const tone = !c || (i > 0 && lines[i - 1].key === l.key) ? 'calm' : c.tone;
          speak(flavor(l.text, c && i === 0 ? c.kind : null, lang), { lang: voiceLang, tone, delay: 350 });
        });
      }
      if (inn1 && !inn1Done.current && !res) {
        const s1 = st.innings1;
        playCue('whistle');
        speak(inningsEndLine({ lang, team: teams[String(first)] && teams[String(first)].name, team2: teams[String(second)] && teams[String(second)].name, score: s1.runs, wk: s1.wickets, target: st.target }), { lang: voiceLang, tone: 'serious', delay: 500 });
      }
      if (res && !resDone.current) {
        playCue('win');
        speak(resultLine({ lang, result: st.result, teams }), { lang: voiceLang, tone: 'hype', delay: 700 });
      }
    }
    lastKey.current = latest;
    inn1Done.current = inn1;
    resDone.current = res;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [latest, inn1, res]);
  return snd;
}

// ---------------------------------------------------------------- volleyball on the TV pages (set scores only)
export function useSetsSound({ enabled = true, active = true, match, sets = [], status, lang, voiceLang }) {
  const snd = useSound();
  const prev = useRef(null);
  const ready = snd.on && snd.unlocked && enabled && active;
  const key = sets.map((s) => `${s.set_number}:${s.points_a}-${s.points_b}:${s.completed ? 1 : 0}`).join('|');

  useEffect(() => {
    if (!enabled) return;
    const snap = { pts: {}, done: sets.filter((s) => s.completed).length, status };
    sets.forEach((s) => { snap.pts[s.set_number] = [s.points_a || 0, s.points_b || 0]; });
    const p = prev.current;
    prev.current = snap;
    if (!p || !ready) return;
    const A = match.team_a; const B = match.team_b;
    if (status === 'completed' && p.status !== 'completed') {
      const wa = sets.filter((s) => s.points_a > s.points_b).length;
      const wb = sets.filter((s) => s.points_b > s.points_a).length;
      playCue('win');
      speak(setCallout({ lang, team: wa >= wb ? A.name : B.name, kind: 'match' }), { lang: voiceLang, tone: 'hype', delay: 600 });
      return;
    }
    const cur = [...sets].sort((a, b) => b.set_number - a.set_number).find((s) => {
      const o = p.pts[s.set_number] || [0, 0];
      return (s.points_a || 0) > o[0] || (s.points_b || 0) > o[1];
    });
    if (!cur) return;
    const o = p.pts[cur.set_number] || [0, 0];
    const aUp = (cur.points_a || 0) > o[0];
    const team = aUp ? A.name : B.name;
    const score = aUp ? [cur.points_a, cur.points_b] : [cur.points_b, cur.points_a];
    if (snap.done > p.done) {
      playCue('setwin');
      speak(setCallout({ lang, team, a: score[0], b: score[1], setNo: cur.set_number, kind: 'set' }), { lang: voiceLang, tone: 'hype', delay: 500 });
    } else {
      playCue('cheer');
      speak(setCallout({ lang, team, a: score[0], b: score[1], kind: 'point' }), { lang: voiceLang, tone: 'fun', delay: 400 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, status]);

  useEffect(() => {
    if (!ready || !enabled || !match || !once(`hello-${match.id}`)) return;
    playCue('start');
    speak(lang === 'en' ? `Welcome to ${match.team_a.name} versus ${match.team_b.name}. Let's play!` : `${match.team_a.name} और ${match.team_b.name} के मैच में आपका स्वागत है।`, { lang: voiceLang, tone: 'fun', delay: 900 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);
  return snd;
}
