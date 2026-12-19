// Decides which stadium sound and which mood of voice fits each ball / rally.
import { ballLabel } from '@/lib/cricket';

// ---- cricket: one ball -> { cue, tone, kind }
export function ballCue(match, b) {
  if (b.is_wicket) return { cue: 'wicket', tone: 'serious', kind: 'out' };
  if (b.extra_type === 'wide' || b.extra_type === 'noball') return { cue: 'whistle', tone: 'fun', kind: null };
  const runs = b.runs_bat || 0;
  if (runs >= 6) return { cue: 'six', tone: 'hype', kind: 'hype' };
  if (runs === 4) return { cue: 'four', tone: 'hype', kind: 'hype' };
  const total = runs + (b.extra_runs || 0);
  if (total === 0) return { cue: null, tone: Math.random() < 0.5 ? 'calm' : 'fun', kind: null };
  return { cue: total >= 2 ? 'clap' : null, tone: 'calm', kind: null };
}
export const labelOf = ballLabel;

// ---- volleyball: new commentary lines -> sound + mood for each line
// Keys come from lib/volleyVoice: rally = set*10000+seq, set end = +.5, match end = +.75, story = +.25
export function volleyCues(fresh, rallies, setNo) {
  const byKey = {};
  rallies.forEach((r) => { byKey[setNo * 10000 + r.seq] = r; });
  const cues = [];
  const items = fresh.map((l) => {
    const f = l.key % 1;
    const near = (x) => Math.abs(f - x) < 0.0005;
    let c = { cue: null, tone: 'calm', kind: null };
    if (near(0.75)) c = { cue: 'win', tone: 'hype', kind: 'hype' };
    else if (near(0.5)) c = { cue: 'setwin', tone: 'hype', kind: 'hype' };
    else if (near(0.25)) c = { cue: null, tone: 'hype', kind: null };
    else if (f === 0) {
      const r = byKey[l.key];
      if (r) {
        if (r.action === 'kill' || r.action === 'ace') c = { cue: 'cheer', tone: 'hype', kind: 'hype' };
        else if (r.action === 'block') c = { cue: 'block', tone: 'hype', kind: 'hype' };
        else if (r.action === 'opp_error') c = { cue: 'clap', tone: 'fun', kind: null };
        else c = { cue: 'whistle', tone: 'serious', kind: null };
      }
    }
    cues.push(c);
    return { text: l.text, tone: c.tone, kind: c.kind };
  });
  return { cues, items };
}

// ---- a little human touch: sometimes start with a short reaction
const HIT_HI = ['अरे वाह!', 'क्या बात है!', 'ज़बरदस्त!', 'ओये होये!', 'शाबाश!'];
const HIT_EN = ['Wow!', 'What a shot!', 'Absolutely brilliant!', 'Oh yes!'];
const OUT_HI = ['ओह हो!', 'अरे अरे!', 'आह!'];
const OUT_EN = ['Oh no!', 'And he is gone!'];
let n = 0;
export function flavor(text, kind, lang) {
  if (!kind || !text) return text;
  n += 1;
  if (n % 4 !== 0) return text;
  const en = lang === 'en';
  const list = kind === 'out' ? (en ? OUT_EN : OUT_HI) : (en ? HIT_EN : HIT_HI);
  return `${list[Math.floor(n / 4) % list.length]} ${text}`;
}

// ---- volleyball on the TV pages (they only know set scores)
export function setCallout({ lang, team, a, b, setNo, kind }) {
  const en = lang === 'en';
  if (kind === 'match') return en ? `${team} win the match!` : `${team} ने मैच जीत लिया!`;
  if (kind === 'set') return en ? `${team} take set ${setNo}, ${a} ${b}.` : `${team} ने सेट ${setNo} जीता, ${a} ${b}।`;
  return en ? `Point ${team}. ${a} ${b}.` : `${team} का पॉइंट। ${a} ${b}।`;
}
