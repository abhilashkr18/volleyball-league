'use client';
import { useEffect, useRef, useState } from 'react';
import { LANGS } from '@/lib/cricketPhrases';
import { ballKey, newLines, inningsEndLine, resultLine, startLine } from '@/lib/cricketVoice';
import { C, S } from './ui';

function pickVoice(want) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const vs = window.speechSynthesis.getVoices();
  const base = want.split('-')[0];
  return vs.find((v) => v.lang.replace('_', '-') === want) || vs.find((v) => v.lang.toLowerCase().startsWith(base)) || null;
}

// Spoken commentary: a button on the match page. Each new ball is read out in the chosen language.
export default function VoiceCommentary({ ctx }) {
  const { match, balls, st, name, teams, first, second, status } = ctx;
  const [on, setOn] = useState(false);
  const [lang, setLang] = useState('hi');
  const [supported, setSupported] = useState(true);
  const [noVoice, setNoVoice] = useState(false);
  const latest = balls.reduce((m, b) => Math.max(m, ballKey(b)), 0);
  const lastKey = useRef(latest);
  const inn1Done = useRef(!!st.innings1?.done);
  const resDone = useRef(!!st.result);

  useEffect(() => {
    if (!('speechSynthesis' in window)) { setSupported(false); return undefined; }
    try { const l = window.localStorage.getItem('cricketVoiceLang'); if (l && LANGS.some((x) => x.id === l)) setLang(l); } catch (e) { /* ignore */ }
    const check = () => setNoVoice(!pickVoice('hi-IN'));
    check();
    window.speechSynthesis.addEventListener?.('voiceschanged', check);
    return () => window.speechSynthesis.removeEventListener?.('voiceschanged', check);
  }, []);

  const say = (text, langId = lang) => {
    if (!text || !('speechSynthesis' in window)) return;
    const want = LANGS.find((l) => l.id === langId)?.voice || 'hi-IN';
    const u = new SpeechSynthesisUtterance(text);
    const v = pickVoice(want);
    u.lang = v ? v.lang : want;
    if (v) u.voice = v;
    u.rate = 0.95;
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

  return (
    <div style={{ marginTop: '.8rem', borderTop: `1px solid ${C.line}`, paddingTop: '.7rem' }}>
      <div style={{ display: 'flex', gap: '.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <button type="button" onClick={toggle} style={{
          padding: '.5rem 1rem', borderRadius: 999, fontWeight: 800, boxShadow: 'none',
          background: on ? C.cyan : 'transparent', color: on ? '#06202c' : C.text, border: `2px solid ${C.cyan}`,
        }}>{on ? '🔊 Commentary ON' : '🔇 Commentary'}</button>
        {on && LANGS.map((l) => (
          <button key={l.id} type="button" onClick={() => choose(l.id)} style={{
            padding: '.45rem .8rem', borderRadius: 999, fontWeight: 700, boxShadow: 'none',
            background: lang === l.id ? C.violet : 'transparent', color: lang === l.id ? '#06202c' : C.text, border: `2px solid ${C.violet}`,
          }}>{l.label}</button>
        ))}
      </div>
      {on && noVoice && lang !== 'en' && (
        <p style={{ color: C.muted, fontSize: '.8rem', margin: '.5rem 0 0' }}>
          Is phone mein Hindi voice nahi mili. Phone Settings, Language, Text-to-speech mein Hindi voice install kar lo. Tab tak English awaaz aa sakti hai.
        </p>
      )}
      {on && <p style={{ color: C.muted, fontSize: '.8rem', margin: '.5rem 0 0' }}>Page khula rakho aur screen on rakho, tabhi awaaz aayegi.</p>}
    </div>
  );
}
