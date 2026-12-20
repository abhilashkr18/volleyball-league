import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';
import Avatar from '@/components/Avatar';
import { loadMarket, sortRows, rs } from '@/lib/market';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Player Stock Market | Ground Zero Muri' };


function Spark({ pts, up }) {
  if (pts.length < 2) return null;
  const W = 96, H = 34, mn = Math.min(...pts), mx = Math.max(...pts), d = mx - mn || 1;
  const xy = pts.map((v, i) => `${(i * W) / (pts.length - 1)},${H - 4 - ((v - mn) / d) * (H - 8)}`).join(' ');
  const c = up ? '#22FF88' : '#FF4D6D';
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} aria-hidden="true">
      <polyline points={xy} fill="none" stroke={c} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 4px ${c})` }} />
    </svg>
  );
}

const CSS = `
body:has(.mk){background:radial-gradient(circle at 0 0,rgba(34,255,136,.14),transparent 42%),radial-gradient(circle at 100% 30%,rgba(255,77,109,.13),transparent 42%),repeating-linear-gradient(0deg,rgba(255,255,255,.025) 0 1px,transparent 1px 34px),#030906}
.mk{color:#DFFBEA;--g:#22FF88;--r:#FF4D6D;--soft:#8DB8A0}
.mk-hero{text-align:center;padding:1.8rem 1rem 1.5rem;border-radius:26px;margin-bottom:1rem;border:2px solid rgba(34,255,136,.6);border-bottom-width:7px;background:radial-gradient(circle at 50% 0,rgba(34,255,136,.3),transparent 62%),linear-gradient(180deg,#07170F,#040B07);box-shadow:0 0 44px rgba(34,255,136,.18)}
.mk-hero h1{margin:.1rem 0;font-style:italic;text-transform:uppercase;line-height:.95;font-size:clamp(2.2rem,10vw,3.9rem);color:#86FFC0;background:none;-webkit-text-fill-color:#86FFC0;text-shadow:2px 2px 0 #22FF88,4px 4px 0 #047857,6px 6px 0 #064E3B,8px 14px 22px rgba(0,0,0,.85)}
.mk-hero p{margin:.3rem 0 0;color:var(--soft)}
.mk-tape{overflow:hidden;white-space:nowrap;border-radius:12px;border:1.5px solid rgba(34,255,136,.35);background:#050F09;margin-bottom:1rem}
.mk-tape div{display:inline-block;padding:.5rem 0;animation:mk-run 40s linear infinite}
.mk-tape span{margin:0 1.4rem;font-weight:800;font-size:.85rem}
.mk-tape .u{color:var(--g)}.mk-tape .d{color:var(--r)}
.mk-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:.7rem;margin-bottom:1rem}
.mk-st{padding:.8rem;border-radius:16px;text-align:center;border:1.5px solid rgba(34,255,136,.35);border-bottom-width:5px;background:#06130C}
.mk-st small{display:block;color:var(--soft);font-size:.72rem;text-transform:uppercase;letter-spacing:.08em}
.mk-st b{font-family:var(--font-head),Impact,sans-serif;font-size:1.5rem;color:var(--g);text-shadow:0 0 14px rgba(34,255,136,.5)}
.mk-tabs{display:flex;gap:.5rem;flex-wrap:wrap;margin:.6rem 0}
.mk-tabs a{padding:.5rem 1rem;border-radius:12px;font-weight:900;font-size:.82rem;text-transform:uppercase;letter-spacing:.06em;text-decoration:none;color:var(--g);border:1.5px solid rgba(34,255,136,.45);background:#06130C}
.mk-tabs a.on{background:var(--g);color:#031008;box-shadow:0 0 22px rgba(34,255,136,.55)}
.mk-q{display:flex;gap:.5rem;margin:.5rem 0 1rem}
.mk-q input{flex:1;min-width:0;padding:.65rem .9rem;border-radius:12px;border:1.5px solid rgba(34,255,136,.4);background:#050F09;color:#DFFBEA;font-size:1rem}
.mk-row{display:grid;grid-template-columns:auto 1fr auto;gap:.8rem;align-items:center;padding:.75rem .9rem;margin:.55rem 0;border-radius:18px;color:inherit;text-decoration:none;border:1.5px solid rgba(34,255,136,.28);border-left:6px solid var(--c);background:linear-gradient(100deg,color-mix(in srgb,var(--c) 11%,#06130C),#040B07 75%);transition:transform .2s}
.mk-row:hover{transform:translateX(6px)}
.mk-row img,.mk-row .ph{width:52px;height:52px;border-radius:50%;object-fit:cover;object-position:top;display:flex;align-items:center;justify-content:center;font-weight:800;color:var(--c);background:#0A1E14;border:2.5px solid var(--c);box-shadow:0 0 16px color-mix(in srgb,var(--c) 55%,transparent)}
.mk-tabs.sm a{padding:.35rem .8rem;font-size:.72rem}
.mk-tag.alt{margin-left:.3rem;background:#FACC15}
.mk-chips{display:flex;flex-wrap:wrap;gap:.25rem;margin:.35rem 0 .1rem}
.mk-chips i{font-style:normal;font-size:.68rem;font-weight:700;padding:.1rem .45rem;border-radius:8px;background:rgba(34,255,136,.1);color:#BFEFD3;border:1px solid rgba(34,255,136,.25)}
.mk-v .ovr{display:inline-flex;flex-direction:column;align-items:center;line-height:1;margin-bottom:.25rem;padding:.2rem .55rem;border-radius:10px;background:var(--m);color:#031008}
.mk-v .ovr b{font-size:1.2rem}.mk-v .ovr small{color:#031008;font-weight:900;font-size:.55rem;letter-spacing:.1em}
.mk-n b{display:block;font-size:1.02rem}
.mk-n small{color:var(--soft)}
.mk-tag{display:inline-block;margin-top:.2rem;padding:.12rem .6rem;border-radius:999px;font-size:.68rem;font-weight:900;letter-spacing:.05em;text-transform:uppercase;color:#031008;background:var(--c)}
.mk-v{text-align:right}
.mk-v .p{font-family:var(--font-head),Impact,sans-serif;font-size:1.35rem}
.mk-v .ch{font-weight:900;color:var(--c)}
.mk-v small{display:block;color:var(--soft);font-size:.7rem}
.mk-note{margin-top:1.4rem;padding:.9rem 1rem;border-radius:14px;border:1.5px dashed rgba(34,255,136,.35);color:var(--soft);font-size:.85rem}
@keyframes mk-run{from{transform:translateX(0)}to{transform:translateX(-50%)}}
@media (prefers-reduced-motion:reduce){.mk *{animation:none!important}}
`;

export default async function Market({ searchParams }) {
  const sb = supabaseServer();
  const { rows, isAdmin } = await loadMarket(sb);

  const tag = (r) => (r.owner ? ['👑 Owner · bid nahi hota', '#F5C542'] : !r.last ? ['🆕 Naya · bid nahi hua', '#60A5FA'] : r.chg >= 25 ? ['🚀 Sasta heera', '#22FF88'] : r.chg <= -25 ? ['🔻 Overpriced', '#FF4D6D'] : ['⚖️ Fair deal', '#FACC15']);
  const SORTS = ['gain', 'loss', 'rating', 'pick', 'price', 'up'];
  const sort = SORTS.includes(searchParams?.s) ? searchParams.s : 'gain';
  const role = ['bat', 'bowl', 'ar', 'fld'].includes(searchParams?.r) ? searchParams.r : '';
  const q = String(searchParams?.q || '').trim().toLowerCase().slice(0, 40);
  const view = sortRows(rows, sort, role, q).slice(0, 80);
  const href = (o) => { const p = new URLSearchParams({ s: sort, ...(role ? { r: role } : {}), ...(q ? { q } : {}), ...o }); if (!p.get('r')) p.delete('r'); return `/market?${p}`; };

  const movers = [...rows].sort((a, b) => Math.abs(b.move) - Math.abs(a.move)).slice(0, 12);
  const anch = rows.filter((r) => r.last);
  const top = [...anch].sort((a, b) => b.last.price - a.last.price)[0];
  const total = anch.reduce((s, r) => s + r.last.price, 0);
  const TABS = [['gain', '🚀 Gainers'], ['loss', '🔻 Losers'], ['rating', '⭐ Top Rating'], ['pick', '💎 Fantasy Picks'], ['price', '💰 Mehnge'], ['up', '🔮 Upcoming']];
  const ROLES = [['', 'Sab'], ['bat', '🏏 Batter'], ['bowl', '🎯 Bowler'], ['ar', '⚡ All-rounder'], ['fld', '🧤 Fielder']];

  return (
    <main className="wrap mk" style={{ maxWidth: 860 }}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <section className="mk-hero">
        <div style={{ fontSize: '2.2rem' }}>📈</div>
        <h1>Player<br />Stock Market</h1>
        <p>Purane KPL bids aur auction vs stats ki asli value. Kaun sasta, kaun mehnga?</p>
        <p style={{ marginTop: '.8rem' }}><a className="btn" href={`/market/pdf${role ? `?r=${role}` : ''}`} download>📄 PDF download karo</a></p>
        {isAdmin && <p style={{ marginTop: '.7rem' }}><Link className="btn" href="/admin/market">⚙️ Owners manage karo</Link></p>}
      </section>

      {rows.length === 0 ? (
        <p className="muted" style={{ textAlign: 'center' }}>Abhi market me koi player nahi hai. Stats aate hi market chalu ho jayega. 📊</p>
      ) : (
        <>
          <div className="mk-tape"><div>
            {[...movers, ...movers].map((r, i) => (
              <span key={i} className={r.move >= 0 ? 'u' : 'd'}>{r.p.full_name.split(' ')[0].toUpperCase()} {r.move >= 0 ? '▲' : '▼'} {Math.abs(Math.round(r.move))}%</span>
            ))}
          </div></div>
          <div className="mk-stats">
            <div className="mk-st"><small>Listed players</small><b>{rows.length}</b></div>
            <div className="mk-st"><small>Pichle bids ka total</small><b>{rs(total)}</b></div>
            <div className="mk-st"><small>Sabse mehnga</small><b>{top ? rs(top.last.price) : '-'}</b></div>
          </div>

          <div className="mk-tabs">
            {TABS.map(([s, l]) => <Link key={s} href={href({ s })} className={sort === s ? 'on' : ''}>{l}</Link>)}
          </div>
          <div className="mk-tabs sm">
            {ROLES.map(([r, l]) => <Link key={r} href={href({ r })} className={role === r ? 'on' : ''}>{l}</Link>)}
          </div>
          <form className="mk-q" action="/market">
            <input type="hidden" name="s" value={sort} />
            {role && <input type="hidden" name="r" value={role} />}
            <input name="q" defaultValue={q} placeholder="Player ka naam khojo…" />
            <button className="btn" type="submit">Khojo</button>
          </form>

          {view.length === 0 && <p className="muted">Koi player nahi mila.</p>}
          {view.map((r) => {
            const [label, c] = tag(r);
            const mc = r.move >= 0 ? '#22FF88' : '#FF4D6D';
            const form = (r.moveLabel !== '7 din' && r.moveLabel !== '1 din') ? '' : r.move >= 10 ? '🔥 Hot form' : r.move <= -10 ? '🥶 Cold form' : '';
            return (
              <Link key={r.p.player_code} href={`/players/${r.p.player_code}`} className="mk-row" style={{ '--c': c, '--m': mc }}>
                {r.p.photo_url ? <Avatar src={r.p.photo_url} alt="" /> : <span className="ph">{r.p.full_name[0]}</span>}
                <span className="mk-n">
                  <b>{r.p.full_name}</b>
                  <small>{r.role[0]}{r.last ? ` · ${r.last.team} · ${r.last.comp}` : ''}</small><br />
                  <span className="mk-tag">{label}</span>{form && <span className="mk-tag alt">{form}</span>}
                  <div className="mk-chips">
                    <i>🏏 {r.x.M} match</i><i>🏃 {r.x.runs} run</i><i>🎯 {r.x.wk} wkt</i>
                    {(r.x.catches + r.x.ro) > 0 && <i>🧤 {r.x.catches + r.x.ro}</i>}{r.x.potm > 0 && <i>🏆 {r.x.potm} MOTM</i>}{r.hn > 0 && <i>🧢 {r.hn} KPL award</i>}
                  </div>
                  <div><Spark pts={r.pts} up={r.move >= 0} /></div>
                </span>
                <span className="mk-v">
                  <div className="ovr"><b>{r.rating}</b><small>OVR</small></div>
                  <div className="p">{rs(r.fair)}</div>
                  <div className="ch" style={{ color: mc }}>{r.move >= 0 ? '▲' : '▼'} {Math.abs(Math.round(r.move))}%</div>
                  <small>{r.moveLabel}{r.last ? ` · Pichla bid ${rs(r.last.price)}` : ' · expected price'}</small>
                </span>
              </Link>
            );
          })}
          <p className="mk-note">
            Kaise banta hai: har player ki "value" uske career XP (matches, runs, wickets, catches, MOTM…) se nikalti hai, aur purane KPL bids aur auction ke daam ke scale par set hoti hai (sab players ke price/XP ka median). Value purane bid se upar ho to player sasta tha, neeche ho to mehnga. 🔮 Upcoming tab me naye auction ke players dikhte hain; jinka bid nahi hua unka expected price stats se banta hai aur naye auction ke saath wahi hilta rehta hai. ▲▼ % pichle 7 din (ya 1 din) ki value se hai, har naye match ke stats ke saath badalta hai. OVR 1-99 rating sab players me XP ki rank hai. Fantasy Picks = achhi rating wale aur apne daam se sasta players. Ye fun feature hai, koi asli paisa nahi.
          </p>
        </>
      )}
    </main>
  );
}
