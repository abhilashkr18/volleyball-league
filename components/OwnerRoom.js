'use client';
import { useEffect, useRef, useState } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { fetchAuction, teamStats, maxAllowedBid, rupee } from '@/lib/auction';

const nameOf = (l) => l.players?.full_name || l.foreign_name || 'Player';
const box = { border: '3px solid #F97316', borderRadius: 16, padding: '.9rem', marginBottom: '.8rem' };
const btn = { width: '100%', padding: '1.1rem', fontSize: '1.5rem', fontWeight: 900, borderRadius: 14, border: 0, marginTop: '.6rem', color: '#111' };
const inp = { width: '100%', padding: '.8rem', borderRadius: 10, border: '2px solid #555', background: 'transparent', color: 'inherit', marginBottom: '.6rem' };

export default function OwnerRoom({ auctionId }) {
  const sb = useRef(null);
  const [me, setMe] = useState(null);
  const [s, setS] = useState(null);
  const [room, setRoom] = useState(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [voice, setVoice] = useState(false);
  const lastBid = useRef(null);
  const key = `gz_owner_${auctionId}`;

  useEffect(() => {
    sb.current = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
    try { setMe(JSON.parse(localStorage.getItem(key))); } catch {}
  }, [key]);

  async function pull() {
    const [a, r] = await Promise.all([
      fetchAuction(sb.current, auctionId),
      sb.current.from('gz_owner_room').select('is_on,step').eq('auction_id', String(auctionId)).maybeSingle(),
    ]);
    if (a) setS(a);
    setRoom(r.data);
  }
  useEffect(() => {
    if (!me) return undefined;
    pull().catch(() => {});
    const t = setInterval(() => pull().catch(() => {}), 1500);
    return () => clearInterval(t);
  }, [me]);

  const lot = s?.lots.find((l) => l.id === s.auction.current_lot_id && l.status === 'live');
  const teamName = (id) => s?.teams.find((t) => String(t.team_id) === String(id))?.teams?.name || 'Team';

  useEffect(() => {
    if (!lot) return;
    const k = `${lot.id}|${lot.current_bid}`;
    if (lastBid.current === k) return;
    lastBid.current = k;
    if (!voice) return;
    try {
      const u = new SpeechSynthesisUtterance(lot.current_bid == null ? `अब बोली में ${nameOf(lot)}` : `${teamName(lot.leader_team_id)} की बोली, ${lot.current_bid} रुपये`);
      u.lang = 'hi-IN';
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    } catch {}
  }, [lot?.id, lot?.current_bid, voice]);

  async function login(e) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const { data, error } = await sb.current.rpc('gz_owner_login', { p_auction: String(auctionId), p_uid: fd.get('uid'), p_pin: fd.get('pin') });
    if (error || data?.error) return setMsg(data?.error || 'Login nahi hua. Dobara try karo.');
    setMsg('');
    try { localStorage.setItem(key, JSON.stringify(data)); } catch {}
    setMe(data);
  }
  function logout() { try { localStorage.removeItem(key); } catch {} setMe(null); setS(null); }

  async function act(amount, pass) {
    setBusy(true); setMsg('');
    const { data, error } = await sb.current.rpc('gz_owner_act', { p_token: me.token, p_lot: String(lot.id), p_amount: amount, p_pass: pass });
    if (error) setMsg('Network gadbad. Admin ko bolo.');
    else if (data?.error) setMsg(data.error);
    await pull().catch(() => {});
    setBusy(false);
  }

  if (!me) return (
    <form onSubmit={login} style={box}>
      <input style={inp} name="uid" required placeholder="Owner UID" autoCapitalize="characters" />
      <input style={inp} name="pin" required placeholder="6 ank ka PIN" inputMode="numeric" maxLength={6} />
      <button style={{ ...btn, background: '#F97316' }}>LOGIN</button>
      {msg && <p>{msg}</p>}
    </form>
  );
  if (!s) return <p className="muted">Load ho raha hai…</p>;

  const stats = teamStats(s.teams, s.lots);
  const st = stats[String(me.team)];
  if (!st) return <p>Ye team is auction me nahi hai. <button type="button" onClick={logout}>Logout</button></p>;
  const full = st.count >= Number(s.auction.max_squad);
  const max = full ? 0 : Math.max(0, maxAllowedBid(s.auction, st));
  const step = room?.step || 100;
  const min = lot ? (lot.current_bid == null ? Number(lot.base_price) : Number(lot.current_bid) + step) : 0;
  const myTurn = lot && String(lot.turn_team_id) === String(me.team) && s.auction.status === 'live';
  const rtmUsed = s.lots.some((l) => l.rtm_from != null && String(l.sold_team_id) === String(me.team));

  return (
    <>
      <p style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <b style={{ fontSize: '1.3rem' }}>👑 {teamName(me.team)}</b>
        <span><button type="button" onClick={() => setVoice(!voice)}>{voice ? '🔊' : '🔇 Awaaz'}</button> <button type="button" onClick={logout}>Logout</button></span>
      </p>
      <div style={{ ...box, textAlign: 'center' }}>
        {lot ? (
          <>
            <div style={{ fontSize: '2rem', fontWeight: 900 }}>{nameOf(lot)}</div>
            <div style={{ fontSize: '2.6rem', fontWeight: 900, color: '#FFC83D' }}>{rupee(lot.current_bid ?? lot.base_price)}</div>
            <div>{lot.current_bid == null ? 'Base price' : `Aage: ${teamName(lot.leader_team_id)}`} · badhat {rupee(step)}</div>
            {!room?.is_on && <p>Owner boli band hai. Admin se bolo.</p>}
            {room?.is_on && (myTurn ? (
              <>
                <p style={{ color: '#22c55e', fontWeight: 900, fontSize: '1.3rem' }}>🟢 TUMHARI TURN</p>
                {[min, min + step, min + 2 * step].filter((v) => v <= max).map((v) => <button key={v} type="button" disabled={busy} style={{ ...btn, background: '#FFC83D' }} onClick={() => act(v, false)}>BID {rupee(v)}</button>)}
                <button type="button" disabled={busy} style={{ ...btn, background: '#94a3b8' }} onClick={() => act(null, true)}>PASS</button>
              </>
            ) : <p className="muted">{lot.turn_team_id == null ? 'Admin ke SOLD ka intezaar' : `${teamName(lot.turn_team_id)} ki turn`}</p>)}
          </>
        ) : <p className="muted">{s.auction.status === 'completed' ? 'Auction khatam 🏁' : 'Agla player aane wala hai…'}</p>}
        {msg && <p style={{ color: '#f87171' }}>{msg}</p>}
      </div>
      <div style={{ ...box, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.6rem' }}>
        <div><small>Bacha paisa</small><br /><b style={{ fontSize: '1.4rem' }}>{rupee(st.left)}</b></div>
        <div><small>Kharch</small><br /><b style={{ fontSize: '1.4rem' }}>{rupee(st.spent)}</b></div>
        <div><small>Max boli</small><br /><b style={{ fontSize: '1.4rem' }}>{rupee(max)}</b></div>
        <div><small>RTM / Debut card</small><br /><b style={{ fontSize: '1.4rem' }}>{rtmUsed ? 'Use ho gaya' : '1 baki'}</b></div>
      </div>
      {s.teams.map((t) => (
        <details key={t.id} open={String(t.team_id) === String(me.team)} style={{ marginBottom: '.5rem' }}>
          <summary><b>{t.teams?.name}</b> · {stats[String(t.team_id)].count} player · {rupee(stats[String(t.team_id)].left)} bacha</summary>
          {s.lots.filter((l) => l.status === 'sold' && String(l.sold_team_id) === String(t.team_id)).map((l) => (
            <div key={l.id} style={{ display: 'flex', justifyContent: 'space-between' }}><span>{nameOf(l)}</span><span>{rupee(l.sold_price)}</span></div>
          ))}
        </details>
      ))}
    </>
  );
}
