import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';
import KplLogo from '@/components/KplLogo';

const CSS = `
.kh{margin:0 0 1.6rem;padding:1.2rem 1rem 1rem;border-radius:22px;border:1.5px solid rgba(245,184,32,.55);background:radial-gradient(ellipse at 0 0,rgba(245,184,32,.2),transparent 60%),linear-gradient(180deg,#17171A,#0b0b0d)}
.kh-top{display:flex;justify-content:space-between;align-items:flex-end;gap:.6rem;flex-wrap:wrap;margin-bottom:.8rem}
.kh-top h2{margin:0;font-size:2rem;background:linear-gradient(180deg,#FFE08A,#F5B820 60%,#B8790A);-webkit-background-clip:text;background-clip:text;color:transparent}
.kh-top small{color:#a1a1aa;display:block}
.kh-row{display:flex;gap:.7rem;overflow-x:auto;padding-bottom:.4rem}
.kh-c{flex:none;width:210px;text-decoration:none;color:inherit;padding:.8rem;border-radius:16px;border:1px solid color-mix(in srgb,var(--c) 60%,#222);border-top:4px solid var(--c);background:linear-gradient(180deg,color-mix(in srgb,var(--c) 16%,#141417),#0d0d0f);transition:.18s}
.kh-c:hover{transform:translateY(-4px);box-shadow:0 8px 24px color-mix(in srgb,var(--c) 35%,transparent)}
.kh-s{font-family:var(--font-head),Impact,sans-serif;font-size:1.5rem;letter-spacing:.06em;color:#F5B820}
.kh-w{display:flex;align-items:center;gap:.5rem;margin:.4rem 0}
.kh-w b{font-family:var(--font-head),Impact,sans-serif;font-size:1.05rem;line-height:1.1;letter-spacing:.02em}
.kh-w small{display:block;color:#a1a1aa;font-family:var(--font-body),sans-serif;font-size:.7rem;letter-spacing:0}
.kh-m{font-size:.78rem;color:#b4b4be}
.kh-soon{opacity:.55;border-top-color:#444}
`;

export default async function KplHistory() {
  const sb = supabaseServer();
  const [{ data: seasons }, { data: teams }] = await Promise.all([
    sb.from('kpl_seasons').select('season,champion,runner_up,start_date,end_date,format').order('season'),
    sb.from('kpl_teams').select('season,name,short,color,owner_name'),
  ]);
  const by = new Map((seasons || []).map((s) => [s.season, s]));
  const yr = (d) => (d ? new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) : '');
  return (
    <section className="kh">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="kh-top">
        <div><h2>KPL History</h2><small>Kasigoda Premier League · every season&apos;s champions</small></div>
        <Link className="btn" href="/kpl">Open KPL →</Link>
      </div>
      <div className="kh-row">
        {[1, 2, 3, 4, 5].map((n) => {
          const s = by.get(n);
          const t = s && (teams || []).find((x) => x.season === n && x.name === s.champion);
          if (!s) return (
            <Link key={n} href={`/kpl?s=${n}`} className="kh-c kh-soon" style={{ '--c': '#666' }}>
              <div className="kh-s">KPL {n}</div><div className="kh-m">Record coming soon</div>
            </Link>
          );
          return (
            <Link key={n} href={`/kpl?s=${n}`} className="kh-c" style={{ '--c': t?.color || '#F5B820' }}>
              <div className="kh-s">KPL {n}</div>
              <div className="kh-w">
                <KplLogo name={s.champion || ''} short={t?.short} color={t?.color} size={40} />
                <b>🏆 {s.champion || 'TBA'}<small>Champions{t?.owner_name ? ` · Capt ${t.owner_name}` : ''}</small></b>
              </div>
              {s.runner_up && <div className="kh-m">Runners-up: {s.runner_up}</div>}
              <div className="kh-m">{s.format} · {yr(s.start_date)}</div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
