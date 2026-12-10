// Turns new balls into spoken commentary lines.
import { isLegal, replayInnings } from './cricket.js';
import { PHRASES } from './cricketPhrases.js';

const S = (x) => (x == null ? '' : String(x));
const pick = (arr, n) => arr[Math.abs(n) % arr.length];
const fill = (t, v) => t.replace(/\{(\w+)\}/g, (_, k) => (v[k] != null ? v[k] : ''));

export const ballKey = (b) => b.innings * 10000 + b.seq;

const gcd = (a, b) => (b ? gcd(b, a % b) : a);
// A step that visits every line of a list before repeating any, and looks random.
const stepFor = (len) => { let s = Math.max(1, Math.round(len * 0.618)); while (gcd(s, len) !== 1) s += 1; return s; };
const salt = (match) => S(match?.id).split('').reduce((m, c) => m + c.charCodeAt(0), 0);

// Which list of lines does this ball use?
function category(P, b) {
  if (b.is_wicket) {
    const k = b.wicket_kind;
    let name = 'other';
    if (k === 'bowled') name = 'bowled';
    else if (k === 'caught') name = b.fielder_id && S(b.fielder_id) === S(b.bowler_id) ? 'candb' : 'caught';
    else if (k === 'lbw') name = 'lbw';
    else if (k === 'run out') name = 'runout';
    else if (k === 'stumped') name = 'stumped';
    else if (k === 'hit wicket') name = 'hitwicket';
    return { key: `out.${name}`, list: P.out[name] };
  }
  const r = (b.runs_bat || 0) + (b.extra_runs || 0);
  if (b.extra_type === 'wide') return { key: 'wide', list: P.wide };
  if (b.extra_type === 'noball') return { key: 'noball', list: P.noball };
  if (b.extra_type === 'bye') return { key: 'bye', list: P.bye };
  if (b.extra_type === 'legbye') return { key: 'legbye', list: P.legbye };
  const name = r === 6 ? 'six' : r === 4 ? 'four' : r === 5 ? 'five' : r === 3 ? 'three' : r === 2 ? 'two' : r === 1 ? 'one' : 'dot';
  return { key: name, list: P[name] };
}

// Lines for every ball after `afterKey` (the last ball already spoken).
export function newLines({ match, balls, lang, name, teams, afterKey }) {
  const P = PHRASES[lang] || PHRASES.hi;
  const sorted = [...balls].sort((a, b) => a.innings - b.innings || a.seq - b.seq);
  const out = [];
  const counts = {};
  const off = salt(match);
  for (const b of sorted) {
    const { key, list } = category(P, b);
    const k = counts[key] || 0;
    counts[key] = k + 1;
    if (ballKey(b) <= afterKey) continue;
    const v = { bat: name(b.striker_id), bowl: name(b.bowler_id), fielder: b.fielder_id ? name(b.fielder_id) : name(b.bowler_id), out: name(b.out_player_id || b.striker_id) };
    out.push({ key: ballKey(b), text: fill(list[(off + k * stepFor(list.length)) % list.length], v) });
    if (isLegal(b)) {
      const upto = sorted.filter((x) => x.innings === b.innings && x.seq <= b.seq);
      const legal = upto.filter(isLegal).length;
      if (legal % 6 === 0) {
        const s = replayInnings(match, upto);
        if (!s.done) {
          const ok = counts.over || 0;
          counts.over = ok + 1;
          out.push({ key: ballKey(b), text: fill(P.over[(off + ok * stepFor(P.over.length)) % P.over.length], { over: legal / 6, team: teams[S(b.batting_team_id)]?.name || '', score: s.runs, wk: s.wickets }) });
        }
      }
    }
  }
  return out;
}

export function inningsEndLine({ lang, team, team2, score, wk, target }) {
  const P = PHRASES[lang] || PHRASES.hi;
  return fill(pick(P.inningsEnd, score + wk), { team, team2, score, wk, target });
}

export function resultLine({ lang, result, teams }) {
  const P = PHRASES[lang] || PHRASES.hi;
  if (result.by === 'tie') return pick(P.tie, 1);
  const unit = lang === 'en' ? (result.by === 'runs' ? (result.margin === 1 ? 'run' : 'runs') : result.margin === 1 ? 'wicket' : 'wickets') : result.by === 'runs' ? 'रन' : 'विकेट';
  return fill(pick(P.win, result.margin || 0), { team: teams[S(result.winner)]?.name || '', margin: result.margin, unit });
}

export const startLine = (lang) => pick((PHRASES[lang] || PHRASES.hi).start, Math.floor(Date.now() / 60000));
