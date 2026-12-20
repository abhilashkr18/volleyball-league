import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';
import Avatar from '@/components/Avatar';
import { loadMarket, loadKpl, sortRows, sortKpl, rs } from '@/lib/market';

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
.mk-switch{display:grid;gap:.6rem;margin-bottom:1rem}
.mk-sw{display:block;text-align:center;text-decoration:none;padding:.6rem 1rem;border-radius:14px;font-weight:900;text-transform:uppercase;letter-spacing:.06em;font-size:.85rem;color:#86FFC0;border:2px solid rgba(34,255,136,.45);background:#06130C}
.mk-sw.on{background:#22FF88;color:#031008}
.mk-sw.kpl{position:relative;overflow:hidden;padding:1.15rem 1rem;font-size:clamp(1.35rem,6.5vw,2.2rem);font-style:italic;letter-spacing:.04em;color:#FFF7D1;border:3px solid #FFC83D;border-bottom-width:8px;border-radius:20px;background:linear-gradient(115deg,#7C1D6F,#C2410C 48%,#FFC83D);text-shadow:0 2px 0 rgba(0,0,0,.55),0 0 18px rgba(255,255,255,.75);animation:mk-pulse 1.4s ease-in-out infinite}
.mk-sw.kpl:after{content:"";position:absolute;top:0;bottom:0;width:60px;left:-80px;background:linear-gradient(100deg,transparent,rgba(255,255,255,.65),transparent);transform:skewX(-20deg);animation:mk-shine 2.6s ease-in-out infinite}
.mk-sw.kpl small{display:block;font-size:.7rem;font-style:normal;letter-spacing:.14em;margin-top:.15rem;text-shadow:none;color:#FFF0B8}
@keyframes mk-pulse{0%,100%{transform:scale(1);box-shadow:0 0 14px #FFC83D,0 0 30px rgba(236,72,153,.5)}50%{transform:scale(1.025);box-shadow:0 0 34px #FFC83D,0 0 72px rgba(236,72,153,.95)}}
@keyframes mk-shine{0%{left:-80px}60%,100%{left:120%}}
body:has(.mk.kp){background:radial-gradient(circle at 50% 0,rgba(255,200,61,.2),transparent 45%),radial-gradient(circle at 0 70%,rgba(236,72,153,.2),transparent 45%),repeating-linear-gradient(0deg,rgba(255,255,255,.025) 0 1px,transparent 1px 34px),#080402}
.mk.kp{--g:#FFC83D;--soft:#C9B98A;color:#FFF6DC}
.kp .mk-hero{border-color:#FFC83D;background:radial-gradient(circle at 50% 0,rgba(255,200,61,.38),transparent 62%),radial-gradient(circle at 0 100%,rgba(236,72,153,.3),transparent 55%),linear-gradient(180deg,#1a1004,#0a0502);box-shadow:0 0 50px rgba(255,200,61,.32)}
.kp .mk-hero h1{color:#FFE08A;-webkit-text-fill-color:#FFE08A;text-shadow:2px 2px 0 #FFC83D,4px 4px 0 #B45309,6px 6px 0 #7C2D12,8px 14px 22px rgba(0,0,0,.85)}
.kp .mk-tape{border-color:rgba(255,200,61,.4);background:#0e0803}
.kp .mk-st{border-color:rgba(255,200,61,.4);background:#130b04}
.kp .mk-st b{color:#FFC83D;text-shadow:0 0 14px rgba(255,200,61,.5)}
.kp .mk-tabs a{color:#FFC83D;border-color:rgba(255,200,61,.5);background:#130b04}
.kp .mk-tabs a.on{background:#FFC83D;color:#1a1004;box-shadow:0 0 22px rgba(255,200,61,.6)}
.kp .mk-q input{border-color:rgba(255,200,61,.45);background:#0e0803;color:#FFF6DC}
.kp .mk-row{border-color:rgba(255,200,61,.3);background:linear-gradient(100deg,color-mix(in srgb,var(--c) 12%,#130b04),#0a0502 75%)}
.kp .mk-row img,.kp .mk-row .ph{background:#1a1004}
.kp .mk-note{border-color:rgba(255,200,61,.4)}
.kp .mk-chips i{background:rgba(255,200,61,.1);color:#FFE9B0;border-color:rgba(255,200,61,.3)}
@keyframes mk-run{from{transform:translateX(0)}to{transform:translateX(-50%)}}
@media (prefers-reduced-motion:reduce){.mk *,.mk *:after{animation:none!important}}
`;

export default async function Market({ searchParams }) {
  const sb = supabaseServer();
  const kpl = searchParams?.m === 'kpl';
  const { rows, isAdmin } = kpl
    ? { rows: (await loadKpl(sb)).rows, isAdmin: !!(await sb.rpc('is_admin')).data }
    : await loadMarket(sb);

  const tag = (r) => (r.owner ? ['👑 Owner · bid nahi hota', '#F5C542'] : !r.last ? ['🆕 Naya · bid nahi hua', '#60A5FA'] : r.chg >= 25 ? ['🚀 Sasta heera', '#22FF88'] : r.chg <= -25 ? ['🔻 Overpriced', '#FF4D6D'] : ['⚖️ Fair deal', '#FACC15']);
  const SORTS = kpl ? ['val', 'pick', 'over', 'ovr', 'own', 'gain'] : ['gain', 'loss', 'rating', 'pick', 'price', 'up'];
  const sort = SORTS.includes(searchParams?.s) ? searchParams.s : SORTS[0];
  const role = ['bat', 'bowl', 'ar', 'fld'].includes(searchParams?.r) ? searchParams.r : '';
  const q = String(searchParams?.q || '').trim().toLowerCase().slice(0, 40);
  const view = (kpl ? sortKpl : sortRows)(rows, sort, role, q).slice(0, 80);
  const href = (o) => { const p = new URLSearchParams({ ...(kpl ? { m: 'kpl' } : {}), s: sort, ...(role ? { r: role } : {}), ...(q ? { q } : {}), ...o }); if (!p.get('r')) p.delete('r'); return `/market?${p}`; };

  const movers = [...rows].sort((a, b) => Math.abs(b.move) - Math.abs(a.move)).slice(0, 12);
  const anch = rows.filter((r) => r.last);
  const top = [...anch].sort((a, b) => b.last.price - a.last.price)[0];
  const total = anch.reduce((s, r) => s + r.last.price, 0);
  const TABS = kpl ? [['val', '💰 Top Value'], ['pick', '💎 Sasta Heera'], ['over', '🔻 Overpriced'], ['ovr', '⭐ Top OVR'], ['own', '👑 Owners'], ['gain', '🚀 Movers']] : [['gain', '🚀 Gainers'], ['loss', '🔻 Losers'], ['rating', '⭐ Top Rating'], ['pick', '💎 Fantasy Picks'], ['price', '💰 Mehnge'], ['up', '🔮 Upcoming']];
  const ROLES = [['', 'Sab'], ['bat', '🏏 Batter'], ['bowl', '🎯 Bowler'], ['ar', '⚡ All-rounder'], ['fld', '🧤 Fielder']];

  return (
    <main className={`wrap mk${kpl ? ' kp' : ''}`} style={{ maxWidth: 860 }}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="mk-switch">
        <Link href="/market?m=kpl" className="mk-sw kpl">🏆 KPL STOCK 🔥<small>{kpl ? 'KPL KHILAADI · PICHLE BIDS SE VALUE' : 'SIRF KPL PLAYERS · KPL 6 SE PEHLE DEKHO'}</small></Link>
        <Link href="/market" className={`mk-sw${kpl ? '' : ' on'}`}>📈 Sab Players</Link>
      </div>
      <section className="mk-hero">
        <div style={{ fontSize: '2.2rem' }}>{kpl ? '🏆' : '📈'}</div>
        {kpl ? <h1>KPL<br />Stock Exchange</h1> : <h1>Player<br />Stock Market</h1>}
        <p>{kpl ? 'Sirf KPL khelne wale players. Value pichle KPL bids se, OVR KPL ke performance se. Agle auction me kaun kitne me jayega?' : 'Purane KPL bids aur auction vs stats ki asli value. Kaun sasta, kaun mehnga?'}</p>
        <p style={{ marginTop: '.8rem' }}><a className="btn" href={`/market/pdf?${kpl ? 'm=kpl&' : ''}${role ? `r=${role}` : ''}`} download>📄 PDF download karo</a></p>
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
            <div className="mk-st"><small>{kpl ? 'KPL players' : 'Listed players'}</small><b>{rows.length}</b></div>
            <div className="mk-st"><small>{kpl ? 'Average bid' : 'Pichle bids ka total'}</small><b>{kpl ? (anch.length ? rs(total / anch.length) : '-') : rs(total)}</b></div>
            <div className="mk-st"><small>Sabse mehnga</small><b>{top ? rs(top.last.price) : '-'}</b></div>
          </div>

          <div className="mk-tabs">
            {TABS.map(([s, l]) => <Link key={s} href={href({ s })} className={sort === s ? 'on' : ''}>{l}</Link>)}
          </div>
          <div className="mk-tabs sm">
            {ROLES.map(([r, l]) => <Link key={r} href={href({ r })} className={role === r ? 'on' : ''}>{l}</Link>)}
          </div>
          <form className="mk-q" action="/market">
            {kpl && <input type="hidden" name="m" value="kpl" />}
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
                    {r.chips && r.chips.map((c) => <i key={c}>💵 {c}</i>)}
                    <i>🏏 {r.x.M} {kpl ? 'KPL match' : 'match'}</i><i>🏃 {r.x.runs} run</i><i>🎯 {r.x.wk} wkt</i>
                    {(r.x.catches + r.x.ro) > 0 && <i>🧤 {r.x.catches + r.x.ro}</i>}{r.x.potm > 0 && <i>🏆 {r.x.potm} MOTM</i>}{r.hn > 0 && <i>🧢 {r.hn} KPL award</i>}
                  </div>
                  <div><Spark pts={r.pts} up={r.move >= 0} /></div>
                </span>
                <span className="mk-v">
                  <div className="ovr"><b>{r.rating}</b><small>OVR</small></div>
                  <div className="p">{rs(r.fair)}</div>
                  <div className="ch" style={{ color: mc }}>{r.move >= 0 ? '▲' : '▼'} {Math.abs(Math.round(r.move))}%</div>
                  <small>{r.moveLabel}{r.last ? ` · Pichla bid ${rs(r.last.price)}` : (kpl ? ' · expected bid' : ' · expected price')}</small>
                </span>
              </Link>
            );
          })}
          <p className="mk-note">
            {kpl && <>KPL Stock kaise banta hai: value pichle KPL auctions ke bids se banti hai (naya bid zyada ginta hai), aur KPL ke apne stats se thoda adjust hoti hai. Jinka bid nahi hua (jaise owners) unki value KPL performance se aati hai. OVR sirf KPL ke performance aur bids se banta hai, baaki matches isme nahi ginte. Abhi KPL 4 aur 5 ke scorecards ginti me hain; KPL 1 se 3 ke scores aate hi ye aur sahi ho jayega. </>}
            {!kpl && <>Kaise banta hai: har player ki "value" uske career XP (matches, runs, wickets, catches, MOTM…) se nikalti hai, aur purane KPL bids aur auction ke daam ke scale par set hoti hai (sab players ke price/XP ka median). Value purane bid se upar ho to player sasta tha, neeche ho to mehnga. 🔮 Upcoming tab me naye auction ke players dikhte hain; jinka bid nahi hua unka expected price stats se banta hai aur naye auction ke saath wahi hilta rehta hai. ▲▼ % pichle 7 din (ya 1 din) ki value se hai, har naye match ke stats ke saath badalta hai. OVR 1-99 rating sab players me XP ki rank hai. Fantasy Picks = achhi rating wale aur apne daam se sasta players. Ye fun feature hai, koi asli paisa nahi.</>}
          </p>
        </>
      )}
    </main>
  );
}
