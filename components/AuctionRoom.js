'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Avatar from '@/components/Avatar';
import { useAuctionLive } from '@/lib/useAuctionLive';
import { teamStats, rupee } from '@/lib/auction';
import AuctionStyles from './AuctionStyles';
import SoldShare from './SoldShare';
import PlayerHistory from './PlayerHistory';
import AuctionAdminControls from './AuctionAdminControls';
import AuctionCommentary from './AuctionCommentary';

const LABEL = { setup: 'STARTING SOON', live: 'LIVE', paused: 'PAUSED', completed: 'COMPLETED' };
const nameOf = (l) => l.players?.full_name || l.foreign_name || 'Player';
const photoOf = (l) => l.players?.photo_url || null;

function Logo({ t, sm }) {
  const cls = `au-logo${sm ? ' sm' : ''}`;
  return t?.teams?.logo_url ? <Avatar thumb="sm" className={cls} src={t.teams.logo_url} alt="" /> : <span className={cls}>{(t?.teams?.name || '?')[0]}</span>;
}
function Face({ l, cls = 'av' }) {
  const p = photoOf(l);
  return p ? <Avatar thumb="md" className={cls} src={p} alt="" /> : <span className={cls}>{nameOf(l)[0]}</span>;
}

export default function AuctionRoom({ auctionId, initial, compName, sportName, isAdmin = false }) {
  const { state, connected, refresh } = useAuctionLive(auctionId, initial);
  const { auction: a, teams, lots, bids } = state;
  const [tab, setTab] = useState('teams');
  const [flash, setFlash] = useState(null);
  const [pop, setPop] = useState(0);

  const stats = useMemo(() => teamStats(teams, lots), [teams, lots]);
  const teamBy = useMemo(() => Object.fromEntries(teams.map((t) => [String(t.team_id), t])), [teams]);
  const lot = lots.find((l) => l.id === a.current_lot_id && l.status === 'live') || null;
  const leader = lot && lot.leader_team_id != null ? teamBy[String(lot.leader_team_id)] : null;
  const turn = lot && lot.turn_team_id != null ? teamBy[String(lot.turn_team_id)] : null;
  const lotBids = lot ? bids.filter((b) => b.lot_id === lot.id).slice(0, 6) : [];
  const passed = new Set((lot?.passed || []).map(String));

  // Pop animation when the price changes.
  useEffect(() => { setPop((n) => n + 1); }, [lot?.current_bid, lot?.id]);

  // SOLD / UNSOLD splash when a player's result arrives.
  const seen = useRef(null);
  useEffect(() => {
    const now = Object.fromEntries(lots.map((l) => [l.id, `${l.status}|${l.rtm_from || ''}`]));
    if (seen.current) {
      for (const l of lots) {
        const was = seen.current[l.id];
        if (!was || was === now[l.id] || (l.status !== 'sold' && l.status !== 'unsold')) continue;
        const kind = l.status === 'sold' && l.rtm_from ? 'rtm' : l.status;
        setFlash({ key: `${l.id}-${now[l.id]}`, kind, name: nameOf(l), team: l.sold_team_id != null ? teamBy[String(l.sold_team_id)] : null, price: l.sold_price });
      }
    }
    seen.current = now;
  }, [lots, teamBy]);
  useEffect(() => {
    if (!flash) return undefined;
    const t = setTimeout(() => setFlash(null), 7000);
    return () => clearTimeout(t);
  }, [flash]);

  const sold = lots.filter((l) => l.status === 'sold').sort((x, y) => new Date(y.resolved_at) - new Date(x.resolved_at));
  const unsold = lots.filter((l) => l.status === 'unsold');
  const waiting = lots.filter((l) => l.status === 'pending');
  const spentAll = sold.reduce((n, l) => n + (Number(l.sold_price) || 0), 0);

  let banner = null;
  if (lot) {
    if (turn) banner = <div className="au-banner">🔔 {turn.teams?.name}&apos;s turn to bid</div>;
    else if (lot.current_bid != null) banner = <div className="au-banner final">FINAL CALL · going once · going twice…</div>;
    else banner = <div className="au-banner">No takers yet</div>;
  }

  return (
    <div className="au">
      <AuctionStyles />
      <AuctionCommentary a={a} teams={teams} lots={lots} lot={lot} bids={bids} teamBy={teamBy} compName={compName} sportName={sportName} />
      <div className="au-head">
        <h1>{compName} <em style={{ color: 'var(--or)', fontStyle: 'normal' }}>Auction</em></h1>
        <span className={`au-pill ${a.status}`}>{LABEL[a.status]}</span>
        <span className={`au-conn${connected ? ' on' : ''}`}>{connected ? '● live link' : '○ refreshing'}</span>
      </div>
      <div className="au-count">
        <span><b>{lots.length}</b>players</span>
        <span><b>{sold.length}</b>sold</span>
        <span><b>{unsold.length}</b>unsold</span>
        <span><b>{waiting.length + (lot ? 1 : 0)}</b>to go</span>
        {a.round > 1 && <span><b>2</b>round</span>}
        {sportName && <span>{sportName}</span>}
      </div>

      <section className={`au-stage${lot ? ' hot' : ''}`}>
        {lot ? (
          <>
            {lot.order_no ? <div className="au-lotno">LOT #{lot.order_no}{lot.round > 1 ? ' · ROUND 2' : ''}</div> : null}
            <div className="au-main">
              <Face l={lot} cls="au-photo" />
              <div>
                <h2 className="au-name">{nameOf(lot)}</h2>
                <div className="au-tags">
                  {lot.skill && <span className="au-tag skill">{lot.skill}</span>}
                  {lot.is_foreign && <span className="au-tag foreign">Outside player</span>}
                  {lot.players?.player_code && <span className="au-tag">{lot.players.player_code}</span>}
                  <span className="au-tag base">Base {rupee(lot.base_price)}</span>
                </div>
              </div>
            </div>
            <PlayerHistory lotId={lot.id} />
            <div className="au-bidbox">
              <div>
                <div className="au-bidlab">{lot.current_bid == null ? 'Opening price' : 'Current bid'}</div>
                <div key={pop} className="au-bid pop">{rupee(lot.current_bid ?? lot.base_price)}</div>
              </div>
              {leader && (
                <div className="au-leader">
                  <Logo t={leader} />
                  <div><div className="au-bidlab">Highest bidder</div><b>{leader.teams?.name}</b></div>
                </div>
              )}
            </div>
            {banner}
            {lotBids.length > 0 && (
              <div className="au-ticker">
                {lotBids.map((b) => (
                  <div key={b.id}><span>{teamBy[String(b.team_id)]?.teams?.name || 'Team'}</span><b>{rupee(b.amount)}</b></div>
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="au-wait">
            {a.status === 'setup' && <><div style={{ fontSize: '3rem' }}>🔨</div><h2>Auction starts soon</h2><p className="muted">Teams and players are being set up. Keep this page open.</p></>}
            {a.status === 'live' && <><div style={{ fontSize: '3rem' }}>⏳</div><h2>Next player coming up</h2><p className="muted">{waiting.length} player{waiting.length === 1 ? '' : 's'} still to go.</p></>}
            {a.status === 'paused' && <><div style={{ fontSize: '3rem' }}>⏸</div><h2>Auction paused</h2><p className="muted">It will continue in a moment.</p></>}
            {a.status === 'completed' && <><div style={{ fontSize: '3rem' }}>🏁</div><h2>Auction complete</h2><p className="muted">{sold.length} players sold for {rupee(spentAll)} in total.</p><p><a className="btn" href={`/auction/${a.competition_id}/report`}>📄 Full auction report (PDF)</a></p>{isAdmin && <p><a className="btn" href={`/admin/tournament/${a.competition_id}`}>🏆 Start Tournament</a></p>}<p><a className="btn ghost" href={`/tournament/${a.competition_id}`}>Tournament page dekho</a></p></>}
          </div>
        )}
      </section>

      {isAdmin && <AuctionAdminControls a={a} lot={lot} teamBy={teamBy} stats={stats} lots={lots} refresh={refresh} />}

      <div className="au-teams">
        {teams.map((t) => {
          const id = String(t.team_id);
          const st = stats[id] || { left: 0, count: 0, spent: 0, purse: 0 };
          const pct = st.purse > 0 ? Math.max(0, Math.min(100, (st.left / st.purse) * 100)) : 0;
          const isTurn = turn && String(turn.team_id) === id;
          const isLead = leader && String(leader.team_id) === id;
          return (
            <div key={t.id} className={`au-team${isTurn ? ' turn' : ''}${isLead ? ' lead' : ''}`}>
              {isTurn && <span className="au-flag t">YOUR TURN</span>}
              {!isTurn && isLead && <span className="au-flag l">LEADING</span>}
              {!isTurn && !isLead && lot && passed.has(id) && <span className="au-flag p">PASSED</span>}
              <div className="top">
                <Logo t={t} sm />
                <div><div className="nm">{t.teams?.name}</div>{t.owner_name && <div className="ow">Owner: {t.owner_name}</div>}</div>
              </div>
              <div className="au-bar"><i style={{ width: `${pct}%` }} /></div>
              <div className="row2"><span>Purse left <b>{rupee(st.left)}</b></span><span>Squad <b>{st.count}/{a.max_squad}</b></span></div>
            </div>
          );
        })}
      </div>

      <div className="au-tabs" role="tablist">
        {[['teams', 'Squads'], ['sold', `Sold (${sold.length})`], ['pool', `Still to come (${waiting.length + unsold.length})`]].map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>

      {tab === 'teams' && (
        <div className="au-squads">
          {teams.map((t) => {
            const mine = sold.filter((l) => String(l.sold_team_id) === String(t.team_id));
            return (
              <section key={t.id} className="box">
                <div style={{ display: 'flex', alignItems: 'center', gap: '.6rem', marginBottom: '.5rem' }}><Logo t={t} sm /><h3 style={{ margin: 0 }}>{t.teams?.name}</h3></div>
                {mine.length === 0 && <p className="muted">No players yet.</p>}
                <div className="au-list">
                  {mine.map((l) => (
                    <div key={l.id} className="au-item"><Face l={l} /><span className="grow"><b>{nameOf(l)}</b><span className="muted">{[l.skill, l.is_foreign ? 'Outside' : null].filter(Boolean).join(' · ')}</span></span><span className="au-price">{rupee(l.sold_price)}</span></div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {tab === 'sold' && (
        <div className="au-list">
          {sold.length === 0 && <p className="muted">No player has been sold yet.</p>}
          {sold.map((l) => {
            const t = teamBy[String(l.sold_team_id)];
            return (
              <div key={l.id} className="au-item"><Face l={l} /><span className="grow"><b>{nameOf(l)}</b><span className="muted">{[l.skill, t?.teams?.name].filter(Boolean).join(' · ')}</span></span><span className="au-price">{rupee(l.sold_price)}</span><SoldShare compId={a.competition_id} name={nameOf(l)} photo={l.players?.photo_url} team={t?.teams?.name || 'Team'} logo={t?.teams?.logo_url} price={l.sold_price} comp={compName} /></div>
            );
          })}
        </div>
      )}

      {tab === 'pool' && (
        <div className="au-list">
          {waiting.length + unsold.length === 0 && <p className="muted">Everyone has been auctioned.</p>}
          {[...waiting, ...unsold].map((l) => (
            <div key={l.id} className="au-item"><Face l={l} /><span className="grow"><b>{nameOf(l)}</b><span className="muted">{[l.skill, l.is_foreign ? 'Outside' : null, l.status === 'unsold' ? 'Unsold' : null].filter(Boolean).join(' · ')}</span></span><span className="au-price">{rupee(l.base_price)}</span></div>
          ))}
        </div>
      )}

      {flash && (
        <div className={`au-sold${flash.kind === 'unsold' ? ' un' : ''}`} onClick={() => setFlash(null)} role="dialog" aria-label={flash.kind === 'unsold' ? 'Player unsold' : 'Player sold'}>
          {flash.kind !== 'unsold' && <div className="au-conf" aria-hidden="true">{Array.from({ length: 18 }).map((_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 6) * 0.35}s` }}>{['🎉', '✨', '🏆', '🔨'][i % 4]}</i>)}</div>}
          <div className="card">
            <div className="big">{flash.kind === 'rtm' ? '🃏 RTM!' : flash.kind === 'sold' ? 'SOLD!' : 'UNSOLD'}</div>
            <p className="pn">{flash.name}</p>
            {flash.kind !== 'unsold' && (
              <>
                <p className="pr">{rupee(flash.price)}</p>
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '.6rem' }}>
                  {flash.team && <Logo t={flash.team} />}
                  <b style={{ fontFamily: 'var(--font-head)', fontSize: '1.6rem', textTransform: 'uppercase', fontWeight: 400 }}>{flash.team?.teams?.name}</b>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
