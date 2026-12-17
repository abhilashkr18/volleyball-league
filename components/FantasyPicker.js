'use client';
import { useMemo, useState, useTransition } from 'react';
import Avatar from '@/components/Avatar';
import { useRouter } from 'next/navigation';
import { fantasySave } from '@/app/fantasy/actions';

const ERR = {
  count: (r) => `Pick exactly ${r.need} players.`,
  captain: () => 'Choose a Captain and a different Vice-captain from your team.',
  maxteam: (r) => `You can pick at most ${r.max} players from one team.`,
  pool: () => 'One of those players is not in this match. Reload the page and try again.',
  locked: () => 'The match has started, so teams are locked.',
  auth: () => 'Please log in again.',
  banned: () => 'This account is blocked. Please contact the admin.',
  fail: () => 'Could not save. Please try again.',
};
const CSS = `
.fp-tabs{display:grid;grid-template-columns:1fr 1fr;gap:.5rem;margin-bottom:.7rem}
.fp-tab{box-shadow:none;text-transform:none;letter-spacing:0;font-family:inherit;padding:.7rem .4rem;border-radius:14px;border:2px solid rgba(255,255,255,.2);background:#0b1220;color:#E8F5EC;font-weight:900;cursor:pointer;line-height:1.15}
.fp-tab small{display:block;font-weight:600;color:#9ABBA5}
.fp-tab.on{border-color:#4ADE80;background:rgba(74,222,128,.16);box-shadow:0 0 16px rgba(74,222,128,.35)}
.fp-list{display:grid;gap:.45rem}
.fp-row{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:.6rem;padding:.55rem .6rem;border-radius:14px;border:2px solid rgba(255,255,255,.12);background:rgba(11,18,32,.85);cursor:pointer;text-align:left;color:#E8F5EC;width:100%;box-sizing:border-box}
.fp-row.on{border-color:#4ADE80;background:rgba(74,222,128,.13)}
.fp-av{width:44px;height:44px;border-radius:50%;object-fit:cover;background:#16233a;display:grid;place-items:center;font-weight:900;border:2px solid rgba(255,255,255,.2)}
.fp-nm{font-weight:800;line-height:1.15;overflow:hidden;text-overflow:ellipsis}
.fp-nm small{display:block;color:#9ABBA5;font-weight:600}
.fp-cv{display:flex;gap:.3rem}
.fp-cv span{display:grid;place-items:center;min-width:2.1rem;height:2.1rem;border-radius:50%;font-weight:900;font-size:.8rem;border:2px solid rgba(255,255,255,.3);color:#cbd5e1;background:#0b1220}
.fp-cv span.c.on{background:#facc15;color:#1a1300;border-color:#facc15;box-shadow:0 0 12px rgba(250,204,21,.7)}
.fp-cv span.v.on{background:#22D3EE;color:#00232b;border-color:#22D3EE;box-shadow:0 0 12px rgba(34,211,238,.7)}
.fp-tick{width:1.6rem;height:1.6rem;border-radius:50%;border:2px solid rgba(255,255,255,.3);display:grid;place-items:center;font-weight:900;color:#04130a}
.fp-row.on .fp-tick{background:#4ADE80;border-color:#4ADE80}
.fp-bar{position:sticky;bottom:0;z-index:6;margin:1rem -.2rem 0;padding:.7rem;border-radius:18px 18px 0 0;background:rgba(5,11,22,.96);border:2px solid rgba(74,222,128,.5);border-bottom:0;backdrop-filter:blur(8px)}
.fp-bar .meta{display:flex;justify-content:space-between;gap:.5rem;font-weight:900;margin-bottom:.5rem;font-size:.95rem}
.fp-bar .meta span:last-child{color:#9ABBA5;font-weight:700;font-size:.82rem;text-align:right}
`;

export default function FantasyPicker({ matchId, need, maxTeam, teams, players, initial }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [picks, setPicks] = useState(initial ? initial.picks.map(String) : []);
  const [cap, setCap] = useState(initial ? String(initial.captain) : '');
  const [vice, setVice] = useState(initial ? String(initial.vice) : '');
  const [tab, setTab] = useState(teams[0].id);
  const [msg, setMsg] = useState(null);
  const sel = useMemo(() => new Set(picks), [picks]);
  const per = (tid) => players.filter((p) => p.teamId === tid && sel.has(p.id)).length;
  const toggle = (p) => {
    setMsg(null);
    if (sel.has(p.id)) { setPicks(picks.filter((x) => x !== p.id)); if (cap === p.id) setCap(''); if (vice === p.id) setVice(''); return; }
    if (picks.length >= need) { setMsg(['bad', `You already picked ${need}. Remove one first.`]); return; }
    if (per(p.teamId) >= maxTeam) { setMsg(['bad', `At most ${maxTeam} players from one team.`]); return; }
    setPicks([...picks, p.id]);
  };
  const setC = (e, id) => { e.stopPropagation(); setMsg(null); if (vice === id) setVice(''); setCap(cap === id ? '' : id); };
  const setV = (e, id) => { e.stopPropagation(); setMsg(null); if (cap === id) setCap(''); setVice(vice === id ? '' : id); };
  const ready = picks.length === need && cap && vice;
  const save = () => start(async () => {
    const r = await fantasySave({ matchId, picks, captain: cap, vice });
    if (r && r.ok) { setMsg(['ok', `Team saved!${r.bonus ? ` +${r.bonus} coins 🪙` : ''} You can change it until the match starts.`]); router.refresh(); }
    else setMsg(['bad', (ERR[r && r.error] || ERR.fail)(r || {})]);
  });
  const shown = players.filter((p) => p.teamId === tab);
  return (
    <div>
      <style>{CSS}</style>
      <div className="fp-tabs">
        {teams.map((t) => (<button key={t.id} type="button" className={`fp-tab${tab === t.id ? ' on' : ''}`} onClick={() => setTab(t.id)}>{t.name}<small>{per(t.id)} picked</small></button>))}
      </div>
      <div className="fp-list">
        {shown.length === 0 && <p className="muted">No players found for this team yet.</p>}
        {shown.map((p) => {
          const on = sel.has(p.id);
          return (
            <div key={p.id} role="button" tabIndex={0} className={`fp-row${on ? ' on' : ''}`} onClick={() => toggle(p)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(p); } }}>
              {p.photo ? <Avatar thumb="sm" className="fp-av" src={p.photo} alt="" /> : <span className="fp-av">{p.name[0]}</span>}
              <span className="fp-nm">{p.name}<small>{p.code}{p.jersey ? ` · #${p.jersey}` : ''}</small></span>
              {on ? (
                <span className="fp-cv"><span role="button" className={`c${cap === p.id ? ' on' : ''}`} onClick={(e) => setC(e, p.id)} title="Captain, 2x points">C</span><span role="button" className={`v${vice === p.id ? ' on' : ''}`} onClick={(e) => setV(e, p.id)} title="Vice-captain, 1.5x points">VC</span></span>
              ) : <span className="fp-tick" />}
            </div>
          );
        })}
      </div>
      <div className="fp-bar">
        {msg && <div className={`fx-msg${msg[0] === 'bad' ? ' bad' : ''}`} style={{ margin: '0 0 .5rem' }}>{msg[1]}</div>}
        <div className="meta"><span>{picks.length}/{need} picked</span><span>{teams.map((t) => `${t.name} ${per(t.id)}`).join(' · ')}<br />{cap ? 'C ✓' : 'Pick a C'} · {vice ? 'VC ✓' : 'Pick a VC'}</span></div>
        <button type="button" className="fx-btn" disabled={!ready || pending} onClick={save}>{pending ? 'Saving…' : initial ? 'Update my team' : 'Save my team'}</button>
      </div>
    </div>
  );
}
