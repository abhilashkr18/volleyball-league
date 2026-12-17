'use client';
import { useEffect, useState } from 'react';
import Avatar from '@/components/Avatar';
import { createBrowserClient } from '@supabase/ssr';

const rowStyle = { display: 'flex', alignItems: 'center', gap: '.7rem', width: '100%', textAlign: 'left', background: 'var(--panel2)', color: 'var(--text)', boxShadow: 'none', borderRadius: 12, padding: '.5rem .7rem', border: '1px solid var(--line)' };

// Add a player to the auction: either a registered site player (search by name or Ground Zero ID)
// or a guest/foreign player (name only, no profile on the site).
export default function AuctionAddPlayer({ sportId, auctionId, competitionId, defaultBase, skills = [], taken = [], addRegistered, addForeign }) {
  const [mode, setMode] = useState('site');
  const [q, setQ] = useState('');
  const [list, setList] = useState([]);
  const [picked, setPicked] = useState(null);
  const [busy, setBusy] = useState(false);
  const [skill, setSkill] = useState('');

  useEffect(() => {
    const t0 = q.replace(/[%,()*]/g, ' ').trim();
    if (picked || t0.length < 2) { setList([]); setBusy(false); return undefined; }
    setBusy(true);
    const t = setTimeout(async () => {
      const sb = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
      const { data: ps } = await sb.from('players').select('id,player_code,full_name,photo_url,status')
        .eq('status', 'active').or(`full_name.ilike.%${t0}%,player_code.ilike.%${t0}%`).limit(20);
      const ids = (ps || []).map((p) => p.id);
      let sp = [];
      if (ids.length) {
        const r = await sb.from('player_sports').select('player_id,position').eq('sport_id', sportId).in('player_id', ids);
        sp = r.data || [];
      }
      const pos = Object.fromEntries(sp.map((s) => [s.player_id, s.position]));
      setList((ps || []).filter((p) => p.id in pos).slice(0, 8).map((p) => ({ ...p, position: pos[p.id] })));
      setBusy(false);
    }, 250);
    return () => clearTimeout(t);
  }, [q, picked, sportId]);

  const face = (p) => (p.photo_url ? <Avatar thumb="sm" className="av" src={p.photo_url} alt="" style={{ width: 40, height: 40 }} /> : <span className="av" style={{ width: 40, height: 40 }}>{p.full_name[0]}</span>);
  const pick = (p) => { setPicked(p); setSkill(p.position || ''); };

  return (
    <div>
      <datalist id="au-skills">{skills.map((s) => <option key={s} value={s} />)}</datalist>
      <div style={{ display: 'flex', gap: '.5rem', marginBottom: '.7rem', flexWrap: 'wrap' }}>
        <button type="button" className={mode === 'site' ? '' : 'btn-line'} onClick={() => setMode('site')}>Registered player</button>
        <button type="button" className={mode === 'guest' ? '' : 'btn-line'} onClick={() => setMode('guest')}>Guest / foreign player</button>
      </div>

      {mode === 'site' && (
        <form action={addRegistered}>
          <input type="hidden" name="auction_id" value={auctionId} />
          <input type="hidden" name="competition_id" value={competitionId} />
          <input type="hidden" name="code" value={picked ? picked.player_code : ''} />
          {picked ? (
            <div style={{ ...rowStyle, cursor: 'default' }}>
              {face(picked)}
              <span style={{ flex: 1 }}><b>{picked.full_name}</b><br /><span className="code">{picked.player_code}</span></span>
              <button type="button" className="btn-line" onClick={() => { setPicked(null); setQ(''); setSkill(''); }} style={{ padding: '.35rem .9rem' }}>Change</button>
            </div>
          ) : (
            <>
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type a name or Ground Zero ID" aria-label="Search player" autoComplete="off" />
              {q.trim().length >= 2 && !busy && list.length === 0 && <p className="muted" style={{ margin: '.5rem 0 0' }}>No player found for this sport. Use Guest / foreign player if they are not on the site.</p>}
              <div style={{ display: 'grid', gap: '.4rem', marginTop: '.5rem' }}>
                {list.map((p) => {
                  const used = taken.includes(p.player_code);
                  return (
                    <button type="button" key={p.player_code} disabled={used} onClick={() => pick(p)} style={{ ...rowStyle, opacity: used ? 0.5 : 1 }}>
                      {face(p)}
                      <span style={{ flex: 1 }}><b>{p.full_name}</b><br /><span className="code">{p.player_code}</span></span>
                      {used && <span className="muted">Already added</span>}
                    </button>
                  );
                })}
              </div>
            </>
          )}
          <div className="row" style={{ marginTop: '.7rem' }}>
            <div><label htmlFor="au-skill">Skill</label><input id="au-skill" name="skill" list="au-skills" value={skill} onChange={(e) => setSkill(e.target.value)} placeholder="e.g. Batsman" /></div>
            <div><label htmlFor="au-base">Base price (₹)</label><input id="au-base" name="base_price" type="number" min="0" defaultValue={defaultBase} required /></div>
          </div>
          <p><button type="submit" disabled={!picked}>Add to auction</button></p>
        </form>
      )}

      {mode === 'guest' && (
        <form action={addForeign}>
          <input type="hidden" name="auction_id" value={auctionId} />
          <input type="hidden" name="competition_id" value={competitionId} />
          <label htmlFor="au-gname">Player name</label>
          <input id="au-gname" name="name" placeholder="Full name" required maxLength={60} />
          <div className="row" style={{ marginTop: '.5rem' }}>
            <div><label htmlFor="au-gskill">Skill</label><input id="au-gskill" name="skill" list="au-skills" placeholder="e.g. Bowler" /></div>
            <div><label htmlFor="au-gbase">Base price (₹)</label><input id="au-gbase" name="base_price" type="number" min="0" defaultValue={defaultBase} required /></div>
          </div>
          <p className="muted">Guest players take part in the competition but do not get a profile on the site.</p>
          <p><button type="submit">Add guest player</button></p>
        </form>
      )}
    </div>
  );
}
