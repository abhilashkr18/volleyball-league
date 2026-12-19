'use client';
import { useEffect, useState } from 'react';
import { LANGS } from '@/lib/cricketPhrases';
import { startLine } from '@/lib/cricketVoice';
import { speak } from '@/lib/audioEngine';
import { SoundButton, VoiceOptions, useCricketSound } from '@/components/SoundBits';
import { C } from './ui';

// Spoken commentary + stadium sound. It switches on by itself (after the first tap anywhere on the page).
// The big button above turns it off and on. Female voice by default; tone changes with the moment.
export default function VoiceCommentary({ ctx }) {
  const { match, balls, st, name, teams, first, second, status } = ctx;
  const [lang, setLang] = useState('bho');
  useEffect(() => {
    try { const l = window.localStorage.getItem('cricketVoiceLang'); if (l && LANGS.some((x) => x.id === l)) setLang(l); } catch (e) { /* ignore */ }
  }, []);
  const voiceLang = LANGS.find((l) => l.id === lang)?.voice || 'hi-IN';
  const snd = useCricketSound({ active: status !== 'completed', match, balls, st, name, teams, first, second, lang, voiceLang });

  if (status === 'completed') return null;

  const sample = (id) => speak(startLine(id), { lang: LANGS.find((l) => l.id === id)?.voice || 'hi-IN', tone: 'fun' });
  const choose = (id) => {
    setLang(id);
    try { window.localStorage.setItem('cricketVoiceLang', id); } catch (e) { /* ignore */ }
    try { window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
    sample(id);
  };

  return (
    <div style={{ marginTop: '.8rem', borderTop: `1px solid ${C.line}`, paddingTop: '.7rem' }}>
      <SoundButton variant="card" />
      <div style={{ display: 'flex', gap: '.4rem', flexWrap: 'wrap', alignItems: 'center', marginTop: '.6rem' }}>
        {LANGS.map((l) => (
          <button key={l.id} type="button" onClick={() => choose(l.id)} style={{
            padding: '.45rem .8rem', borderRadius: 999, fontWeight: 700, boxShadow: 'none',
            background: lang === l.id ? C.violet : 'transparent', color: lang === l.id ? '#06202c' : C.text, border: `2px solid ${C.violet}`,
          }}>{l.label}</button>
        ))}
      </div>
      {snd.on && <VoiceOptions onPick={() => sample(lang)} />}
      {snd.on && <p style={{ color: C.muted, fontSize: '.8rem', margin: '.5rem 0 0' }}>Page khula rakho aur screen on rakho, tabhi awaaz aayegi. Pehli baar screen par ek baar tap karna padta hai.</p>}
    </div>
  );
}
