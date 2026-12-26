import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';
import Avatar from '@/components/Avatar';

// Home page band: a small live dashboard built from the Leaderboard, Awards, Streaks and Hall of Fame data.
const CSS = `
@property --hbg{syntax:'<angle>';inherits:false;initial-value:0deg}
.hb{margin:2.2rem 0 1.6rem}
.hb-head{text-align:center;margin-bottom:1.1rem}
.hb-head .k{display:inline-block;padding:.3rem 1rem;border-radius:999px;font-weight:900;font-size:.8rem;letter-spacing:.14em;text-transform:uppercase;color:#04121C;background:linear-gradient(90deg,#22D3EE,#4ADE80,#FB923C);box-shadow:0 0 18px rgba(34,211,238,.6)}
.hb-head h2{margin:.5rem 0 .2rem;font-size:clamp(1.9rem,7.5vw,3.2rem);font-style:italic;text-transform:uppercase;line-height:1.02;color:#E0F2FE;text-shadow:2px 2px 0 #4C1D95,4px 4px 0 #BE185D}
.hb-head h2 em{font-style:italic;background:linear-gradient(90deg,#22D3EE,#C084FC,#F472B6,#FB923C,#22D3EE);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;text-shadow:none;animation:hbFlow 6s linear infinite}
.hb-head p{margin:.2rem 0 0;color:#9fb3c8;letter-spacing:.1em;text-transform:uppercase;font-weight:700;font-size:.85rem}
.hb-nums{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.6rem;margin:0 0 1.2rem}
.hb-nums div{--c:#22D3EE;text-align:center;padding:.7rem .3rem;border-radius:16px;border:2px solid var(--c);background:#0B1020;box-shadow:0 0 14px color-mix(in srgb,var(--c) 50%,transparent);animation:hbPulse 2.6s ease-in-out infinite}
.hb-nums div:nth-child(2){--c:#F472B6;animation-delay:-.6s}.hb-nums div:nth-child(3){--c:#4ADE80;animation-delay:-1.2s}.hb-nums div:nth-child(4){--c:#FB923C;animation-delay:-1.8s}
.hb-nums b{display:block;font:400 clamp(1.5rem,6vw,2.3rem)/1 var(--font-head,Impact),Impact,sans-serif;color:var(--c);text-shadow:0 0 14px var(--c)}
.hb-nums small{display:block;margin-top:.15rem;color:#9fb3c8;font-weight:800;font-size:.66rem;letter-spacing:.1em;text-transform:uppercase}
.hb-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1.2rem;padding:.3rem}
.hb-card{--c1:#22D3EE;--c2:#C084FC;--c3:#F472B6;position:relative;isolation:isolate;padding:1rem 1rem 1.1rem;border-radius:20px;background:linear-gradient(165deg,#12182b,#070b16 80%);box-shadow:0 0 20px color-mix(in srgb,var(--c1) 35%,transparent),0 12px 26px rgba(0,0,0,.5)}
.hb-card::before{content:"";position:absolute;inset:-3px;border-radius:23px;padding:3px;z-index:-1;background:conic-gradient(from var(--hbg),var(--c1),var(--c2),var(--c3),var(--c1));-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude;animation:hbSpin 4.5s linear infinite}
.hb-card.w{--c1:#4ADE80;--c2:#22D3EE;--c3:#C084FC}.hb-card.a{--c1:#F472B6;--c2:#FB923C;--c3:#C084FC}.hb-card.s{--c1:#FB923C;--c2:#F472B6;--c3:#FF2E63}
.hb-card h3{display:flex;justify-content:space-between;align-items:center;gap:.5rem;margin:0 0 .7rem;font-size:1rem;font-style:italic;text-transform:uppercase;letter-spacing:.04em;color:var(--c1);text-shadow:0 0 12px var(--c1)}
.hb-card h3 a{font-size:.7rem;font-style:normal;font-weight:800;letter-spacing:.06em;color:#9fb3c8;text-decoration:none;white-space:nowrap}
.hb-row{display:flex;align-items:center;gap:.65rem;padding:.4rem .5rem;margin:.3rem 0;border-radius:12px;color:inherit;text-decoration:none;background:#0B1020;border-left:4px solid var(--c1);transition:transform .15s}
.hb-row:hover{transform:translateX(4px)}
.hb-rk{flex:none;width:1.3rem;text-align:center;font-weight:900;color:var(--c1)}
.hb-av{width:36px;height:36px;border-radius:50%;object-fit:cover;object-position:top;flex:none;display:flex;align-items:center;justify-content:center;font-weight:800;color:var(--c1);background:#0B2236;border:2px solid var(--c1)}
.hb-nm{flex:1;min-width:0;font-weight:800;font-size:.9rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.hb-v{font-weight:900;color:var(--c1);text-shadow:0 0 10px var(--c1)}
.hb-win{display:flex;align-items:center;gap:.8rem;color:inherit;text-decoration:none;margin:.3rem 0 .6rem}
.hb-win .hb-av{width:64px;height:64px;border-width:3px;font-size:1.4rem;box-shadow:0 0 18px var(--c1)}
.hb-win b{display:block;font-size:1.05rem}
.hb-win small{display:block;color:#9fb3c8;font-weight:700}
.hb-win em{display:block;font-style:normal;color:var(--c1);font-weight:800;margin-top:.1rem}
.hb-legends{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:.7rem;margin-top:1.2rem}
.hb-leg{--c:#C084FC;padding:.7rem 1rem;border-radius:16px;border:2px solid var(--c);background:linear-gradient(160deg,color-mix(in srgb,var(--c) 18%,#0B1020),#070b16);box-shadow:0 0 16px color-mix(in srgb,var(--c) 45%,transparent);color:inherit;text-decoration:none;animation:hbPulse 3s ease-in-out infinite}
.hb-leg:nth-child(2){--c:#22D3EE;animation-delay:-1s}.hb-leg:nth-child(3){--c:#F472B6;animation-delay:-2s}
.hb-leg small{display:block;color:var(--c);font-weight:900;font-size:.68rem;letter-spacing:.12em;text-transform:uppercase}
.hb-leg b{display:block;margin:.15rem 0;font:400 1.6rem/1 var(--font-head,Impact),Impact,sans-serif;color:#fff;text-shadow:0 0 14px var(--c)}
.hb-leg span{font-weight:700;font-size:.85rem;color:#cfe3f3}
.hb-empty{color:#9fb3c8;font-size:.9rem;margin:.2rem 0}
@keyframes hbSpin{to{--hbg:360deg}}
@keyframes hbFlow{to{background-position:300% 0}}
@keyframes hbPulse{0%,100%{filter:brightness(1)}50%{filter:brightness(1.14)}}
@media (max-width:640px){.hb-grid{grid-template-columns:minmax(0,1fr)}.hb-nums{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (prefers-reduced-motion:reduce){.hb *,.hb *::before{animation:none!important}}
`;

const fmtNum = (v) => Number(v).toLocaleString('en-IN');

function Face({ p }) {
  return p?.photo_url ? <Avatar className="hb-av" src={p.photo_url} alt="" /> : <span className="hb-av">{(p?.full_name || '?')[0]}</span>;
}
function Rows({ rows, empty }) {
  if (!rows.length) return <p className="hb-empty">{empty}</p>;
  return rows.map((r, i) => (
    <Link key={r.player_code} href={`/players/${r.player_code}`} className="hb-row">
      <span className="hb-rk">{i + 1}</span><Face p={r} /><span className="hb-nm">{r.full_name}</span><span className="hb-v">{fmtNum(r.value)}</span>
    </Link>
  ));
}

// Pure view (easy to test). The data loading is in the default export below.
export function HomeBoardView({ t, hi, runs, wickets, week, month, streaks, legends, nums }) {
  const label = (a) => (a.kind === 'month' ? new Date(a.starts_on).toLocaleDateString(hi ? 'hi-IN' : 'en-IN', { month: 'long', year: 'numeric' }) : t('Week of ', 'सप्ताह: ') + new Date(a.starts_on).toLocaleDateString(hi ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short' }));
  const awardBlock = (a, p, title) => (a && p ? (
    <Link href={`/players/${p.player_code}`} className="hb-win">
      <Face p={p} />
      <span><small>{title}</small><b>{p.full_name}</b><em>{a.highlight || label(a)}</em></span>
    </Link>
  ) : null);
  return (
    <section className="hb">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="hb-head">
        <span className="k">{t('★ Live from the ground', '★ मैदान से सीधा')}</span>
        <h2>{hi ? <>ग्राउंड का <em>स्कोरबोर्ड</em></> : <>Ground <em>Scoreboard</em></>}</h2>
        <p>{t('Straight from our players, leaderboards and awards', 'हमारे खिलाड़ियों, लीडरबोर्ड और अवॉर्ड्स से')}</p>
      </div>
      <div className="hb-nums">
        <div><b>{fmtNum(nums.players)}</b><small>{t('Players', 'खिलाड़ी')}</small></div>
        <div><b>{fmtNum(nums.matches)}</b><small>{t('Matches', 'मैच')}</small></div>
        <div><b>{fmtNum(nums.events)}</b><small>{t('Events', 'इवेंट')}</small></div>
        <div><b>{fmtNum(nums.sports)}</b><small>{t('Sports', 'खेल')}</small></div>
      </div>
      <div className="hb-grid">
        <div className="hb-card">
          <h3>🏏 {t('Top run scorers', 'सबसे ज़्यादा रन')} <Link href="/leaderboard?c=runs">{t('All →', 'सभी →')}</Link></h3>
          <Rows rows={runs} empty={t('No stats yet.', 'अभी आँकड़े नहीं हैं।')} />
        </div>
        <div className="hb-card w">
          <h3>🎯 {t('Top wicket takers', 'सबसे ज़्यादा विकेट')} <Link href="/leaderboard?c=wickets">{t('All →', 'सभी →')}</Link></h3>
          <Rows rows={wickets} empty={t('No stats yet.', 'अभी आँकड़े नहीं हैं।')} />
        </div>
        <div className="hb-card a">
          <h3>🏅 {t('Player awards', 'प्लेयर अवॉर्ड')} <Link href="/awards">{t('All →', 'सभी →')}</Link></h3>
          {awardBlock(week?.a, week?.p, t('Player of the Week', 'प्लेयर ऑफ़ द वीक'))}
          {awardBlock(month?.a, month?.p, t('Player of the Month', 'प्लेयर ऑफ़ द मंथ'))}
          {!(week?.a && week?.p) && !(month?.a && month?.p) && <p className="hb-empty">{t('Not announced yet.', 'अभी घोषित नहीं हुआ।')}</p>}
        </div>
        <div className="hb-card s">
          <h3>🔥 {t('Hot win streaks', 'जीत की लड़ी')} <Link href="/streaks">{t('All →', 'सभी →')}</Link></h3>
          <Rows rows={streaks} empty={t('No active streaks.', 'अभी कोई लड़ी नहीं।')} />
        </div>
      </div>
      {legends.length > 0 && (
        <div className="hb-legends">
          {legends.map((l) => (
            <Link key={l.id} href="/hall-of-fame" className="hb-leg">
              <small>👑 {t('Hall of Fame', 'हॉल ऑफ़ फ़ेम')}</small><b>{l.value || l.title}</b><span>{l.value ? `${l.title}${l.who ? ` · ${l.who}` : ''}` : l.who || ''}</span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

export default async function HomeBoard({ t, hi, sports = 0 }) {
  const sb = supabaseServer();
  const [pl, ca, aw, hf, evC, mC] = await Promise.all([
    sb.from('players').select('player_code,full_name,photo_url').eq('status', 'active'),
    sb.from('player_career').select('player_code,stats,extras'),
    sb.from('player_awards').select('*').order('starts_on', { ascending: false }).limit(40),
    sb.from('hall_of_fame').select('*').order('sort_order').order('id').limit(3),
    sb.from('events').select('*', { count: 'exact', head: true }),
    sb.from('matches').select('*', { count: 'exact', head: true }).eq('status', 'completed'),
  ]);
  const players = pl.data || [];
  const by = new Map(players.map((p) => [p.player_code, p]));
  const top = (pick) => (ca.data || [])
    .map((c) => ({ ...by.get(c.player_code), value: Number(pick(c)) || 0 }))
    .filter((r) => r.full_name && r.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, 3);
  const awardOf = (kind) => { const a = (aw.data || []).find((x) => x.kind === kind); const p = a && by.get(a.player_code); return a && p ? { a, p } : null; };
  return HomeBoardView({
    t, hi,
    runs: top((c) => c.stats?.Runs),
    wickets: top((c) => c.stats?.Wickets),
    week: awardOf('week'),
    month: awardOf('month'),
    streaks: top((c) => c.extras?.cricket?.current_win_streak),
    legends: (hf.data || []).map((l) => ({ id: l.id, title: l.title, value: l.value, who: by.get(l.player_code)?.full_name || l.player_name || '' })),
    nums: { players: players.length, matches: mC.count || 0, events: evC.count || 0, sports },
  });
}
