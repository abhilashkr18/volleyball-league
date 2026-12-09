// Turns new balls into spoken commentary lines.
import { isLegal, replayInnings } from './cricket.js';
import { PHRASES } from './cricketPhrases.js';

const S = (x) => (x == null ? '' : String(x));
const pick = (arr, n) => arr[Math.abs(n) % arr.length];
const fill = (t, v) => t.replace(/\{(\w+)\}/g, (_, k) => (v[k] != null ? v[k] : ''));

export const ballKey = (b) => b.innings * 10000 + b.seq;

function lineForBall(P, b, v, n) {
  if (b.is_wicket) {
    const kind = b.wicket_kind;
    const outs = P.out;
    let list = outs.other;
    if (kind === 'bowled') list = outs.bowled;
    else if (kind === 'caught') list = b.fielder_id && S(b.fielder_id) === S(b.bowler_id) ? outs.candb : outs.caught;
    else if (kind === 'lbw') list = outs.lbw;
    else if (kind === 'run out') list = outs.runout;
    else if (kind === 'stumped') list = outs.stumped;
    else if (kind === 'hit wicket') list = outs.hitwicket;
    return fill(pick(list, n), v);
  }
  const r = (b.runs_bat || 0) + (b.extra_runs || 0);
  if (b.extra_type === 'wide') return fill(pick(P.wide, n), v);
  if (b.extra_type === 'noball') return fill(pick(P.noball, n), v);
  if (b.extra_type === 'bye') return fill(pick(P.bye, n), v);
  if (b.extra_type === 'legbye') return fill(pick(P.legbye, n), v);
  if (r === 6) return fill(pick(P.six, n), v);
  if (r === 4) return fill(pick(P.four, n), v);
  if (r === 5) return fill(pick(P.five, n), v);
  if (r === 3) return fill(pick(P.three, n), v);
  if (r === 2) return fill(pick(P.two, n), v);
  if (r === 1) return fill(pick(P.one, n), v);
  return fill(pick(P.dot, n), v);
}

// Lines for every ball after `afterKey` (the last ball already spoken).
export function newLines({ match, balls, lang, name, teams, afterKey }) {
  const P = PHRASES[lang] || PHRASES.hi;
  const sorted = [...balls].sort((a, b) => a.innings - b.innings || a.seq - b.seq);
  const out = [];
  for (const b of sorted) {
    if (ballKey(b) <= afterKey) continue;
    const v = { bat: name(b.striker_id), bowl: name(b.bowler_id), fielder: b.fielder_id ? name(b.fielder_id) : name(b.bowler_id), out: name(b.out_player_id || b.striker_id) };
    out.push({ key: ballKey(b), text: lineForBall(P, b, v, b.seq + b.innings) });
    if (isLegal(b)) {
      const upto = sorted.filter((x) => x.innings === b.innings && x.seq <= b.seq);
      const legal = upto.filter(isLegal).length;
      if (legal % 6 === 0) {
        const s = replayInnings(match, upto);
        if (!s.done) {
          out.push({ key: ballKey(b), text: fill(pick(P.over, b.seq), { over: legal / 6, team: teams[S(b.batting_team_id)]?.name || '', score: s.runs, wk: s.wickets }) });
        }
      }
    }
  }
  return out;
}

export function inningsEndLine({ lang, team, team2, score, wk, target }) {
  const P = PHRASES[lang] || PHRASES.hi;
  return fill(P.inningsEnd[0], { team, team2, score, wk, target });
}

export function resultLine({ lang, result, teams }) {
  const P = PHRASES[lang] || PHRASES.hi;
  if (result.by === 'tie') return P.tie[0];
  const unit = lang === 'en' ? (result.by === 'runs' ? (result.margin === 1 ? 'run' : 'runs') : result.margin === 1 ? 'wicket' : 'wickets') : result.by === 'runs' ? 'रन' : 'विकेट';
  return fill(P.win[0], { team: teams[S(result.winner)]?.name || '', margin: result.margin, unit });
}

export const startLine = (lang) => (PHRASES[lang] || PHRASES.hi).start[0];
