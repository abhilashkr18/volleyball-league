import Link from 'next/link';
import Avatar from '@/components/Avatar';
import { supabaseServer } from '@/lib/supabase/server';

// "today" in Indian time
export function istToday() {
  const d = new Date(Date.now() + 5.5 * 3600 * 1000);
  return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() };
}
const pad = (n) => String(n).padStart(2, '0');
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export const TODAY_CSS = `
.td-h{font-family:var(--font-head),Impact,sans-serif;font-size:1.7rem;margin:1.6rem 0 .6rem;color:#F5B820}
.td-bd{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:1rem}
.td-big{text-align:center;padding:1.2rem 1rem;border-radius:22px;color:inherit;text-decoration:none;border:1px solid rgba(236,72,153,.6);background:linear-gradient(160deg,rgba(236,72,153,.28),#09090B 75%)}
.td-big:hover{box-shadow:0 10px 36px rgba(236,72,153,.4)}
.td-av{width:96px;height:96px;border-radius:50%;object-fit:cover;object-position:top;margin:.4rem auto;display:flex;align-items:center;justify-content:center;font-size:2.4rem;font-weight:800;background:#222;border:4px solid #EC4899;box-shadow:0 0 24px rgba(236,72,153,.55)}
.td-big h3{margin:.2rem 0;font-size:1.5rem}
.td-big .wish{color:#F5B820;font-family:var(--font-script),cursive;font-size:1.3rem}
.td-row{display:flex;align-items:center;gap:.7rem;padding:.6rem .8rem;margin:.4rem 0;border-radius:14px;color:inherit;text-decoration:none;border:1px solid rgba(255,255,255,.1);border-left:5px solid var(--a,#EC4899);background:#101014}
.td-row:hover{border-color:var(--a,#EC4899)}
.td-row .av{width:42px;height:42px;border-radius:50%;object-fit:cover;object-position:top;background:#222;display:flex;align-items:center;justify-content:center;font-weight:800;flex:none}
.td-row .n{flex:1;min-width:0}
.td-days{font-family:var(--font-head),Impact,sans-serif;font-size:1.2rem;color:#EC4899;text-align:right}
.td-yr{font-family:var(--font-head),Impact,sans-serif;font-size:1.5rem;color:var(--a);min-width:3.2rem}
`;

export async function Birthdays({ limit = 8 }) {
  const { data } = await supabaseServer().rpc('birthday_list');
  const t = istToday();
  const base = Date.UTC(t.y, t.m - 1, t.d);
  const list = (data || []).map((p) => {
    let next = Date.UTC(t.y, p.bmonth - 1, p.bday);
    if (next < base) next = Date.UTC(t.y + 1, p.bmonth - 1, p.bday);
    return { ...p, days: Math.round((next - base) / 86400000) };
  }).sort((a, b) => a.days - b.days || a.full_name.localeCompare(b.full_name));
  const today = list.filter((p) => p.days === 0);
  const soon = list.filter((p) => p.days > 0).slice(0, limit);
  const Av = ({ p, cls }) => (p.photo_url ? <Avatar className={cls} src={p.photo_url} alt="" /> : <span className={cls}>{p.full_name[0]}</span>);
  return (
    <>
      {today.length > 0 && (
        <>
          <div className="td-h">🎉 Happy Birthday!</div>
          <div className="td-bd">
            {today.map((p) => (
              <Link key={p.player_code} href={`/players/${p.player_code}`} className="td-big">
                <Av p={p} cls="td-av" />
                <h3>{p.full_name}</h3>
                <div className="wish">Many happy returns of the day!</div>
              </Link>
            ))}
          </div>
        </>
      )}
      <div className="td-h">🎂 Upcoming Birthdays</div>
      {soon.length === 0 && <p className="muted">No birthdays found.</p>}
      {soon.map((p) => (
        <Link key={p.player_code} href={`/players/${p.player_code}`} className="td-row">
          <Av p={p} cls="av" />
          <span className="n"><b>{p.full_name}</b><br /><span className="muted">{p.bday} {MON[p.bmonth - 1]}</span></span>
          <span className="td-days">{p.days === 1 ? 'Tomorrow' : `in ${p.days} days`}</span>
        </Link>
      ))}
    </>
  );
}

export async function OnThisDay() {
  const sb = supabaseServer();
  const t = istToday();
  const md = `${pad(t.m)}-${pad(t.d)}`;
  const vbDates = [2023, 2024, 2025, 2026].map((y) => `${y}-${md}`);
  const [{ data: cr }, { data: vb }] = await Promise.all([
    sb.from('archive_matches').select('no,year,match_date,score,winner,result,pom').like('match_date', `%-${md}`).order('no', { ascending: false }).limit(300),
    sb.from('volleyball_matches').select('no,match_date,sets,winner,pom').in('match_date', vbDates).order('no', { ascending: false }).limit(60),
  ]);
  // keep the list short: at most 3 cricket matches per year
  const per = {};
  const cricket = (cr || []).filter((m) => { per[m.year] = (per[m.year] || 0) + 1; return per[m.year] <= 3; }).sort((a, b) => b.year - a.year || b.no - a.no).slice(0, 12);
  const volley = (vb || []).slice(0, 6);
  return (
    <>
      <div className="td-h">📅 On This Day · {t.d} {MON[t.m - 1]}</div>
      {cricket.length === 0 && volley.length === 0 && <p className="muted">No matches were recorded on this date.</p>}
      {cricket.map((m) => (
        <Link key={`c${m.no}`} href={`/archive/${m.no}`} className="td-row" style={{ '--a': '#22C55E' }}>
          <span className="td-yr" style={{ '--a': '#22C55E' }}>{m.year}</span>
          <span className="n"><b>🏏 {(m.score || []).map((i) => `${String(i.team).replace(' XI', '')} ${i.runs}/${i.wkts}`).join(' vs ')}</b><br /><span className="muted">{m.winner ? `${m.winner} ${String(m.result || '').toLowerCase()}` : m.result}{m.pom ? ` · ⭐ ${m.pom}` : ''}</span></span>
        </Link>
      ))}
      {volley.map((m) => (
        <Link key={`v${m.no}`} href={`/volleyball-archive/${m.no}`} className="td-row" style={{ '--a': '#FF6A00' }}>
          <span className="td-yr" style={{ '--a': '#FF6A00' }}>{m.match_date.slice(0, 4)}</span>
          <span className="n"><b>🏐 {m.sets.map((s) => s.join('-')).join(' | ')}</b><br /><span className="muted">{m.winner} won · ⭐ {m.pom}</span></span>
        </Link>
      ))}
    </>
  );
}
