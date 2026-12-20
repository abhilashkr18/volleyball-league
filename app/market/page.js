import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';
import Avatar from '@/components/Avatar';
import { xpOf } from '@/lib/xp';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Player Stock Market | Ground Zero Muri' };

async function allRows(make) {
  const out = [];
  for (let from = 0; from < 20000; from += 500) {
    const { data, error } = await make().range(from, from + 499);
    if (error) break;
    out.push(...(data || []));
    if (!data || data.length < 500) break;
  }
  return out;
}
const rs = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
const median = (a) => { const s = [...a].sort((x, y) => x - y); const m = s.length >> 1; return s.length ? (s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) : 0; };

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
  const [lots, careers] = await Promise.all([
    allRows(() => sb.from('gz_auction_lots')
      .select('sold_price,resolved_at,players!inner(player_code,full_name,photo_url),sold_team:teams!gz_auction_lots_sold_team_fkey(name,team_code),auctions:gz_auctions(competitions(name))')
      .eq('status', 'sold').not('sold_price', 'is', null).order('resolved_at', { ascending: true })),
    allRows(() => sb.from('player_career').select('player_code,stats,other,archive,card').order('player_code')),
  ]);
  const cm = Object.fromEntries(careers.map((c) => [c.player_code, c]));

  const by = new Map();
  for (const l of lots) {
    const p = l.players; if (!p || !(Number(l.sold_price) > 0)) continue;
    if (!by.has(p.player_code)) by.set(p.player_code, { p, hist: [] });
    by.get(p.player_code).hist.push({ price: Number(l.sold_price), comp: l.auctions?.competitions?.name || '', team: l.sold_team?.team_code || l.sold_team?.name || '' });
  }
  const list = [...by.values()].map((e) => ({ ...e, xp: xpOf(cm[e.p.player_code]).xp }));
  const k = median(list.filter((e) => e.xp > 0).map((e) => e.hist[e.hist.length - 1].price / e.xp));
  const rows = list.map((e) => {
    const last = e.hist[e.hist.length - 1];
    const fair = k > 0 && e.xp > 0 ? Math.max(1, Math.round(e.xp * k)) : last.price;
    const chg = ((fair - last.price) / last.price) * 100;
    return { ...e, last, fair, chg, pts: [...e.hist.map((h) => h.price), fair] };
  });

  const tag = (c) => (c >= 25 ? ['🚀 Sasta heera', '#22FF88'] : c <= -25 ? ['🔻 Overpriced', '#FF4D6D'] : ['⚖️ Fair deal', '#FACC15']);
  const sort = ['gain', 'loss', 'price', 'value'].includes(searchParams?.s) ? searchParams.s : 'gain';
  const q = String(searchParams?.q || '').trim().toLowerCase().slice(0, 40);
  let view = rows.filter((r) => !q || r.p.full_name.toLowerCase().includes(q) || r.p.player_code.toLowerCase().includes(q));
  const cmp = { gain: (a, b) => b.chg - a.chg, loss: (a, b) => a.chg - b.chg, price: (a, b) => b.last.price - a.last.price, value: (a, b) => b.fair - a.fair }[sort];
  view = view.sort(cmp).slice(0, 60);

  const movers = [...rows].sort((a, b) => Math.abs(b.chg) - Math.abs(a.chg)).slice(0, 12);
  const top = [...rows].sort((a, b) => b.last.price - a.last.price)[0];
  const total = rows.reduce((s, r) => s + r.last.price, 0);
  const TABS = [['gain', '🚀 Top Gainers'], ['loss', '🔻 Top Losers'], ['price', '💰 Sabse Mehnge'], ['value', '📈 Highest Value']];

  return (
    <main className="wrap mk" style={{ maxWidth: 860 }}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <section className="mk-hero">
        <div style={{ fontSize: '2.2rem' }}>📈</div>
        <h1>Player<br />Stock Market</h1>
        <p>Auction ka daam vs stats ki asli value. Kaun sasta, kaun mehnga?</p>
      </section>

      {rows.length === 0 ? (
        <p className="muted" style={{ textAlign: 'center' }}>Abhi koi player sold nahi hua. Auction ke baad market chalu hoga. 📊</p>
      ) : (
        <>
          <div className="mk-tape"><div>
            {[...movers, ...movers].map((r, i) => (
              <span key={i} className={r.chg >= 0 ? 'u' : 'd'}>{r.p.full_name.split(' ')[0].toUpperCase()} {r.chg >= 0 ? '▲' : '▼'} {Math.abs(Math.round(r.chg))}%</span>
            ))}
          </div></div>
          <div className="mk-stats">
            <div className="mk-st"><small>Listed players</small><b>{rows.length}</b></div>
            <div className="mk-st"><small>Total auction value</small><b>{rs(total)}</b></div>
            <div className="mk-st"><small>Sabse mehnga</small><b>{top ? rs(top.last.price) : '-'}</b></div>
          </div>

          <div className="mk-tabs">
            {TABS.map(([s, l]) => <Link key={s} href={`/market?s=${s}${q ? `&q=${encodeURIComponent(q)}` : ''}`} className={sort === s ? 'on' : ''}>{l}</Link>)}
          </div>
          <form className="mk-q" action="/market">
            <input type="hidden" name="s" value={sort} />
            <input name="q" defaultValue={q} placeholder="Player ka naam khojo…" />
            <button className="btn" type="submit">Khojo</button>
          </form>

          {view.length === 0 && <p className="muted">Koi player nahi mila.</p>}
          {view.map((r) => {
            const [label, c] = tag(r.chg);
            return (
              <Link key={r.p.player_code} href={`/players/${r.p.player_code}`} className="mk-row" style={{ '--c': c }}>
                {r.p.photo_url ? <Avatar src={r.p.photo_url} alt="" /> : <span className="ph">{r.p.full_name[0]}</span>}
                <span className="mk-n">
                  <b>{r.p.full_name}</b>
                  <small>{r.last.team}{r.last.comp ? ` · ${r.last.comp}` : ''}</small><br />
                  <span className="mk-tag">{label}</span>
                  <div><Spark pts={r.pts} up={r.chg >= 0} /></div>
                </span>
                <span className="mk-v">
                  <div className="p">{rs(r.fair)}</div>
                  <div className="ch">{r.chg >= 0 ? '▲' : '▼'} {Math.abs(Math.round(r.chg))}%</div>
                  <small>Auction: {rs(r.last.price)}</small>
                </span>
              </Link>
            );
          })}
          <p className="mk-note">
            Kaise banta hai: har player ki "value" uske career XP (matches, runs, wickets, catches, MOTM…) se nikalti hai, aur auction ke daam ke scale par set hoti hai (sab players ke price/XP ka median). Value auction ke daam se upar ho to player sasta tha, neeche ho to mehnga. Ye fun feature hai, koi asli paisa nahi.
          </p>
        </>
      )}
    </main>
  );
}
