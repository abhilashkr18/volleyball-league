'use client';
import { useEffect, useRef, useState } from 'react';

export default function BatsmanEntry({ sb, match, names, balls }) {
  const [on, setOn] = useState(false);
  const [queue, setQueue] = useState([]);
  const [card, setCard] = useState(null);
  const seen = useRef(null), audio = useRef(null);

  // Naya batsman ball-record me aate hi line me lag jata hai
  useEffect(() => {
    const ids = [...new Set(balls.flatMap((b) => [b.striker_id, b.non_striker_id]).filter(Boolean).map(String))];
    if (!seen.current) { seen.current = new Set(ids); return; }
    const fresh = ids.filter((id) => !seen.current.has(id));
    fresh.forEach((id) => seen.current.add(id));
    if (fresh.length && on) setQueue((q) => [...q, ...fresh]);
  }, [balls, on]);

  useEffect(() => {
    if (card || !queue.length) return;
    const id = queue[0];
    setQueue((q) => q.slice(1));
    (async () => {
      const [{ data: p }, { data: s }, { data: l }] = await Promise.all([
        sb.from('players').select('full_name,photo_url').eq('id', id).maybeSingle(),
        sb.from('gz_player_songs').select('url').eq('player_id', id).maybeSingle(),
        sb.from('gz_auction_lots').select('sold_price').eq('player_id', id).eq('status', 'sold').order('resolved_at', { ascending: false }).limit(1),
      ]);
      setCard({ name: p?.full_name || names[id] || 'Batsman', photo: p?.photo_url, song: s?.url, price: l?.[0]?.sold_price });
    })().catch(() => {});
  }, [queue, card, sb, names]);

  useEffect(() => {
    if (!card) return undefined;
    const a = audio.current;
    if (a && card.song) { a.src = card.song; a.volume = 0.7; a.play().catch(() => {}); }
    try {
      const u = new SpeechSynthesisUtterance(`मैदान में आ रहे हैं, ${card.name}!`);
      u.lang = 'hi-IN'; u.pitch = 0.6; u.rate = 0.85;
      window.speechSynthesis.speak(u);
    } catch {}
    const t = setTimeout(() => setCard(null), 10000);
    return () => { clearTimeout(t); a?.pause(); };
  }, [card]);

  function enable() {
    // Browser sound tabhi deta hai jab ek baar button dabe
    audio.current = audio.current || new Audio();
    setOn(true);
  }
  const ids = [...(match.cr_xi_a || []), ...(match.cr_xi_b || [])].map(String);
  const list = ids.length ? ids : Object.keys(names);

  return (
    <>
      <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap', margin: '.6rem 0' }}>
        {!on ? <button type="button" onClick={enable}>🔥 Batsman entry chalu karo</button> : (
          <select value="" onChange={(e) => { const id = e.target.value; seen.current?.add(id); setQueue((q) => [...q, id]); }}>
            <option value="">▶ Agla batsman bulao</option>
            {list.map((id) => <option key={id} value={id}>{names[id] || id}</option>)}
          </select>
        )}
      </div>
      {card && (
        <div role="dialog" onClick={() => setCard(null)} style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', color: '#fff', background: 'radial-gradient(circle at 50% 35%, #9a3412, #0C0603 70%)', animation: 'bent .5s ease-out' }}>
          <style>{'@keyframes bent{from{transform:scale(1.4);opacity:0}to{transform:scale(1);opacity:1}}'}</style>
          <div style={{ fontSize: '5vmin', fontWeight: 900, color: '#FFC83D' }}>NEW BATSMAN</div>
          {card.photo && <img src={card.photo} alt="" style={{ width: '42vmin', height: '42vmin', borderRadius: '50%', objectFit: 'cover', border: '8px solid #FFC83D', boxShadow: '0 0 60px #F97316' }} />}
          <div style={{ fontSize: '9vmin', fontWeight: 900, textTransform: 'uppercase' }}>{card.name}</div>
          {card.price != null && <div style={{ fontSize: '6vmin', fontWeight: 900, color: '#FFC83D' }}>Boli ₹{Number(card.price).toLocaleString('en-IN')}</div>}
        </div>
      )}
    </>
  );
}
