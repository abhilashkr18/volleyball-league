'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { matchState } from '@/lib/cricket';
import { C, Logo, S, TEAM_COLORS } from './cricket/ui';
import SummaryTab from './cricket/SummaryTab';
import ScorecardTab from './cricket/ScorecardTab';
import StatsTab from './cricket/StatsTab';
import SuperstarTab from './cricket/SuperstarTab';
import BallsTab from './cricket/BallsTab';
import InfoTab from './cricket/InfoTab';
import WagonTab from './cricket/WagonTab';
import VoiceCommentary from './cricket/VoiceCommentary';
import MatchPdfButtons from './cricket/MatchPdfButtons';
import WinBar, { ProjectedScore } from './WinBar';
import { cricketWin } from '@/lib/winProb';

const TABS = [
  ['summary', 'Summary', SummaryTab], ['scorecard', 'Scorecard', ScorecardTab], ['wagon', 'Wagon', WagonTab], ['stats', 'Stats', StatsTab],
  ['superstar', 'Superstar', SuperstarTab], ['balls', 'Balls', BallsTab], ['info', 'Info', InfoTab],
];

// Cricket Match Center: live scoreboard + Summary / Scorecard / Stats / Superstar / Balls / Info tabs.
// `children` (optional) is shown above the tabs, e.g. the scoring console on the admin page.
export default function CricketLive({ match, initialBalls, names, teamA, teamB, children }) {
  const [sb] = useState(() => createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY));
  const [balls, setBalls] = useState(initialBalls);
  const [status, setStatus] = useState(match.status);
  const [tab, setTab] = useState('summary');

  useEffect(() => { setBalls(initialBalls); }, [initialBalls]);

  useEffect(() => {
    if (status === 'completed') return undefined;
    let alive = true;
    const load = async () => {
      const [{ data: b }, { data: m }] = await Promise.all([
        sb.from('cricket_balls').select('*').eq('match_id', match.id).order('innings').order('seq'),
        sb.from('matches').select('status').eq('id', match.id).maybeSingle(),
      ]);
      if (!alive) return;
      if (b) setBalls(b);
      if (m) setStatus(m.status);
    };
    let t;
    const soon = () => { clearTimeout(t); t = setTimeout(load, 300); };
    const ch = sb.channel(`cricket-${match.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'cricket_balls', filter: `match_id=eq.${match.id}` }, soon)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'matches', filter: `id=eq.${match.id}` }, soon)
      .subscribe();
    const poll = setInterval(load, 5000);
    return () => { alive = false; clearTimeout(t); clearInterval(poll); sb.removeChannel(ch); };
  }, [sb, match.id, status]);

  const name = useCallback((id) => names[S(id)] || 'Player', [names]);
  const ctx = useMemo(() => {
    const teams = { [S(teamA.id)]: teamA, [S(teamB.id)]: teamB };
    const hasToss = match.toss_winner_team_id && match.cr_toss_choice;
    const tw = S(match.toss_winner_team_id);
    const other = tw === S(teamA.id) ? S(teamB.id) : S(teamA.id);
    const first = hasToss ? (match.cr_toss_choice === 'bat' ? tw : other) : S(teamA.id);
    const second = first === S(teamA.id) ? S(teamB.id) : S(teamA.id);
    const st = matchState(match, balls);
    const live = status === 'live' && !st.result;
    return { match, balls, st, name, teams, first, second, hasToss, tw, live, status, teamA, teamB };
  }, [match, balls, name, teamA, teamB, status]);

  const { st, teams, first, second, hasToss, tw, live } = ctx;
  const started = balls.length > 0;
  const cur = st.current === 1 ? st.innings1 : st.innings2;
  const scoreOf = (tid) => (tid === first && started ? st.innings1 : tid === second && st.innings2 ? st.innings2 : null);
  const result = st.result
    ? st.result.by === 'tie' ? 'Match tied' : `${teams[S(st.result.winner)]?.name} won by ${st.result.margin} ${st.result.by === 'runs' ? 'run' : 'wicket'}${st.result.margin === 1 ? '' : 's'}`
    : null;
  const Active = (TABS.find((t) => t[0] === tab) || TABS[0])[2];
  const win = live && started ? cricketWin(match, st) : null;
  const chaseA = win && win.kind === 'chase' ? (second === S(teamA.id) ? win.chasePct : 100 - win.chasePct) : null;

  return (
    <div>
      <div style={{ background: 'linear-gradient(160deg, #0e4a63, #082231)', border: `1px solid ${C.line}`, borderBottom: `3px solid ${C.cyan}`, borderRadius: 20, padding: '1rem', boxShadow: '0 10px 34px rgba(34,211,238,.18)' }}>
        <p style={{ margin: '0 0 .6rem', display: 'flex', gap: '.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
          {live && <span style={{ background: C.red, color: '#fff', fontWeight: 800, fontSize: '.75rem', padding: '.2rem .6rem', borderRadius: 999 }}>● LIVE</span>}
          <span style={{ color: C.muted }}>Cricket · {match.cr_overs} overs{match.round_label ? ` · ${match.round_label}` : ''}</span>
        </p>
        {[teamA, teamB].map((t, i) => {
          const s = scoreOf(S(t.id));
          const batting = live && cur && S(t.id) === (st.current === 1 ? first : second);
          return (
            <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: '.8rem', padding: '.4rem 0' }}>
              <Logo t={t} size={48} />
              <b style={{ flex: 1, minWidth: 0, fontSize: '1.1rem', overflowWrap: 'anywhere', color: batting ? C.cyan : C.text }}>{t.name}{batting ? ' 🏏' : ''}</b>
              <span style={{ fontSize: '2rem', fontWeight: 800, lineHeight: 1, color: TEAM_COLORS[S(t.id) === first ? 0 : 1] }}>{s ? `${s.runs}/${s.wickets}` : '–'}</span>
              <span style={{ color: C.muted, minWidth: 54, textAlign: 'right' }}>{s ? `(${s.overs})` : ''}</span>
            </div>
          );
        })}
        <div style={{ borderTop: `1px solid ${C.line}`, marginTop: '.5rem', paddingTop: '.7rem', textAlign: 'center' }}>
          {result ? <b style={{ color: C.cyan, fontSize: '1.15rem' }}>{result}</b>
            : !started ? <span style={{ color: C.muted }}>{hasToss ? `${teams[tw]?.name} won the toss and chose to ${match.cr_toss_choice} first.` : 'The match has not started yet.'}</span>
            : st.current === 2 ? <b>{teams[second]?.name} need {st.need} run{st.need === 1 ? '' : 's'} from {st.ballsLeft} ball{st.ballsLeft === 1 ? '' : 's'}{st.requiredRate != null ? ` · RRR ${st.requiredRate}` : ''}</b>
            : <span>CRR <b>{cur.runRate}</b>{hasToss ? ` · ${teams[tw]?.name} won the toss` : ''}</span>}
        </div>
        {chaseA != null && <WinBar aName={teamA.name} bName={teamB.name} aPct={chaseA} aColor={TEAM_COLORS[S(teamA.id) === first ? 0 : 1]} bColor={TEAM_COLORS[S(teamB.id) === first ? 0 : 1]} note={`${teams[second]?.name} chasing ${st.target}`} />}
        {win && win.kind === 'proj' && <ProjectedScore team={teams[first]?.name} projected={win.projected} runs={win.runs} />}
        <VoiceCommentary ctx={ctx} />
        {started && <MatchPdfButtons matchId={match.id} done={!!st.result} />}
      </div>

      {children}

      <nav aria-label="Match tabs" style={{ position: 'sticky', top: 0, zIndex: 5, display: 'flex', gap: '.4rem', overflowX: 'auto', padding: '.7rem 0', marginTop: '.6rem', background: 'rgba(6,18,26,.92)', backdropFilter: 'blur(8px)' }}>
        {TABS.map(([k, l]) => (
          <button key={k} type="button" onClick={() => setTab(k)} aria-current={tab === k} style={{
            padding: '.55rem 1rem', borderRadius: 999, whiteSpace: 'nowrap', fontWeight: 800, boxShadow: 'none',
            background: tab === k ? C.cyan : 'transparent', color: tab === k ? '#06202c' : C.text, border: `2px solid ${tab === k ? C.cyan : C.line}`,
          }}>{l}</button>
        ))}
      </nav>

      <Active ctx={ctx} />
    </div>
  );
}
