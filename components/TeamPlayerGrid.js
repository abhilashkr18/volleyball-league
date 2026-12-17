'use client';
import { useState } from 'react';
import Avatar from '@/components/Avatar';
import { cAddPlayersToTeam } from '@/app/admin/competition-actions';

// Photo grid of all players with an ID. Tap to tick, then Save adds them all to the team.
export default function TeamPlayerGrid({ competitionId, teamId, players }) {
  const [q, setQ] = useState('');
  const [picked, setPicked] = useState([]);
  const query = q.trim().toLowerCase();
  const list = players.filter((p) => !query || p.full_name.toLowerCase().includes(query) || p.player_code.toLowerCase().includes(query));
  const toggle = (id) => setPicked((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));

  return (
    <form action={cAddPlayersToTeam}>
      <input type="hidden" name="competition_id" value={competitionId} />
      <input type="hidden" name="team_id" value={teamId} />
      {picked.map((id) => <input key={id} type="hidden" name="pid" value={id} />)}
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or GZM ID" aria-label="Search players" style={{ marginBottom: '.8rem' }} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(96px, 1fr))', gap: '.6rem' }}>
        {list.map((p) => {
          const on = picked.includes(p.id);
          return (
            <button key={p.id} type="button" disabled={!!p.takenBy} onClick={() => toggle(p.id)} style={{
              position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '.35rem',
              padding: '.6rem .3rem', borderRadius: 14, background: on ? 'rgba(255,106,0,.18)' : 'var(--panel2)',
              border: `2px solid ${on ? 'var(--or)' : 'var(--line)'}`, color: 'var(--text)', boxShadow: 'none',
              opacity: p.takenBy ? 0.4 : 1, minWidth: 0,
            }}>
              {p.photo_url
                ? <Avatar thumb="sm" src={p.photo_url} alt="" style={{ width: 64, height: 64, borderRadius: '50%', objectFit: 'cover' }} />
                : <span style={{ width: 64, height: 64, borderRadius: '50%', display: 'grid', placeItems: 'center', background: 'var(--panel)', fontWeight: 700, fontSize: '1.4rem' }}>{p.full_name[0]}</span>}
              <span style={{ fontSize: '.85rem', fontWeight: 700, lineHeight: 1.2, textAlign: 'center', overflowWrap: 'anywhere' }}>{p.full_name}</span>
              <span style={{ fontSize: '.7rem', color: 'var(--or)' }}>{p.takenBy ? `In ${p.takenBy}` : p.player_code}</span>
              {on && <span style={{ position: 'absolute', top: 6, right: 6, width: 22, height: 22, borderRadius: '50%', background: 'var(--or)', color: '#000', display: 'grid', placeItems: 'center', fontWeight: 800 }}>✓</span>}
            </button>
          );
        })}
      </div>
      {list.length === 0 && <p className="muted">No player found.</p>}
      <div style={{ position: 'sticky', bottom: 0, padding: '.8rem 0', background: 'var(--panel)', textAlign: 'center' }}>
        <button type="submit" disabled={!picked.length} style={{ fontSize: '1.1rem', padding: '.8rem 2rem' }}>
          {picked.length ? `Save ${picked.length} player${picked.length === 1 ? '' : 's'} to team` : 'Tap players to select'}
        </button>
      </div>
    </form>
  );
}
