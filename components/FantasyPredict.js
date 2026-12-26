'use client';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { fantasyPredict } from '@/app/fantasy/actions';

const ERR = { auth: 'Please log in again.', locked: 'The match has started, so predictions are closed.', banned: 'This account is blocked.', team: 'Pick one of the two teams.', fail: 'Could not save. Please try again.' };
const CSS = `
.fpd{display:grid;gap:.5rem}
.fpd-row{display:grid;grid-template-columns:1fr 1fr;gap:.5rem}
.fpd-b{font-family:inherit;box-shadow:none;text-transform:none;letter-spacing:0;padding:.9rem .5rem;border-radius:16px;border:2px solid rgba(255,255,255,.2);background:#0b1220;color:#E8F5EC;font-weight:900;cursor:pointer;font-size:1rem}
.fpd-b small{display:block;font-weight:600;color:#9ABBA5;margin-top:.15rem}
.fpd-b.on{border-color:#facc15;background:rgba(250,204,21,.16);box-shadow:0 0 16px rgba(250,204,21,.4)}
.fpd-bar{height:10px;border-radius:99px;overflow:hidden;background:rgba(255,255,255,.12);display:flex}
.fpd-bar i{display:block;height:100%}
`;

export default function FantasyPredict({ matchId, teams, mine, counts }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState(null);
  const n = (id) => Number(counts && counts[id]) || 0;
  const total = n(teams[0].id) + n(teams[1].id);
  const pct = (id) => (total ? Math.round((n(id) * 100) / total) : 50);
  const pick = (teamId) => start(async () => {
    setMsg(null);
    const r = await fantasyPredict({ matchId, teamId });
    if (r && r.ok) { setMsg(['ok', `Prediction saved!${r.bonus ? ` +${r.bonus} coins 🪙` : ''} If your team wins you get +100 more. You can change it until the match starts.`]); router.refresh(); }
    else setMsg(['bad', ERR[r && r.error] || ERR.fail]);
  });
  return (
    <div className="fpd">
      <style>{CSS}</style>
      <div className="fpd-row">
        {teams.map((t) => (
          <button key={t.id} type="button" disabled={pending} className={`fpd-b${String(mine) === t.id ? ' on' : ''}`} onClick={() => pick(t.id)}>
            {String(mine) === t.id ? '🔮 ' : ''}{t.name}
            {total > 0 && mine ? <small>{pct(t.id)}% agree</small> : <small>Tap to pick</small>}
          </button>
        ))}
      </div>
      {total > 0 && mine ? <div className="fpd-bar"><i style={{ width: `${pct(teams[0].id)}%`, background: '#38BDF8' }} /><i style={{ width: `${pct(teams[1].id)}%`, background: '#FB923C' }} /></div> : null}
      {msg && <div className={`fx-msg${msg[0] === 'bad' ? ' bad' : ''}`} style={{ margin: 0 }}>{msg[1]}</div>}
    </div>
  );
}
