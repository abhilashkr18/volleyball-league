import { C, Panel, S } from './ui';

const row = (k, v) => v ? (
  <div key={k} style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', padding: '.55rem 0', borderTop: `1px solid ${C.line}55` }}>
    <span style={{ color: C.muted }}>{k}</span><b style={{ textAlign: 'right', overflowWrap: 'anywhere' }}>{v}</b>
  </div>
) : null;

export default function InfoTab({ ctx }) {
  const { match, name, teams, first } = ctx;
  const tw = match.toss_winner_team_id ? teams[S(match.toss_winner_team_id)]?.name : null;
  const when = match.scheduled_at ? new Date(match.scheduled_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }) : null;
  const xi = (ids, tid) => (
    <div style={{ marginTop: '.4rem' }}>
      <b style={{ color: C.cyan }}>{teams[S(tid)]?.name}</b>
      <div style={{ color: C.text, marginTop: '.3rem', lineHeight: 1.7 }}>{(ids || []).length ? ids.map((id) => name(id)).join(' · ') : <span style={{ color: C.muted }}>Playing XI not selected yet</span>}</div>
    </div>
  );
  return (
    <div>
      <Panel title="Match info">
        {row('Match', `${teams[S(match.team_a_id)]?.name} vs ${teams[S(match.team_b_id)]?.name}`)}
        {row('Competition', match.competitions?.name)}
        {row('Round', match.round_label)}
        {row('Date and time', when)}
        {row('Venue', match.venue)}
        {row('Format', `${match.cr_overs} overs per innings, ${match.cr_players} players a side`)}
        {row('Toss', tw ? `${tw} won and chose to ${match.cr_toss_choice} first` : 'Not done yet')}
        {row('Batting first', tw ? teams[S(first)]?.name : null)}
        {row('Wide ball', match.cr_wide_run ? '1 run, bowled again' : 'No run, bowled again')}
        {row('No ball', match.cr_noball_run ? '1 run, bowled again' : 'No run, bowled again')}
        {row('Status', match.status === 'completed' ? 'Completed' : match.status === 'live' ? 'Live' : 'Upcoming')}
      </Panel>
      <Panel title="Playing XI">
        {xi(match.cr_xi_a, match.team_a_id)}
        <div style={{ height: '.8rem' }} />
        {xi(match.cr_xi_b, match.team_b_id)}
      </Panel>
    </div>
  );
}
