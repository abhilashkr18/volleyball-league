'use client';
import { useEffect, useState } from 'react';
import { nextLot, placeBid, passTurn, markSold, markUnsold, undoLastBid, revertLastResult, setAuctionStatus, applyRtm } from '@/app/admin/auction-actions';
import { minBidFor, maxAllowedBid, rupee } from '@/lib/auction';
import AdminMic from './AdminMic';

const CHIPS = [100, 500, 1000, 2000, 5000];

export default function AuctionAdminControls({ a, lot, teamBy, stats, lots, refresh }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [amount, setAmount] = useState('');

  const tn = (id) => teamBy[String(id)]?.teams?.name || 'Team';
  const turnId = lot && lot.turn_team_id != null ? String(lot.turn_team_id) : null;
  const leaderId = lot && lot.leader_team_id != null ? String(lot.leader_team_id) : null;
  const min = lot ? minBidFor(lot) : 0;
  const max = turnId ? maxAllowedBid(a, stats[turnId]) : 0;

  useEffect(() => { if (lot) setAmount(String(minBidFor(lot))); }, [lot?.id, lot?.current_bid, lot?.turn_team_id]); // eslint-disable-line

  const run = async (fn, ...args) => {
    if (busy) return;
    setBusy(true); setErr(''); setMsg('');
    try {
      const r = await fn(...args);
      if (r?.error) setErr(r.error);
      if (r?.msg) setMsg(r.msg);
    } catch {
      setErr('Network problem. Check the connection and try again.');
    } finally {
      await refresh();
      setBusy(false);
    }
  };

  const [rtmTeam, setRtmTeam] = useState('');
  const last = lots.filter((l) => (l.status === 'sold' || l.status === 'unsold') && l.resolved_at).sort((x, y) => new Date(y.resolved_at) - new Date(x.resolved_at))[0];
  const rtmUsed = new Set(lots.filter((l) => l.rtm_from != null).map((l) => String(l.sold_team_id)));
  const rtmList = !lot && last && last.status === 'sold' && last.rtm_from == null && ['live', 'completed'].includes(a.status)
    ? Object.keys(stats).filter((id) => id !== String(last.sold_team_id) && !rtmUsed.has(id) && stats[id].count < Number(a.max_squad) && maxAllowedBid(a, stats[id]) >= Number(last.sold_price))
    : [];
  const pending = lots.filter((l) => l.status === 'pending').length;
  const base = lot ? Number(lot.current_bid ?? lot.base_price) : 0;

  return (
    <section className="ac">
      <h3>Admin control</h3>
      {err && <div className="err">{err}</div>}
      {msg && <div className="warn">{msg}</div>}

      {a.status === 'paused' && (
        <div className="row"><button className="go" disabled={busy} onClick={() => run(setAuctionStatus, a.id, 'live')}>▶ Resume auction</button></div>
      )}

      {a.status === 'live' && !lot && (
        <div className="row">
          <button className="go" disabled={busy} onClick={() => run(nextLot, a.id)}>▶ Next player (random)</button>
          <span className="muted">{pending} waiting</span>
        </div>
      )}

      {a.status === 'live' && lot && turnId && (
        <>
          <p style={{ margin: '.2rem 0' }}>Turn: <b>{tn(turnId)}</b> <span className="muted">· can bid {rupee(min)} to {rupee(max)}</span></p>
          <div className="row">
            <input inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^0-9]/g, ''))} aria-label="Bid amount" />
            <button className="go" disabled={busy || !amount} onClick={() => run(placeBid, a.id, amount)}>🔨 BID {rupee(Number(amount) || 0)}</button>
            <button className="go pass" disabled={busy} onClick={() => run(passTurn, a.id)}>PASS</button>
          </div>
          <div className="row">
            {lot.current_bid == null && <button className="chip" onClick={() => setAmount(String(min))}>Base {rupee(min)}</button>}
            {CHIPS.map((c) => <button key={c} className="chip" onClick={() => setAmount(String(base + c))}>+{c.toLocaleString('en-IN')}</button>)}
          </div>
        </>
      )}

      {a.status === 'live' && lot && !turnId && lot.current_bid != null && (
        <div className="row">
          <button className="go sold" disabled={busy} onClick={() => run(markSold, a.id)}>🔨 SOLD to {tn(leaderId)} for {rupee(lot.current_bid)}</button>
        </div>
      )}
      {a.status === 'live' && lot && !turnId && lot.current_bid == null && (
        <div className="row">
          <p className="muted" style={{ margin: 0 }}>Every team has passed.</p>
          <button className="go pass" disabled={busy} onClick={() => run(markUnsold, a.id)}>Mark UNSOLD</button>
        </div>
      )}

      {a.status === 'live' && lot && turnId && (
        <div className="row">
          {lot.current_bid != null && <button className="chip" disabled={busy} onClick={() => run(markSold, a.id)}>Hammer now: SOLD to {tn(leaderId)} at {rupee(lot.current_bid)}</button>}
          {lot.current_bid == null && <button className="chip" disabled={busy} onClick={() => run(markUnsold, a.id)}>Mark UNSOLD now</button>}
        </div>
      )}

      {rtmList.length > 0 && (
        <div className="row rtm">
          <b>🃏 RTM · {last.players?.full_name || last.foreign_name} · {rupee(last.sold_price)}</b>
          <select value={rtmTeam} onChange={(e) => setRtmTeam(e.target.value)} aria-label="RTM team">
            <option value="">Purani team chuno</option>
            {rtmList.map((id) => <option key={id} value={id}>{tn(id)}</option>)}
          </select>
          <button className="go" disabled={busy || !rtmList.includes(rtmTeam)} onClick={() => { if (window.confirm(`${tn(rtmTeam)} RTM lagaye?`)) run(applyRtm, a.id, rtmTeam); }}>RTM LAGAO</button>
        </div>
      )}

      <AdminMic />

      <div className="row" style={{ marginTop: '.9rem' }}>
        {a.status === 'live' && lot && lot.current_bid != null && <button className="danger" disabled={busy} onClick={() => run(undoLastBid, a.id)}>↩ Undo last bid</button>}
        {['live', 'paused', 'completed'].includes(a.status) && !lot && <button className="danger" disabled={busy} onClick={() => { if (window.confirm('Take back the last SOLD / UNSOLD result?')) run(revertLastResult, a.id); }}>↩ Take back last result</button>}
        {a.status === 'live' && <button className="danger" disabled={busy} onClick={() => run(setAuctionStatus, a.id, 'paused')}>⏸ Pause</button>}
        {['live', 'paused'].includes(a.status) && !lot && <button className="danger" disabled={busy} onClick={() => { if (window.confirm('End the auction now? Players still waiting will not be auctioned.')) run(setAuctionStatus, a.id, 'completed'); }}>■ End auction</button>}
      </div>
    </section>
  );
}
