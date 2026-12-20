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
const IST = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
const addDays = (d, n) => new Date(new Date(d + 'T00:00:00Z').getTime() + n * 864e5).toISOString().slice(0, 10);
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
  const [lots, careers, players, squad, ownerRows, isAdminR, oldBids, oldAwards] = await Promise.all([
    allRows(() => sb.from('gz_auction_lots')
      .select('status,sold_price,resolved_at,players(player_code,full_name,photo_url),sold_team:teams!gz_auction_lots_sold_team_fkey(name,team_code),auctions:gz_auctions(competitions(name))')
      .not('player_id', 'is', null).order('resolved_at', { ascending: true, nullsFirst: false })),
    allRows(() => sb.from('player_career').select('player_code,stats,other,archive,card').order('player_code')),
    allRows(() => sb.from('players').select('player_code,full_name,photo_url').order('player_code')),
    allRows(() => sb.from('kpl_squad').select('season,team,player_code,price_k').not('player_code', 'is', null).not('price_k', 'is', null).order('season')),
    allRows(() => sb.from('gz_market_owner').select('player_code,boost_pct,pin,is_owner,min_value,max_value').order('player_code')),
    sb.rpc('is_admin'),
    allRows(() => sb.from('gz_old_bids').select('season,team,player_code,price_k').not('player_code', 'is', null).not('price_k', 'is', null).order('season')),
    allRows(() => sb.from('gz_old_awards').select('player_code').not('player_code', 'is', null)),
  ]);
  const isAdmin = !!isAdminR?.data;
  const own = new Map(ownerRows.map((o) => [o.player_code, o]));
  const cm = Object.fromEntries(careers.map((c) => [c.player_code, c]));
  const pm = new Map(players.map((p) => [p.player_code, p]));
  const today = IST();

  // price anchors: old KPL bids first, then new auctions (oldest to newest)
  const anchors = new Map(); // code -> [{price, comp, team}]
  const addA = (code, a) => { if (!anchors.has(code)) anchors.set(code, []); anchors.get(code).push(a); };
  for (const x of [...oldBids, ...squad]) if (Number(x.price_k) > 0) addA(x.player_code, { price: Number(x.price_k) * 1000, comp: `KPL ${x.season}`, team: x.team });
  const honours = {};
  for (const a of oldAwards) honours[a.player_code] = (honours[a.player_code] || 0) + 1;
  const upcoming = new Set();
  for (const l of lots) {
    const p = l.players; if (!p) continue;
    if (!pm.has(p.player_code)) pm.set(p.player_code, p);
    if (l.status === 'sold' && Number(l.sold_price) > 0) addA(p.player_code, { price: Number(l.sold_price), comp: l.auctions?.competitions?.name || 'Auction', team: l.sold_team?.team_code || l.sold_team?.name || '' });
    else if (l.status !== 'sold') upcoming.add(p.player_code);
  }

  const base = [...pm.values()].map((p) => { const r = xpOf(cm[p.player_code]); const hn = honours[p.player_code] || 0; return { p, xp: r.xp > 0 || hn ? r.xp + hn * 200 : 0, hn, x: r.x, hist: anchors.get(p.player_code) || [] }; })
    .filter((e) => e.xp > 0 || e.hist.length || upcoming.has(e.p.player_code));
  const ratios = base.filter((e) => e.hist.length && e.xp > 0).map((e) => e.hist[e.hist.length - 1].price / e.xp);
  const k = ratios.length ? median(ratios) : 1;
  const sortedXp = base.map((e) => e.xp).sort((a, b) => a - b);

  const histRows = await allRows(() => sb.from('gz_market_hist').select('player_code,day,value').gte('day', addDays(today, -9)).order('day'));
  const H = new Map();
  for (const h of histRows) { if (!H.has(h.player_code)) H.set(h.player_code, []); H.get(h.player_code).push(h); }

  const r100 = (n) => Math.round(n / 100) * 100;
  const fairOf = (e) => {
    let f = Math.max(500, r100(e.xp * k));
    const ow = own.get(e.p.player_code);
    if (ow) {
      f *= 1 + (Number(ow.boost_pct) || 0) / 100;
      if (ow.min_value) f = Math.max(f, Number(ow.min_value));
      if (ow.max_value) f = Math.min(f, Number(ow.max_value));
    }
    return Math.max(500, r100(f));
  };
  const peak = Math.max(0, ...base.filter((e) => !own.get(e.p.player_code)?.pin).map(fairOf));
  const rows = base.map((e) => {
    const last = e.hist.length ? e.hist[e.hist.length - 1] : null;
    const ow = own.get(e.p.player_code);
    const fair = ow?.pin ? Math.max(fairOf(e), r100(peak * 1.1)) : fairOf(e);
    const chg = last ? ((fair - last.price) / last.price) * 100 : 0;
    const hs = (H.get(e.p.player_code) || []).filter((h) => h.day < today);
    const prev = hs.length ? hs[hs.length - 1] : null;
    const wk = hs.find((h) => h.day >= addDays(today, -7)) || null;
    const pc = (o) => (o && o.value > 0 ? ((fair - o.value) / o.value) * 100 : null);
    const dayChg = pc(prev), weekChg = pc(wk && wk !== prev ? wk : null);
    const move = weekChg ?? dayChg ?? chg;
    const moveLabel = weekChg != null ? '7 din' : dayChg != null ? '1 din' : last ? 'vs purana bid' : 'naya';
    const below = sortedXp.filter((v) => v < e.xp).length;
    let rating = e.xp > 0 ? Math.max(1, Math.min(99, Math.round((below / Math.max(1, sortedXp.length - 1)) * 98) + 1)) : 1;
    if (ow?.pin) rating = 99;
    const bat = e.x.runs, bowl = e.x.wk * 25, fld = e.x.catches * 8 + e.x.ro * 10;
    const role = bat + bowl + fld === 0 ? ['🙂 Player', 'any']
      : bat > 0 && bowl > 0 && bowl / bat > 0.4 && bowl / bat < 2.5 ? ['⚡ All-rounder', 'ar']
      : bat >= bowl && bat >= fld ? ['🏏 Batter', 'bat']
      : bowl >= fld ? ['🎯 Bowler', 'bowl'] : ['🧤 Fielder', 'fld'];
    const up = !ow?.is_owner && (upcoming.has(e.p.player_code) || (upcoming.size === 0 && !last));
    return { ...e, owner: !!ow?.is_owner, pinned: !!ow?.pin, last, fair, chg, move, moveLabel, rating, role, up, pts: [...hs.map((h) => h.value), ...(hs.length ? [] : e.hist.map((h) => h.price)), fair] };
  });

  // write today's snapshot once (first visit of the day)
  const secret = process.env.CRON_SECRET;
  if (secret && rows.length && !histRows.some((h) => h.day === today)) {
    await sb.rpc('market_snap', { p_secret: secret, p_day: today, p_rows: rows.slice(0, 3000).map((r) => ({ c: r.p.player_code, x: r.xp, v: r.fair })) });
  }

  const tag = (r) => (r.owner ? ['👑 Owner · bid nahi hota', '#F5C542'] : !r.last ? ['🆕 Naya · bid nahi hua', '#60A5FA'] : r.chg >= 25 ? ['🚀 Sasta heera', '#22FF88'] : r.chg <= -25 ? ['🔻 Overpriced', '#FF4D6D'] : ['⚖️ Fair deal', '#FACC15']);
  const SORTS = ['gain', 'loss', 'rating', 'pick', 'price', 'up'];
  const sort = SORTS.includes(searchParams?.s) ? searchParams.s : 'gain';
  const role = ['bat', 'bowl', 'ar', 'fld'].includes(searchParams?.r) ? searchParams.r : '';
  const q = String(searchParams?.q || '').trim().toLowerCase().slice(0, 40);
  let view = rows.filter((r) => (!q || r.p.full_name.toLowerCase().includes(q) || r.p.player_code.toLowerCase().includes(q)) && (!role || r.role[1] === role) && (sort !== 'up' || r.up));
  const cmp = {
    gain: (a, b) => b.move - a.move, loss: (a, b) => a.move - b.move, rating: (a, b) => b.rating - a.rating || b.fair - a.fair,
    pick: (a, b) => (b.rating >= 40) - (a.rating >= 40) || b.chg - a.chg, price: (a, b) => (b.owner ? b.fair : (b.last?.price ?? b.fair)) - (a.owner ? a.fair : (a.last?.price ?? a.fair)),
    up: (a, b) => b.rating - a.rating || b.fair - a.fair,
  }[sort];
  view = view.sort(cmp).slice(0, 80);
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
