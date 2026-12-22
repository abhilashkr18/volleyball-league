'use client';
import { useEffect, useState } from 'react';
import { useAuctionLive } from '@/lib/useAuctionLive';
import { teamStats, maxAllowedBid, minBidFor, canAct, rupee } from '@/lib/auction';

const nameOf = (l) => l.players?.full_name || l.foreign_name || 'Player';
const card = { border: '1px solid #444', borderRadius: 14, padding: '.8rem', marginBottom: '.8rem' };

export default function WarRoom({ auctionId, initial }) {
  const { state, connected } = useAuctionLive(auctionId, initial);
  const { auction: a, teams, lots } = state;
  const [mine, setMine] = useState('');
  const key = `gz_war_${auctionId}`;
  useEffect(() => { try { setMine(localStorage.getItem(key) || ''); } catch {} }, [key]);
  const pick = (v) => { setMine(v); try { localStorage.setItem(key, v); } catch {} };

  const stats = teamStats(teams, lots);
  const team = teams.find((t) => String(t.team_id) === mine);
  const st = team && stats[mine];
  const lot = lots.find((l) => l.id === a.current_lot_id && l.status === 'live');
  const slots = st ? Math.max(0, Number(a.max_squad) - st.count) : 0;
  const max = st && slots ? Math.max(0, maxAllowedBid(a, st)) : 0;
  const leading = lot && String(lot.leader_team_id) === mine;
  const big = (label, value) => (
    <div style={{ ...card, marginBottom: 0, textAlign: 'center' }}><div style={{ fontSize: '1.7rem', fontWeight: 800 }}>{value}</div><small className="muted">{label}</small></div>
  );

  return (
    <>
      {!connected && <p className="muted">Live connection jud raha hai…</p>}
      <select value={mine} onChange={(e) => pick(e.target.value)} style={{ width: '100%', padding: '.7rem', borderRadius: 10, marginBottom: '.8rem' }}>
        <option value="">Apni team chuno</option>
        {teams.map((t) => <option key={t.id} value={String(t.team_id)}>{t.teams?.name}</option>)}
      </select>

      {st && (
        <>
          <div style={card}>
            {lot ? (
              <>
                <h2 style={{ margin: 0 }}>{nameOf(lot)}</h2>
                <p>{lot.current_bid == null ? `Base ${rupee(lot.base_price)}` : `Boli ${rupee(lot.current_bid)}`}</p>
                <b style={{ fontSize: '1.2rem', color: leading ? '#22c55e' : canAct(a, st, lot) ? '#FFC83D' : '#f87171' }}>
                  {leading ? '🟢 Tum aage ho' : canAct(a, st, lot) ? `Agli boli kam se kam ${rupee(minBidFor(lot))}` : '🔴 Is player pe boli nahi laga sakte'}
                </b>
              </>
            ) : <p className="muted" style={{ margin: 0 }}>Agla player aane wala hai…</p>}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.6rem', marginBottom: '.8rem' }}>
            {big('Bacha paisa', rupee(st.left))}
            {big('Max boli', rupee(max))}
            {big('Khareede', st.count)}
            {big('Khali jagah', slots)}
          </div>
          <div style={card}>
            <b>Meri team</b>
            {st.count === 0 && <p className="muted">Abhi koi nahi.</p>}
            {lots.filter((l) => l.status === 'sold' && String(l.sold_team_id) === mine).map((l) => (
              <div key={l.id} style={{ display: 'flex', justifyContent: 'space-between' }}><span>{nameOf(l)}</span><span>{rupee(l.sold_price)}</span></div>
            ))}
          </div>
          <div style={card}>
            <b>Baaki teams</b>
            {teams.filter((t) => String(t.team_id) !== mine).map((t) => {
              const o = stats[String(t.team_id)];
              return <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between' }}><span>{t.teams?.name} ({o.count})</span><span>{rupee(o.left)}</span></div>;
            })}
          </div>
        </>
      )}
    </>
  );
}
