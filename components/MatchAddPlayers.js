import { addMatchPlayer } from '@/app/admin/tournament-actions';

// "Add players" box for a match: GZM member (list or GZM ID) or foreign guest (name only).
// players: [{ id, full_name, player_code }] not yet in a team of this competition.
export default function MatchAddPlayers({ cid, mid, teams, players, from, cardClass = 'panel' }) {
  const field = { width: '100%', boxSizing: 'border-box', margin: '.2rem 0 .6rem' };
  return (
    <details className={cardClass} open={false}>
      <summary style={{ fontSize: '1.15rem', fontWeight: 800, cursor: 'pointer' }}>➕ Add players{from === 'sub' ? ' (goes straight into the playing XI)' : ''}</summary>
      <p className="muted" style={{ marginTop: '.5rem' }}>Naya khiladi last moment me aa gaya? GZM member ko list se chuno ya GZM ID likho. Bahar wale (foreign) ka sirf naam likho, uska GZM ID nahi banega.</p>
      {(teams || []).map((t) => (
        <form key={t.id} action={addMatchPlayer} style={{ borderTop: '1px solid rgba(255,255,255,.12)', paddingTop: '.6rem', marginTop: '.6rem' }}>
          <input type="hidden" name="competition_id" value={cid} />
          <input type="hidden" name="match_id" value={mid} />
          <input type="hidden" name="team_id" value={t.id} />
          <input type="hidden" name="from" value={from} />
          <b>{t.name}</b>
          <label>GZM member chuno</label>
          <select name="pick" defaultValue="" style={field}>
            <option value="">— chuno —</option>
            {(players || []).map((p) => <option key={p.id} value={p.id}>{p.full_name} · {p.player_code}</option>)}
          </select>
          <label>ya GZM ID likho</label>
          <input name="code" placeholder="GZM-000123" maxLength={20} style={field} />
          <label>ya foreign (guest) ka naam</label>
          <input name="name" placeholder="Guest player ka naam" maxLength={50} style={field} />
          <button type="submit">➕ Add to {t.name}</button>
        </form>
      ))}
    </details>
  );
}
