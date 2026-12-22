'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { rupee } from '@/lib/auction';

const nameOf = (l) => l.players?.full_name || l.foreign_name || 'Player';

export default function Andaza({ auctionId }) {
  const sb = useRef(null);
  const [lots, setLots] = useState([]);
  const [board, setBoard] = useState([]);
  const [name, setName] = useState('');
  const [amt, setAmt] = useState({});
  const [msg, setMsg] = useState({});

  const load = useCallback(async () => {
    const [l, b] = await Promise.all([
      sb.current.from('gz_auction_lots').select('id,status,base_price,foreign_name,players(full_name)').eq('auction_id', auctionId).order('created_at'),
      sb.current.rpc('gz_guess_board', { p_auction: String(auctionId) }),
    ]);
    if (l.data) setLots(l.data);
    if (b.data) setBoard(b.data);
  }, [auctionId]);

  useEffect(() => {
    sb.current = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
    try { setName(localStorage.getItem('gz_guess_name') || ''); } catch {}
    load();
    const t = setInterval(load, 10000);
    return () => clearInterval(t);
  }, [load]);

  const say = (id, text) => setMsg((m) => ({ ...m, [id]: text }));

  async function save(l) {
    const amount = Math.round(Number(amt[l.id]));
    if (name.trim().length < 2) return say(l.id, 'Pehle upar apna naam likho');
    if (!(amount > 0)) return say(l.id, 'Rakam likho');
    let voter;
    try {
      voter = localStorage.getItem('gz_guess_id') || crypto.randomUUID();
      localStorage.setItem('gz_guess_id', voter);
      localStorage.setItem('gz_guess_name', name.trim());
    } catch { return say(l.id, 'Browser storage band hai'); }
    const { data, error } = await sb.current.rpc('gz_guess', { p_lot: String(l.id), p_voter: voter, p_name: name.trim(), p_amount: amount });
    say(l.id, error ? 'Save nahi hua' : data ? '✅ Save ho gaya' : 'Boli shuru ho chuki hai');
    if (!error && !data) load();
  }

  const open = lots.filter((l) => l.status === 'pending');
  const box = { padding: '.6rem', borderRadius: 10, border: '1px solid #444', background: 'transparent', color: 'inherit', minWidth: 0 };

  return (
    <>
      <input style={{ ...box, width: '100%' }} placeholder="Tumhara naam" maxLength={30} value={name} onChange={(e) => setName(e.target.value)} />
      <h2>Leaderboard</h2>
      {board.length === 0 && <p className="muted">Pehle player ke bikne ke baad yahan naam aayenge.</p>}
      <ol>{board.map((r, i) => <li key={i}><b>{r.name}</b> · {r.points} points ({r.guesses} andaze)</li>)}</ol>
      <h2>Players ({open.length})</h2>
      {open.map((l) => (
        <div key={l.id} style={{ marginBottom: '.9rem' }}>
          <b>{nameOf(l)}</b> <span className="muted">base {rupee(l.base_price)}</span>
          <div style={{ display: 'flex', gap: '.5rem', marginTop: '.3rem' }}>
            <input style={{ ...box, flex: 1 }} type="number" inputMode="numeric" placeholder="₹ andaza" value={amt[l.id] || ''} onChange={(e) => setAmt({ ...amt, [l.id]: e.target.value })} />
            <button type="button" onClick={() => save(l)}>Save</button>
          </div>
          {msg[l.id] && <small>{msg[l.id]}</small>}
        </div>
      ))}
    </>
  );
}
