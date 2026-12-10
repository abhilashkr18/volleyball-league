'use client';
import { useEffect, useRef, useState } from 'react';
import { LANGS } from '@/lib/cricketPhrases';
import { ballKey, newLines, inningsEndLine, resultLine, startLine } from '@/lib/cricketVoice';
import { C, S } from './ui';

const FEMALE = /female|woman|swara|kalpana|neerja|lekha|heera|aditi|priya|veena|kajal|google (हिन्दी|hindi)/i;
const MALE = /(^|[^e])male|hemant|madhur|ravi|prabhat|kunal|rishi|sagar|rajesh|arjun/i;

// Picks a phone voice for the language. For "male" it looks for a male-sounding voice by name.
function pickVoice(want, gender = 'm', chosen = '') {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return { voice: null, sure: false };
  const vs = window.speechSynthesis.getVoices();
  const base = want.split('-')[0];
  const list = vs.filter((v) => v.lang.replace('_', '-').toLowerCase().startsWith(base));
  if (chosen) {
    const c = list.find((v) => v.name === chosen);
    if (c) return { voice: c, sure: true, picked: true };
  }
  const exact = list.filter((v) => v.lang.replace('_', '-') === want);
  const pool = exact.length ? exact : list;
  if (!pool.length) return { voice: null, sure: false };
  if (gender === 'm') {
    const m = pool.find((v) => MALE.test(v.name) && !FEMALE.test(v.name));
    if (m) return { voice: m, sure: true };
    return { voice: pool.find((v) => !FEMALE.test(v.name)) || pool[0], sure: false };
  }
  const f = pool.find((v) => FEMALE.test(v.name));
  return { voice: f || pool[0], sure: !!f };
}

// Spoken commentary: a button on the match page. Each new ball is read out in the chosen language.
export default function VoiceCommentary({ ctx }) {
  const { match, balls, st, name, teams, first, second, status } = ctx;
  const [on, setOn] = useState(false);
  const [lang, setLang] = useState('bho');
  const [gender, setGender] = useState('m');
  const [voiceName, setVoiceName] = useState('');
  const [voices, setVoices] = useState([]);
  const [supported, setSupported] = useState(true);
  const [noVoice, setNoVoice] = useState(false);
  const latest = balls.reduce((m, b) => Math.max(m, ballKey(b)), 0);
  const lastKey = useRef(latest);
  const inn1Done = useRef(!!st.innings1?.done);
  const resDone = useRef(!!st.result);

  useEffect(() => {
    if (!('speechSynthesis' in window)) { setSupported(false); return undefined; }
    try {
      const l = window.localStorage.getItem('cricketVoiceLang'); if (l && LANGS.some((x) => x.id === l)) setLang(l);
      const g = window.localStorage.getItem('cricketVoiceGender'); if (g === 'm' || g === 'f') setGender(g);
      const vn = window.localStorage.getItem('cricketVoiceName'); if (vn) setVoiceName(vn);
    } catch (e) { /* ignore */ }
    const check = () => {
      setNoVoice(!pickVoice('hi-IN').voice);
      setVoices(window.speechSynthesis.getVoices().filter((v) => /^(hi|en)/i.test(v.lang)).map((v) => ({ name: v.name, lang: v.lang })));
    };
    check();
    window.speechSynthesis.addEventListener?.('voiceschanged', check);
    return () => window.speechSynthesis.removeEventListener?.('voiceschanged', check);
  }, []);

  const say = (text, langId = lang, g = gender, vn = voiceName) => {
    if (!text || !('speechSynthesis' in window)) return;
    const want = LANGS.find((l) => l.id === langId)?.voice || 'hi-IN';
    const u = new SpeechSynthesisUtterance(text);
    const { voice, sure, picked } = pickVoice(want, g, vn);
    u.lang = voice ? voice.lang : want;
    if (voice) u.voice = voice;
    // Keep the voice natural. Only a very small pitch change, and none for a voice the person picked.
    u.pitch = picked ? 1 : g === 'm' ? (sure ? 1 : 0.85) : 1.05;
    u.rate = g === 'm' ? 1.02 : 0.97;
    window.speechSynthesis.speak(u);
  };

  useEffect(() => {
    const inn1 = !!st.innings1?.done, res = !!st.result;
    if (on) {
      let lines = newLines({ match, balls, lang, name, teams, afterKey: lastKey.current });
      if (lines.length > 6) lines = lines.slice(-2);
      lines.forEach((l) => say(l.text));
      if (inn1 && !inn1Done.current && !res) {
        const s = st.innings1;
        say(inningsEndLine({ lang, team: teams[S(first)]?.name, team2: teams[S(second)]?.name, score: s.runs, wk: s.wickets, target: st.target }));
      }
      if (res && !resDone.current) say(resultLine({ lang, result: st.result, teams }));
    }
    lastKey.current = latest;
    inn1Done.current = inn1;
    resDone.current = res;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [latest, st.result, st.innings1?.done]);

  if (!supported || status === 'completed') return null;

  const toggle = () => {
    if (on) { window.speechSynthesis.cancel(); setOn(false); return; }
    lastKey.current = latest;
    setOn(true);
    say(startLine(lang));
  };
  const choose = (id) => {
    setLang(id);
    try { window.localStorage.setItem('cricketVoiceLang', id); } catch (e) { /* ignore */ }
    window.speechSynthesis.cancel();
    say(startLine(id), id);
  };
  const chooseVoice = (name) => {
    setVoiceName(name);
    try { window.localStorage.setItem('cricketVoiceName', name); } catch (e) { /* ignore */ }
    window.speechSynthesis.cancel();
    say(startLine(lang), lang, gender, name);
  };
  const chooseGender = (g) => {
    setGender(g);
    try { window.localStorage.setItem('cricketVoiceGender', g); } catch (e) { /* ignore */ }
    window.speechSynthesis.cancel();
    say(startLine(lang), lang, g);
  };

  return (
    <div style={{ marginTop: '.8rem', borderTop: `1px solid ${C.line}`, paddingTop: '.7rem' }}>
      <div style={{ display: 'flex', gap: '.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <button type="button" onClick={toggle} style={{
          padding: '.5rem 1rem', borderRadius: 999, fontWeight: 800, boxShadow: 'none',
          background: on ? C.cyan : 'transparent', color: on ? '#06202c' : C.text, border: `2px solid ${C.cyan}`,
        }}>{on ? '🔊 Commentary ON' : '🔇 Commentary'}</button>
        {on && [['m', '👨 पुरुष'], ['f', '👩 महिला']].map(([g, l]) => (
          <button key={g} type="button" onClick={() => chooseGender(g)} style={{
            padding: '.45rem .8rem', borderRadius: 999, fontWeight: 700, boxShadow: 'none',
            background: gender === g ? C.pink : 'transparent', color: gender === g ? '#06202c' : C.text, border: `2px solid ${C.pink}`,
          }}>{l}</button>
        ))}
        {on && LANGS.map((l) => (
          <button key={l.id} type="button" onClick={() => choose(l.id)} style={{
            padding: '.45rem .8rem', borderRadius: 999, fontWeight: 700, boxShadow: 'none',
            background: lang === l.id ? C.violet : 'transparent', color: lang === l.id ? '#06202c' : C.text, border: `2px solid ${C.violet}`,
          }}>{l.label}</button>
        ))}
      </div>
      {on && voices.length > 0 && (
        <div style={{ marginTop: '.6rem' }}>
          <label htmlFor="cricket-voice" style={{ color: C.muted, fontSize: '.8rem' }}>Awaaz chuno (jo natural lage woh rakho)</label>
          <select id="cricket-voice" value={voiceName} onChange={(e) => chooseVoice(e.target.value)} style={{ width: '100%', marginTop: '.2rem' }}>
            <option value="">Auto</option>
            {voices.map((v) => <option key={`${v.name}-${v.lang}`} value={v.name}>{v.name} ({v.lang})</option>)}
          </select>
        </div>
      )}
      {on && noVoice && lang !== 'en' && (
        <p style={{ color: C.muted, fontSize: '.8rem', margin: '.5rem 0 0' }}>
          Is phone mein Hindi voice nahi mili. Phone Settings, Language, Text-to-speech mein Hindi voice install kar lo. Tab tak English awaaz aa sakti hai.
        </p>
      )}
      {on && <p style={{ color: C.muted, fontSize: '.8rem', margin: '.5rem 0 0' }}>Page khula rakho aur screen on rakho, tabhi awaaz aayegi.</p>}
    </div>
  );
}
