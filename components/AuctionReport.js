import { rupee } from '@/lib/auction';
import Avatar from '@/components/Avatar';

const CSS = `
.rp-sheet{max-width:920px;margin:0 auto;background:#fff;color:#14141a;border-radius:14px;padding:1.4rem;font-family:var(--font-body),system-ui,sans-serif;line-height:1.4;box-shadow:0 0 40px rgba(255,106,0,.18)}
.rp-sheet *{box-sizing:border-box}
.rp-hd{display:flex;align-items:center;gap:1rem;border-bottom:4px solid #FF6A00;padding-bottom:.9rem}
.rp-hd img.lg{height:64px;width:auto;border-radius:8px}
.rp-hd .tt{flex:1;min-width:0}
.rp-kick{font-size:.72rem;letter-spacing:.18em;text-transform:uppercase;color:#FF6A00;font-weight:800}
.rp-title{font-family:var(--font-head),Impact,sans-serif;font-size:clamp(1.5rem,5vw,2.3rem);line-height:1.05;text-transform:uppercase;margin:.15rem 0;font-weight:400}
.rp-sub{font-size:.85rem;color:#555}
.rp-h2{font-family:var(--font-head),Impact,sans-serif;font-weight:400;text-transform:uppercase;font-size:1.25rem;margin:1.4rem 0 .6rem;padding-left:.6rem;border-left:5px solid #FF6A00;letter-spacing:.02em}
.rp-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:.55rem;margin-top:1rem}
@media(max-width:640px){.rp-stats{grid-template-columns:repeat(2,1fr)}}
.rp-stat{background:#FFF4EA;border:1px solid #FFD2AE;border-radius:10px;padding:.6rem .7rem}
.rp-stat b{display:block;font-family:var(--font-head),Impact,sans-serif;font-weight:400;font-size:1.45rem;line-height:1.1;color:#D44D00}
.rp-stat span{font-size:.72rem;color:#555;text-transform:uppercase;letter-spacing:.06em}
.rp-note{font-size:.8rem;color:#555;margin:.5rem 0 0}
.rp-tw{overflow-x:auto}
.rp-t{width:100%;border-collapse:collapse;font-size:.85rem}
.rp-t th{background:#14141a;color:#fff;text-align:left;padding:.4rem .5rem;font-size:.72rem;letter-spacing:.06em;text-transform:uppercase;font-weight:700;white-space:nowrap}
.rp-t td{padding:.38rem .5rem;border-bottom:1px solid #E7E7EC;vertical-align:middle}
.rp-t tr:nth-child(even) td{background:#FAFAFC}
.rp-t .r{text-align:right;white-space:nowrap}
.rp-t .c{text-align:center}
.rp-t tfoot td{font-weight:800;background:#FFF4EA;border-top:2px solid #FF6A00}
.rp-pl{display:flex;align-items:center;gap:.5rem;min-width:0}
.rp-ph{width:26px;height:26px;border-radius:50%;object-fit:cover;background:#E7E7EC;display:inline-grid;place-items:center;font-size:.72rem;font-weight:800;flex:none;color:#555}
.rp-tag{display:inline-block;font-size:.62rem;font-weight:800;letter-spacing:.05em;text-transform:uppercase;padding:.05rem .4rem;border-radius:6px;background:#EEE3FF;color:#6B2FC0;margin-left:.3rem;vertical-align:middle}
.rp-sk{color:#555}
.rp-gold{font-weight:800;color:#B35400}
.rp-top{display:grid;grid-template-columns:repeat(5,1fr);gap:.5rem}
@media(max-width:760px){.rp-top{grid-template-columns:repeat(2,1fr)}}
.rp-tp{border:1px solid #E7E7EC;border-radius:10px;padding:.55rem;text-align:center;background:#fff}
.rp-tp:first-child{background:linear-gradient(180deg,#FFF3C4,#FFE08A);border-color:#E9B400}
.rp-tp .n{font-size:.68rem;color:#777;font-weight:800;letter-spacing:.08em}
.rp-tp .pn{font-weight:800;font-size:.88rem;margin:.15rem 0;line-height:1.15}
.rp-tp .pr{font-family:var(--font-head),Impact,sans-serif;font-size:1.2rem;color:#D44D00}
.rp-tp .tm{font-size:.72rem;color:#555}
.rp-team{border:1px solid #D9D9E0;border-radius:12px;margin-bottom:.9rem;overflow:hidden;break-inside:avoid;page-break-inside:avoid}
.rp-th{display:flex;align-items:center;gap:.7rem;background:#14141a;color:#fff;padding:.6rem .8rem;flex-wrap:wrap}
.rp-th img,.rp-th .lgo{width:40px;height:40px;border-radius:9px;object-fit:cover;background:#2a2a32;display:grid;place-items:center;font-weight:800;flex:none}
.rp-th .nm{font-family:var(--font-head),Impact,sans-serif;font-size:1.25rem;text-transform:uppercase;line-height:1.05}
.rp-th .ow{font-size:.75rem;color:#c9c9d2}
.rp-th .fin{margin-left:auto;display:flex;gap:1rem;font-size:.72rem;color:#c9c9d2;text-align:right}
.rp-th .fin b{display:block;color:#FFB36B;font-size:.95rem}
.rp-empty{padding:.7rem;color:#777;font-size:.85rem}
.rp-ft{margin-top:1.4rem;padding-top:.7rem;border-top:2px solid #FF6A00;font-size:.75rem;color:#666;display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap}
.rp-bar{max-width:920px;margin:0 auto 1rem;display:flex;gap:.6rem;flex-wrap:wrap;align-items:center}
@media(max-width:640px){
  .rp-sheet{padding:.9rem;border-radius:10px}
  .rp-hd img.lg{height:48px}
  .rp-t{font-size:.76rem}
  .rp-t th,.rp-t td{padding:.38rem .3rem}
  .rp-t .hm,.rp-code{display:none}
  .rp-ph{width:22px;height:22px}
  .rp-pl{gap:.35rem}
  .rp-th .fin{margin-left:0;width:100%;justify-content:space-between;gap:.4rem}
}
@media print{
  .rp-t .hm{display:table-cell!important}
  .rp-code{display:inline!important}
  @page{size:A4;margin:11mm}
  html,body{background:#fff!important}
  body{min-height:0!important}
  .top,.foot,.rp-bar{display:none!important}
  .wrap{padding:0!important;max-width:none!important}
  .rp-sheet{box-shadow:none;border-radius:0;padding:0;max-width:none}
  *{-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .rp-t{font-size:10.5px}
  .rp-t tr{break-inside:avoid;page-break-inside:avoid}
  .rp-t tfoot{display:table-row-group}
  .rp-h2{break-after:avoid;page-break-after:avoid}
  .rp-pg{break-before:page;page-break-before:always}
}
`;

const ist = (d, opt) => new Date(d).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', ...opt });
const nameOf = (l) => l.players?.full_name || l.foreign_name || 'Player';
const sum = (arr, f) => arr.reduce((n, x) => n + (Number(f(x)) || 0), 0);

function Ph({ l }) {
  const p = l.players?.photo_url;
  return p ? <Avatar thumb="sm" className="rp-ph" src={p} alt="" /> : <span className="rp-ph">{nameOf(l)[0]}</span>;
}
function Who({ l }) {
  return (
    <span className="rp-pl"><Ph l={l} /><span><b>{nameOf(l)}</b>{l.is_foreign && <span className="rp-tag">Guest</span>}{l.players?.player_code && <span className="rp-code" style={{ color: '#888', fontSize: '.72em' }}> {l.players.player_code}</span>}</span></span>
  );
}

export default function AuctionReport({ comp, auction: a, teams, lots, bidCounts = {}, generatedAt }) {
  const byTeam = Object.fromEntries(teams.map((t) => [String(t.team_id), t]));
  const tName = (id) => byTeam[String(id)]?.teams?.name || '-';
  const sold = lots.filter((l) => l.status === 'sold').sort((x, y) => new Date(x.resolved_at) - new Date(y.resolved_at));
  const unsold = lots.filter((l) => l.status === 'unsold');
  const waiting = lots.filter((l) => l.status === 'pending' || l.status === 'live');
  const spent = sum(sold, (l) => l.sold_price);
  const top = [...sold].sort((x, y) => Number(y.sold_price) - Number(x.sold_price));
  const totalBids = sum(Object.values(bidCounts), (n) => n);
  const first = sold.length ? sold[0].resolved_at : null;
  const last = sold.length ? sold[sold.length - 1].resolved_at : null;
  const day = (d) => ist(d, { day: 'numeric', month: 'long', year: 'numeric' });
  const when = first ? (day(first) === day(last) ? day(first) : `${day(first)} to ${day(last)}`) : null;
  const rows = teams.map((t) => {
    const mine = sold.filter((l) => String(l.sold_team_id) === String(t.team_id)).sort((x, y) => Number(y.sold_price) - Number(x.sold_price));
    const s = sum(mine, (l) => l.sold_price);
    return { t, mine, spent: s, left: Number(t.purse) - s };
  });

  return (
    <article className="rp-sheet">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <header className="rp-hd">
        <img className="lg" src="/logo.jpg" alt="Ground Zero Muri" />
        <div className="tt">
          <div className="rp-kick">Official auction report</div>
          <h1 className="rp-title">{comp.name}</h1>
          <div className="rp-sub">{[comp.sports?.name, 'Player auction', when, comp.venue].filter(Boolean).join(' · ')}</div>
        </div>
      </header>

      <div className="rp-stats">
        <div className="rp-stat"><b>{teams.length}</b><span>Teams</span></div>
        <div className="rp-stat"><b>{lots.length}</b><span>Players in pool</span></div>
        <div className="rp-stat"><b>{sold.length}</b><span>Sold</span></div>
        <div className="rp-stat"><b>{unsold.length + waiting.length}</b><span>Unsold / not auctioned</span></div>
        <div className="rp-stat"><b>{rupee(spent)}</b><span>Total spent</span></div>
        <div className="rp-stat"><b>{sold.length ? rupee(Math.round(spent / sold.length)) : '-'}</b><span>Average price</span></div>
        <div className="rp-stat"><b>{top[0] ? rupee(top[0].sold_price) : '-'}</b><span>Highest price</span></div>
        <div className="rp-stat"><b>{totalBids}</b><span>Total bids</span></div>
      </div>
      <p className="rp-note">
        Rules used: money pool {rupee(a.sport_pool)} · max {a.max_squad} players per team · default base {rupee(a.default_base)}
        {a.max_bid != null ? ` · highest price allowed ${rupee(a.max_bid)}` : ''}
        {Number(a.reserve_per_slot) > 0 ? ` · reserve ${rupee(a.reserve_per_slot)} per empty slot` : ''}
        {a.round > 1 ? ' · unsold players were re-auctioned in round 2' : ''}.
      </p>

      {top.length > 0 && (
        <>
          <h2 className="rp-h2">Most expensive buys</h2>
          <div className="rp-top">
            {top.slice(0, 5).map((l, i) => (
              <div className="rp-tp" key={l.id}>
                <div className="n">#{i + 1}</div>
                <div className="pn">{nameOf(l)}</div>
                <div className="pr">{rupee(l.sold_price)}</div>
                <div className="tm">{tName(l.sold_team_id)}</div>
              </div>
            ))}
          </div>
        </>
      )}

      <h2 className="rp-h2">Teams and squads</h2>
      {rows.map(({ t, mine, spent: s, left }) => (
        <section className="rp-team" key={t.id}>
          <div className="rp-th">
            {t.teams?.logo_url ? <Avatar thumb="sm" src={t.teams.logo_url} alt="" /> : <span className="lgo">{(t.teams?.name || '?')[0]}</span>}
            <div><div className="nm">{t.teams?.name}</div><div className="ow">{t.owner_name ? `Owner: ${t.owner_name}` : 'Owner not set'}</div></div>
            <div className="fin">
              <div><b>{rupee(t.purse)}</b>Purse</div>
              <div><b>{rupee(s)}</b>Spent</div>
              <div><b>{rupee(left)}</b>Left</div>
              <div><b>{mine.length}/{a.max_squad}</b>Squad</div>
            </div>
          </div>
          {mine.length === 0 ? <div className="rp-empty">No players bought.</div> : (
            <div className="rp-tw">
              <table className="rp-t">
                <thead><tr><th className="c">#</th><th>Player</th><th>Skill</th><th className="r hm">Base</th><th className="r">Bought for</th></tr></thead>
                <tbody>
                  {mine.map((l, i) => (
                    <tr key={l.id}><td className="c">{i + 1}</td><td><Who l={l} /></td><td className="rp-sk">{l.skill || '-'}</td><td className="r hm">{rupee(l.base_price)}</td><td className="r rp-gold">{rupee(l.sold_price)}</td></tr>
                  ))}
                </tbody>
                <tfoot><tr><td colSpan={3}>Total spent</td><td className="hm" /><td className="r">{rupee(s)}</td></tr></tfoot>
              </table>
            </div>
          )}
        </section>
      ))}

      <h2 className="rp-h2">Complete sale log (in order)</h2>
      {sold.length === 0 ? <p className="rp-note">No player has been sold.</p> : (
        <div className="rp-tw">
          <table className="rp-t">
            <thead><tr><th className="c">Lot</th><th>Player</th><th>Skill</th><th className="r hm">Base</th><th className="r">Sold for</th><th>Team</th><th className="c hm">Bids</th></tr></thead>
            <tbody>
              {sold.map((l) => (
                <tr key={l.id}>
                  <td className="c">{l.order_no ?? '-'}</td><td><Who l={l} /></td><td className="rp-sk">{l.skill || '-'}</td>
                  <td className="r hm">{rupee(l.base_price)}</td><td className="r rp-gold">{rupee(l.sold_price)}</td><td>{tName(l.sold_team_id)}</td><td className="c hm">{bidCounts[l.id] ?? 0}</td>
                </tr>
              ))}
            </tbody>
            <tfoot><tr><td colSpan={3}>Total ({sold.length} players)</td><td className="hm" /><td className="r">{rupee(spent)}</td><td /><td className="hm" /></tr></tfoot>
          </table>
        </div>
      )}

      {unsold.length + waiting.length > 0 && (
        <>
          <h2 className="rp-h2">Unsold and not auctioned</h2>
          <div className="rp-tw">
            <table className="rp-t">
              <thead><tr><th>Player</th><th>Skill</th><th className="r">Base</th><th>Status</th></tr></thead>
              <tbody>
                {[...unsold, ...waiting].map((l) => (
                  <tr key={l.id}><td><Who l={l} /></td><td className="rp-sk">{l.skill || '-'}</td><td className="r">{rupee(l.base_price)}</td><td>{l.status === 'unsold' ? 'Unsold' : 'Not auctioned'}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <footer className="rp-ft">
        <span>Ground Zero Muri · Muri, Jharkhand</span>
        <span>Report generated {ist(generatedAt, { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })} IST</span>
      </footer>
    </article>
  );
}
