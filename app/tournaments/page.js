import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';
import { AX_CSS } from '@/lib/gzTheme';
import { TCSS } from '@/lib/tournament';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Tournaments · Ground Zero Muri' };
const S = (x) => (x == null ? '' : String(x));
const dt = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '');

export default async function Tournaments() {
  const sb = supabaseServer();
  const { data: ts } = await sb.from('gz_tournaments').select('competition_id,banner_url,season,winner_team_id,created_at').order('created_at', { ascending: false });
  const ids = (ts || []).map((t) => t.competition_id);
  const { data: comps } = ids.length ? await sb.from('competitions').select('id,name,venue,start_date,end_date,sports(name)').in('id', ids) : { data: [] };
  const { data: teams } = ids.length ? await sb.from('teams').select('id,name,competition_id').in('competition_id', ids) : { data: [] };
  const { data: ms } = ids.length ? await sb.from('matches').select('competition_id,status').in('competition_id', ids).range(0, 999) : { data: [] };
  const rows = (ts || []).map((t) => {
    const c = (comps || []).find((x) => S(x.id) === S(t.competition_id));
    const mm = (ms || []).filter((m) => S(m.competition_id) === S(t.competition_id));
    const winner = (teams || []).find((x) => S(x.id) === S(t.winner_team_id));
    const live = mm.some((m) => m.status === 'live');
    const done = mm.filter((m) => m.status === 'completed').length;
    return { t, c, winner, live, done, total: mm.length, nTeams: (teams || []).filter((x) => S(x.competition_id) === S(t.competition_id)).length };
  }).filter((r) => r.c);
  const PAL = [['#FF2D95', '#FFD60A'], ['#22D3EE', '#7C3AED'], ['#22E58B', '#22D3EE'], ['#FFD60A', '#FF2D55']];
  return (
    <main className="ax" style={{ '--a': '#FF2D55', '--b': '#FFD60A', '--bd': '#6e0018' }}>
      <style dangerouslySetInnerHTML={{ __html: AX_CSS + TCSS + '.tn-big{display:block;position:relative;overflow:hidden;min-height:210px;border-radius:26px;margin:1.1rem 0;text-decoration:none!important;color:#fff!important;border:1px solid color-mix(in srgb,var(--a) 70%,transparent);box-shadow:0 22px 44px -20px #000,0 0 40px -10px var(--a);transition:transform .2s}.tn-big:hover{transform:translateY(-5px) rotate(-.3deg)}.tn-big .bg{position:absolute;inset:0;background-size:cover;background-position:center;opacity:.55}.tn-big .sh{position:absolute;inset:0;background:linear-gradient(160deg,color-mix(in srgb,var(--a) 35%,#0c0818) 0%,rgba(7,4,15,.55) 55%,#07040f 100%)}.tn-big .in{position:relative;padding:1.2rem;display:flex;flex-direction:column;justify-content:flex-end;min-height:210px}.tn-big h2{font-family:var(--font-head),Impact,sans-serif;font-weight:400;text-transform:uppercase;font-size:2.4rem;line-height:.95;margin:.3rem 0;text-shadow:0 4px 0 #000,0 0 24px var(--a)}.tn-big .st{display:inline-block;align-self:flex-start;font-weight:900;font-size:.72rem;letter-spacing:.14em;padding:.25rem .7rem;border-radius:99px;background:var(--b);color:#12031a}.tn-big .st.live{background:#ff2d55;color:#fff;animation:axpulse 1.4s infinite}.tn-big .ft{display:flex;gap:1rem;flex-wrap:wrap;font-weight:800;font-size:.85rem;opacity:.92}' }} />
      <div className="ax-bg" />
      <p className="ax-kick">GROUND ZERO MURI</p>
      <h1 className="ax-h1">Tournaments</h1>
      <p className="ax-sub">Har tournament ka score, points table aur stats ek jagah.</p>
      {rows.length === 0 && <p className="muted">Abhi koi tournament shuru nahi hua.</p>}
      {rows.map((r, i) => {
        const [a, b] = PAL[i % PAL.length];
        return (
          <Link key={r.t.competition_id} href={`/tournament/${r.t.competition_id}`} className="tn-big" style={{ '--a': a, '--b': b }}>
            {r.t.banner_url && <div className="bg" style={{ backgroundImage: `url(${r.t.banner_url})` }} />}
            <div className="sh" />
            <div className="in">
              <span className={`st ${r.live ? 'live' : ''}`}>{r.live ? '● LIVE' : r.winner ? '🏆 COMPLETED' : r.total ? 'ONGOING' : 'UPCOMING'}</span>
              <h2>{r.c.name}</h2>
              <div className="ft">
                <span>{r.c.sports?.name}{r.t.season ? ` · ${r.t.season}` : ''}</span>
                <span>👥 {r.nTeams} teams</span>
                <span>🏏 {r.done}/{r.total} matches</span>
                {r.winner && <span>🏆 {r.winner.name}</span>}
                {r.c.start_date && <span>📅 {dt(r.c.start_date)}</span>}
              </div>
            </div>
          </Link>
        );
      })}
    </main>
  );
}
