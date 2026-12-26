import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';
import Countdown from '@/components/Countdown';
import { STATES } from '@/lib/groundStates';
import { loadWeather, analyse } from '@/lib/weather';
import GzWinMeter from '@/components/GzWinMeter';

const HI_STATE = { open: 'ग्राउंड खुला है', closed: 'ग्राउंड बंद है', wet: 'ग्राउंड गीला है', practice: 'प्रैक्टिस चल रही है', event: 'मैच या इवेंट चल रहा है' };

const CSS = `
@property --lvd{syntax:"<angle>";inherits:false;initial-value:0deg}
@keyframes lvspin{to{--lvd:360deg}}
@keyframes lvblink{50%{opacity:.25}}
@keyframes lvglow{0%,100%{box-shadow:0 0 14px rgba(244,63,94,.35)}50%{box-shadow:0 0 34px rgba(244,63,94,.8)}}
.lv{margin:1.2rem 0 0;display:grid;gap:.8rem}
.lv-card{position:relative;display:block;text-decoration:none;color:#E0F2FE;border-radius:18px;padding:1rem 1.1rem;background:linear-gradient(135deg,rgba(37,80,150,.5),rgba(8,18,40,.94) 70%),#0b1a36;border:2px solid #1e3f7a;overflow:hidden}
.lv-card::after{content:"";position:absolute;inset:-2px;border-radius:19px;padding:2px;pointer-events:none;background:conic-gradient(from var(--lvd),transparent 0 68%,var(--c,#22D3EE) 84%,transparent);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;animation:lvspin 5s linear infinite}
.lv-tag{display:inline-flex;align-items:center;gap:.4rem;font-size:.68rem;font-weight:900;letter-spacing:.16em;text-transform:uppercase;padding:.2rem .65rem;border-radius:99px;color:#04121C;background:var(--c,#22D3EE)}
.lv-tag i{width:.5rem;height:.5rem;border-radius:50%;background:#fff;animation:lvblink 1s infinite}
.lv-vs{font-family:var(--font-head),Impact,sans-serif;text-transform:uppercase;font-size:clamp(1.5rem,6.5vw,2.3rem);line-height:1.05;margin:.55rem 0 .15rem;text-shadow:0 3px 0 #000}
.lv-vs em{font-style:normal;color:var(--c,#22D3EE);font-size:.7em;margin:0 .3rem}
.lv-sub{color:#A9BAD2;font-size:.85rem}
.lv-sc{display:flex;gap:.5rem;align-items:center;flex-wrap:wrap;margin:.5rem 0 .1rem}
.lv-sc b{font-family:var(--font-head),Impact,sans-serif;font-weight:400;font-size:2rem;line-height:1;color:#fff;text-shadow:0 0 14px var(--c,#22D3EE)}
.lv-sc span{font-size:.8rem;color:#A9BAD2;font-weight:700}
.lv-go{display:inline-block;margin-top:.6rem;font-weight:900;font-size:.8rem;letter-spacing:.08em;text-transform:uppercase;color:var(--c,#22D3EE)}
.lv-live{--c:#F43F5E;animation:lvglow 1.6s ease-in-out infinite}
.lv-next{--c:#22D3EE}
.lv-res{--c:#F5B820}
.lv .cd{margin-top:.6rem}
.lv-alert{display:flex;gap:.7rem;align-items:center;text-decoration:none;color:#fff;border-radius:14px;padding:.75rem .95rem;font-weight:800;font-size:.92rem;line-height:1.35;border:2px solid var(--c);background:linear-gradient(135deg,color-mix(in srgb,var(--c) 38%,#06101f),#06101f 85%)}
.lv-alert .lv-ai{font-size:1.6rem;line-height:1}
.lv-alert.red{--c:#F43F5E;animation:lvglow 1.8s ease-in-out infinite}
.lv-alert.amber{--c:#F59E0B}
.lv-alert.blue{--c:#38BDF8}

/* ---------- Cosmic weather planet ---------- */
@keyframes cxfloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
@keyframes cxspin{to{transform:rotate(360deg)}}
@keyframes cxbar{from{width:0}}
@keyframes cxeq{0%,100%{height:30%}50%{height:100%}}
@keyframes cxglow{0%,100%{box-shadow:0 0 26px color-mix(in srgb,var(--c) 24%,transparent),inset 0 0 50px rgba(120,80,255,.10)}50%{box-shadow:0 0 52px color-mix(in srgb,var(--c) 50%,transparent),inset 0 0 60px rgba(120,80,255,.16)}}
.cx-wx{--c:#22D3EE;position:relative;overflow:hidden;border-radius:30px;padding:1.2rem 1.1rem 1.1rem;color:#E8F0FF;border:2px solid color-mix(in srgb,var(--c) 50%,#241b5a);background:radial-gradient(120% 90% at 0 0,color-mix(in srgb,var(--c) 20%,transparent),transparent 55%),radial-gradient(90% 80% at 100% 100%,rgba(168,85,247,.30),transparent 60%),linear-gradient(160deg,#0b1038,#05071a 72%);animation:cxglow 4s ease-in-out infinite}
.cx-wx.good{--c:#4ADE80}.cx-wx.maybe{--c:#F59E0B}.cx-wx.wet{--c:#38BDF8}.cx-wx.avoid{--c:#F43F5E}
.cx-wx>*{position:relative;z-index:1}
.cx-wx::before{content:"";position:absolute;inset:0;z-index:0;pointer-events:none;background:radial-gradient(1.4px 1.4px at 14% 22%,#fff,transparent 60%),radial-gradient(1px 1px at 38% 70%,#cfe9ff,transparent 60%),radial-gradient(1.2px 1.2px at 63% 18%,#fff,transparent 60%),radial-gradient(1px 1px at 82% 58%,#ffd6f5,transparent 60%),radial-gradient(1.3px 1.3px at 92% 12%,#fff,transparent 60%);opacity:.8}
.cx-top{display:flex;justify-content:space-between;align-items:center;gap:.5rem;flex-wrap:wrap}
.cx-live{display:inline-flex;align-items:center;gap:.5rem;font-size:.7rem;font-weight:900;letter-spacing:.16em;text-transform:uppercase;padding:.28rem .85rem;color:#04121C;background:var(--c);transform:skewX(-10deg);box-shadow:0 0 18px color-mix(in srgb,var(--c) 60%,transparent)}
.cx-live i{width:.5rem;height:.5rem;border-radius:50%;background:#fff;animation:lvblink 1s infinite}
.cx-place{font-size:.74rem;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:#A9B8E6}
.cx-hero{display:flex;align-items:center;gap:1rem;margin:.8rem 0 .4rem}
.cx-planet{position:relative;flex:none;width:clamp(124px,37vw,168px);aspect-ratio:1}
.cx-sphere{position:absolute;inset:15%;border-radius:50%;display:grid;place-items:center;font-size:clamp(2.2rem,10vw,3.3rem);background:radial-gradient(circle at 32% 26%,color-mix(in srgb,var(--c) 55%,#fff) 0,var(--c) 34%,color-mix(in srgb,var(--c) 38%,#05071a) 76%,#05071a 100%);box-shadow:0 0 40px color-mix(in srgb,var(--c) 60%,transparent),inset -14px -12px 26px rgba(0,0,0,.6);animation:cxfloat 5.5s ease-in-out infinite}
.cx-ring{position:absolute;left:-6%;right:-6%;top:39%;height:24%;border-radius:50%;border:3px solid color-mix(in srgb,var(--c) 72%,#fff);transform:rotate(-20deg);box-shadow:0 0 14px color-mix(in srgb,var(--c) 55%,transparent),inset 0 0 12px color-mix(in srgb,var(--c) 40%,transparent);pointer-events:none}
.cx-ring.b{left:-22%;right:-22%;top:33%;height:36%;opacity:.4;border-width:2px}
.cx-orb{position:absolute;inset:0;animation:cxspin 11s linear infinite;pointer-events:none}
.cx-orb i{position:absolute;top:2%;left:50%;width:11px;height:11px;margin-left:-5px;border-radius:50%;background:#fff;box-shadow:0 0 14px #fff,0 0 28px var(--c)}
.cx-tw{flex:1;min-width:0}
.cx-t{display:block;font-family:var(--font-head),Impact,sans-serif;font-weight:400;font-size:clamp(4.2rem,21vw,6.6rem);line-height:.9;color:#fff;text-shadow:0 0 26px var(--c),3px 3px 0 color-mix(in srgb,var(--c) 50%,#000),6px 6px 0 rgba(0,0,0,.45)}
.cx-t sup{font-size:.38em;vertical-align:top;margin-left:.1em}
.cx-c{font-weight:900;font-size:clamp(.95rem,4.4vw,1.35rem);text-transform:uppercase;letter-spacing:.03em;overflow-wrap:anywhere;margin-top:.35rem;color:var(--c);text-shadow:0 0 14px color-mix(in srgb,var(--c) 60%,transparent)}
.cx-rng{margin-top:.3rem;font-size:.82rem;font-weight:800;color:#B7C4EE}
.cx-inst{display:grid;gap:.5rem;grid-template-columns:repeat(3,1fr);margin:.9rem 0 .2rem}
.cx-inst>div{padding:.5rem .6rem .6rem;border-radius:14px;background:rgba(160,180,255,.07);border:1.5px solid color-mix(in srgb,var(--ic,var(--c)) 45%,transparent);min-width:0}
.cx-inst small{display:block;font-size:.58rem;font-weight:900;letter-spacing:.14em;text-transform:uppercase;color:#A9B8E6}
.cx-inst b{display:block;font-size:1.1rem;line-height:1.2;margin-top:.1rem;white-space:nowrap}
.cx-inst u{display:block;height:5px;border-radius:5px;margin-top:.4rem;background:rgba(255,255,255,.12);overflow:hidden;text-decoration:none}
.cx-inst u::after{content:"";display:block;height:100%;width:var(--w,10%);border-radius:5px;background:linear-gradient(90deg,var(--ic,var(--c)),#fff);animation:cxbar 1.2s ease-out}
.cx-inst i{display:block;font-style:normal;font-size:.7rem;font-weight:800;color:var(--ic,#C7D4E6);margin-top:.2rem}
.cx-v{display:flex;align-items:center;gap:.7rem;margin:.9rem 0 .2rem;padding:.55rem .9rem;border-radius:14px;border:2px solid var(--c);background:linear-gradient(90deg,color-mix(in srgb,var(--c) 30%,#080c2a),#080c2a 90%);box-shadow:0 0 24px color-mix(in srgb,var(--c) 35%,transparent)}
.cx-v small{flex:none;font-size:.6rem;font-weight:900;letter-spacing:.18em;text-transform:uppercase;color:#04121C;background:var(--c);padding:.25rem .6rem;border-radius:6px;transform:skewX(-10deg)}
.cx-v b{font-size:clamp(.95rem,3.8vw,1.1rem);line-height:1.3}
.cx-moons{display:grid;grid-template-columns:repeat(6,1fr);gap:.3rem;margin:.8rem 0 .3rem;text-align:center}
.cx-m{min-width:0}
.cx-mr{position:relative;width:clamp(40px,12vw,52px);aspect-ratio:1;margin:0 auto;border-radius:50%;display:grid;place-items:center;background:conic-gradient(var(--c) calc(var(--p)*1%),rgba(255,255,255,.14) 0);box-shadow:0 0 12px color-mix(in srgb,var(--c) 25%,transparent)}
.cx-mr::after{content:"";position:absolute;inset:3.5px;border-radius:50%;background:#070b24}
.cx-mr span{position:relative;z-index:1;font-size:clamp(1.1rem,4.4vw,1.5rem);line-height:1}
.cx-m b{display:block;font-size:.9rem;margin-top:.3rem}
.cx-m em{display:block;font-style:normal;font-size:.66rem;font-weight:800;color:var(--c)}
.cx-m small{display:block;font-size:.6rem;font-weight:800;color:#9FB0E0;letter-spacing:.04em}
.cx-days{display:grid;gap:.5rem;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));margin-top:.7rem}
.cx-days div{padding:.55rem .85rem;border-radius:14px;background:rgba(160,180,255,.07);border:1.5px solid color-mix(in srgb,var(--c) 38%,transparent);font-weight:800;font-size:.95rem}
.cx-days small{display:block;font-size:.6rem;font-weight:900;letter-spacing:.16em;text-transform:uppercase;color:var(--c)}
.cx-days em{font-style:normal;color:#A9B8E6;font-weight:700;font-size:.82rem}

/* ---------- Space-station panels ---------- */
@keyframes cxp{0%,100%{filter:drop-shadow(0 0 8px color-mix(in srgb,var(--c) 40%,transparent))}50%{filter:drop-shadow(0 0 20px color-mix(in srgb,var(--c) 85%,transparent))}}
.cx-pulse{display:grid;gap:1rem;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));padding:.2rem .1rem}
.cx-pw{--c:#A855F7;animation:cxp 3.6s ease-in-out infinite}
.cx-pw:nth-child(2){animation-delay:-1.2s}.cx-pw:nth-child(3){animation-delay:-2.4s}
.cx-p{display:block;position:relative;text-decoration:none;color:#fff;padding:2px;transition:transform .25s;clip-path:polygon(0 0,calc(100% - 30px) 0,100% 30px,100% 100%,30px 100%,0 calc(100% - 30px));background:linear-gradient(135deg,var(--c),color-mix(in srgb,var(--c) 15%,#0a0f2e) 55%,var(--c))}
.cx-p:hover,.cx-p:focus-visible{transform:translateY(-6px)}
.cx-pi{position:relative;min-height:176px;padding:1.2rem 1.2rem 1rem 1.3rem;overflow:hidden;clip-path:polygon(0 0,calc(100% - 29px) 0,100% 29px,100% 100%,29px 100%,0 calc(100% - 29px));background:radial-gradient(circle at 100% 0,color-mix(in srgb,var(--c) 38%,transparent),transparent 58%),linear-gradient(150deg,color-mix(in srgb,var(--c) 14%,#0a0f2e),#05071a 78%)}
.cx-pi>*{position:relative;z-index:1}
.cx-pi::before{content:"";position:absolute;z-index:0;right:-34px;bottom:-34px;width:150px;height:150px;border-radius:50%;border:2px dashed color-mix(in srgb,var(--c) 55%,transparent);animation:cxspin 24s linear infinite}
.cx-pi::after{content:"";position:absolute;z-index:0;right:-8px;bottom:-8px;width:100px;height:100px;border-radius:50%;border:1.5px solid color-mix(in srgb,var(--c) 35%,transparent)}
.cx-pi .wm{position:absolute;z-index:0;right:.5rem;bottom:.2rem;font-size:4.6rem;line-height:1;opacity:.3;filter:saturate(1.3)}
.cx-tag{display:inline-flex;align-items:center;gap:.5rem;font-size:.7rem;font-weight:900;letter-spacing:.16em;text-transform:uppercase;color:#04121C;background:var(--c);padding:.25rem .8rem;margin-bottom:.65rem;transform:skewX(-10deg)}
.cx-tag i{width:.5rem;height:.5rem;border-radius:50%;background:#fff;animation:lvblink 1.2s infinite}
.cx-sig{position:absolute!important;top:1.1rem;right:2.6rem;display:flex;gap:3px;align-items:flex-end;height:16px}
.cx-sig u{display:block;width:4px;height:50%;border-radius:2px;background:var(--c);animation:cxeq 1.1s ease-in-out infinite}
.cx-sig u:nth-child(2){animation-delay:-.3s}.cx-sig u:nth-child(3){animation-delay:-.6s}.cx-sig u:nth-child(4){animation-delay:-.9s}
.cx-pi b{display:block;font-size:clamp(1.2rem,5vw,1.55rem);line-height:1.25;font-weight:900;text-shadow:0 2px 0 rgba(0,0,0,.5)}
.cx-pi span.s{display:block;color:#C3D0F0;font-size:.9rem;margin-top:.45rem;font-weight:700}
.cx-pi em{display:inline-block;margin-top:.7rem;font-style:normal;font-weight:900;font-size:.8rem;letter-spacing:.1em;text-transform:uppercase;color:var(--c)}
@media(prefers-reduced-motion:reduce){.cx-wx,.cx-wx *,.cx-pw,.cx-pi::before,.cx-sig u,.lv-card::after,.lv-tag i,.lv-live{animation:none!important}}
`;

const ICON = (n) => (/cricket/i.test(n || '') ? '🏏' : /volley/i.test(n || '') ? '🏐' : /foot/i.test(n || '') ? '⚽' : /bad/i.test(n || '') ? '🏸' : /kabad/i.test(n || '') ? '🤼' : '🏆');
const whenIST = (s, hi) => { try { return new Date(s).toLocaleString(hi ? 'hi-IN' : 'en-IN', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' }); } catch { return ''; } };
const ago = (s, hi) => {
  const m = Math.max(0, Math.round((Date.now() - new Date(s).getTime()) / 60000));
  if (m < 2) return hi ? 'अभी' : 'just now';
  if (m < 60) return hi ? `${m} मिनट पहले` : `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return hi ? `${h} घंटे पहले` : `${h} h ago`;
  const d = Math.round(h / 24);
  return hi ? `${d} दिन पहले` : `${d} d ago`;
};

const SEL = 'id,status,round_label,scheduled_at,ended_at,cr_overs,team_a_id,team_b_id,winner_team_id,competitions(name,sports(name)),team_a:teams!matches_team_a_id_fkey(name),team_b:teams!matches_team_b_id_fkey(name)';

export default async function LivingStrip({ hi }) {
  const t = (en, h) => (hi ? h : en);
  const sb = supabaseServer();
  const now = Date.now();
  const [liveR, nextR, doneR, groundR, khR, wxRaw] = await Promise.all([
    sb.from('matches').select(SEL).eq('status', 'live').order('started_at', { ascending: false }).limit(2),
    sb.from('matches').select(SEL).eq('status', 'scheduled').gte('scheduled_at', new Date(now - 2 * 3600e3).toISOString()).order('scheduled_at', { ascending: true }).limit(1),
    sb.from('matches').select(SEL).eq('status', 'completed').gte('ended_at', new Date(now - 48 * 3600e3).toISOString()).order('ended_at', { ascending: false }).limit(1),
    sb.rpc('gz_ground_get', { p_limit: 1 }),
    sb.from('gz_times_posts').select('id,headline_en,headline_hi,happened_on,created_at').eq('hidden', false).order('created_at', { ascending: false }).limit(1),
    loadWeather(),
  ]);
  const live = liveR.data || [];
  const next = (nextR.data || [])[0];
  const done = (doneR.data || [])[0];
  const g = groundR.data || null;
  const status = g && g.status && STATES[g.status.state] ? g.status : null;
  const diary = g && g.diary && g.diary[0] ? g.diary[0] : null;
  const story = (khR.data || [])[0];

  // volleyball live set scores
  const sets = {};
  const volleyLive = live.filter((m) => !m.cr_overs).map((m) => m.id);
  if (volleyLive.length) {
    const { data } = await sb.from('match_sets').select('match_id,set_number,points_a,points_b,completed').in('match_id', volleyLive).order('set_number');
    for (const s of data || []) (sets[s.match_id] = sets[s.match_id] || []).push(s);
  }

  const names = (m) => [m.team_a && m.team_a.name ? m.team_a.name : 'Team A', m.team_b && m.team_b.name ? m.team_b.name : 'Team B'];
  const meta = (m) => [m.competitions && m.competitions.name, m.round_label].filter(Boolean).join(' · ');
  const icon = (m) => (m.cr_overs ? '🏏' : ICON(m.competitions && m.competitions.sports && m.competitions.sports.name));

  const showNext = next && !live.some((m) => m.id === next.id);
  const forWx = [
    ...live.map((m) => ({ id: m.id, at: now, a: (m.team_a && m.team_a.name) || 'Team A', b: (m.team_b && m.team_b.name) || 'Team B', live: true })),
    ...(showNext && next.scheduled_at ? [{ id: next.id, at: Date.parse(next.scheduled_at), a: (next.team_a && next.team_a.name) || 'Team A', b: (next.team_b && next.team_b.name) || 'Team B' }] : []),
  ];
  const W = wxRaw ? analyse(wxRaw, { now, matches: forWx }) : null;
  const winnerName = done ? (done.winner_team_id && done.winner_team_id === done.team_a_id ? names(done)[0] : done.winner_team_id && done.winner_team_id === done.team_b_id ? names(done)[1] : null) : null;

  if (!live.length && !showNext && !done && !status && !diary && !story && !W) return null;

  return (
    <section className="lv" aria-label={t('Happening at Ground Zero', 'ग्राउंड ज़ीरो में अभी')}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />

      {W && W.alerts.slice(0, 2).map((al, i) => {
        const body = (<><span className="lv-ai">{al.icon}</span><span>{hi ? al.hi : al.en}</span></>);
        return al.href
          ? <Link key={i} href={al.href} className={`lv-alert ${al.level}`}>{body}</Link>
          : <div key={i} className={`lv-alert ${al.level}`}>{body}</div>;
      })}

      {W && (
        <div className={`cx-wx ${W.verdict.state}`}>
          <div className="cx-top">
            <span className="cx-live"><i />{t('Live weather', 'लाइव मौसम')}</span>
            <span className="cx-place">{t('Ground Zero · Muri', 'ग्राउंड ज़ीरो · मुरी')}</span>
          </div>
          <div className="cx-hero">
            <div className="cx-planet" aria-hidden="true">
              <i className="cx-ring b" /><div className="cx-sphere">{W.icon}</div><i className="cx-ring" />
              <div className="cx-orb"><i /></div>
            </div>
            <div className="cx-tw">
              <b className="cx-t">{W.temp}<sup>°C</sup></b>
              <div className="cx-c">{hi ? W.hi : W.en}</div>
              {W.today && <div className="cx-rng">↑ {W.today.hi}°  ↓ {W.today.lo}°  · {t('rain', 'बारिश')} {W.today.rain}%</div>}
            </div>
          </div>
          <div className="cx-inst">
            <div style={{ '--w': `${Math.min(100, W.humidity)}%` }}><small>{t('Humidity', 'नमी')}</small><b>💧 {W.humidity}%</b><u /></div>
            <div style={{ '--w': `${Math.min(100, Math.round((W.wind / 40) * 100))}%`, '--ic': '#38BDF8' }}><small>{t('Wind', 'हवा')}</small><b>🌬️ {W.wind}<span style={{ fontSize: '.7rem' }}> km/h</span></b><u /></div>
            {W.aqi ? (
              <div style={{ '--w': `${Math.min(100, Math.round((W.aqi.v / 300) * 100))}%`, '--ic': W.aqi.c }}><small>AQI</small><b>😷 {W.aqi.v}</b><u /><i>{hi ? W.aqi.hi : W.aqi.en}</i></div>
            ) : (
              <div style={{ '--w': `${W.today ? W.today.rain : 0}%`, '--ic': '#A78BFA' }}><small>{t('Rain today', 'आज बारिश')}</small><b>☔ {W.today ? W.today.rain : 0}%</b><u /></div>
            )}
          </div>
          <div className="cx-v"><small>{t('Mission status', 'मिशन स्टेटस')}</small><b>{hi ? W.verdict.hi : W.verdict.en}</b></div>
          <div className="cx-moons" aria-label={t('Next hours: temperature and chance of rain', 'अगले घंटे: तापमान और बारिश की संभावना')}>
            {W.slots.map((sl) => (
              <div key={sl.label} className="cx-m" style={{ '--p': Math.max(4, sl.pp) }}>
                <div className="cx-mr"><span>{sl.icon}</span></div>
                <b>{sl.temp}°</b><em>{sl.pp}%</em><small>{sl.label}</small>
              </div>
            ))}
          </div>
          <div className="cx-days">
            {W.today && <div><small>{t('Today', 'आज')}</small>{W.today.hi}° / {W.today.lo}° <em>· {t('rain', 'बारिश')} {W.today.rain}%</em></div>}
            {W.tomorrow && <div><small>{t('Tomorrow', 'कल')}</small>{W.tomorrow.hi}° / {W.tomorrow.lo}° <em>· {t('rain', 'बारिश')} {W.tomorrow.rain}%</em></div>}
          </div>
        </div>
      )}

      {live.map((m) => {
        const [a, b] = names(m);
        const ss = sets[m.id] || [];
        const cur = ss.find((s) => !s.completed) || ss[ss.length - 1];
        const wa = ss.filter((s) => s.completed && s.points_a > s.points_b).length;
        const wb = ss.filter((s) => s.completed && s.points_b > s.points_a).length;
        return (
          <Link key={m.id} href={`/matches/${m.id}`} className="lv-card lv-live">
            <span className="lv-tag"><i />{t('LIVE NOW', 'लाइव अभी')}</span>
            <div className="lv-vs">{icon(m)} {a} <em>vs</em> {b}</div>
            {cur ? (
              <div className="lv-sc"><b>{cur.points_a} - {cur.points_b}</b><span>{t('Set', 'सेट')} {cur.set_number} · {t('sets', 'सेट जीते')} {wa}-{wb}</span></div>
            ) : null}
            <div className="lv-sub">{meta(m)}</div>
            {m.cr_overs ? <GzWinMeter id={m.id} compact graph={false} /> : null}
            <span className="lv-go">{t('Watch the live score →', 'लाइव स्कोर देखें →')}</span>
          </Link>
        );
      })}

      {showNext && (() => {
        const [a, b] = names(next);
        return (
          <Link href={`/matches/${next.id}`} className="lv-card lv-next">
            <span className="lv-tag">{t('NEXT MATCH', 'अगला मैच')}</span>
            <div className="lv-vs">{icon(next)} {a} <em>vs</em> {b}</div>
            <div className="lv-sub">{[meta(next), next.scheduled_at ? whenIST(next.scheduled_at, hi) : ''].filter(Boolean).join(' · ')}</div>
            {next.scheduled_at && new Date(next.scheduled_at).getTime() > now ? <Countdown target={next.scheduled_at} /> : <div className="lv-sc"><span>{t('Starting any moment', 'कभी भी शुरू')}</span></div>}
            <span className="lv-go">{t('Match preview →', 'मैच प्रीव्यू →')}</span>
          </Link>
        );
      })()}

      {done && !live.length && (() => {
        const [a, b] = names(done);
        return (
          <Link href={`/matches/${done.id}`} className="lv-card lv-res">
            <span className="lv-tag">{t('RESULT', 'नतीजा')}</span>
            <div className="lv-vs">{icon(done)} {a} <em>vs</em> {b}</div>
            <div className="lv-sc"><b>{winnerName ? `🏆 ${winnerName}` : t('Match finished', 'मैच खत्म')}</b>{winnerName && <span>{t('won', 'जीते')}</span>}</div>
            <div className="lv-sub">{[meta(done), done.ended_at ? ago(done.ended_at, hi) : ''].filter(Boolean).join(' · ')}</div>
            <span className="lv-go">{t('Full scorecard →', 'पूरा स्कोरकार्ड →')}</span>
          </Link>
        );
      })()}

      {(status || diary || story) && (
        <div className="cx-pulse">
          {status && (
            <div className="cx-pw" style={{ '--c': STATES[status.state].color }}>
              <Link href="/ground" className="cx-p"><div className="cx-pi">
                <i className="wm" aria-hidden="true">{{ open: '🏟️', closed: '⛔', wet: '💧', practice: '🏏', event: '🎉' }[status.state] || STATES[status.state].icon}</i>
                <span className="cx-sig" aria-hidden="true"><u /><u /><u /><u /></span>
                <small className="cx-tag"><i />{t('Ground right now', 'ग्राउंड अभी')}</small>
                <b>{STATES[status.state].icon} {hi ? HI_STATE[status.state] : STATES[status.state].text}</b>
                {status.note ? <span className="s">{status.note}</span> : null}
                <em>{t('Ground status →', 'ग्राउंड स्टेटस →')}</em>
              </div></Link>
            </div>
          )}
          {diary && (
            <div className="cx-pw" style={{ '--c': '#F472B6' }}>
              <Link href="/ground" className="cx-p"><div className="cx-pi">
                <i className="wm" aria-hidden="true">📖</i>
                <span className="cx-sig" aria-hidden="true"><u /><u /><u /><u /></span>
                <small className="cx-tag"><i />{t('Ground diary', 'ग्राउंड डायरी')}</small>
                <b>{diary.body.length > 110 ? diary.body.slice(0, 107) + '…' : diary.body}</b>
                <span className="s">{diary.author_name ? `${diary.author_name} · ` : ''}{ago(diary.created_at, hi)}</span>
                <em>{t('Read diary →', 'डायरी पढ़ें →')}</em>
              </div></Link>
            </div>
          )}
          {story && (story.headline_en || story.headline_hi) && (
            <div className="cx-pw" style={{ '--c': '#38BDF8' }}>
              <Link href="/khabar" className="cx-p"><div className="cx-pi">
                <i className="wm" aria-hidden="true">📰</i>
                <span className="cx-sig" aria-hidden="true"><u /><u /><u /><u /></span>
                <small className="cx-tag"><i />{t('Latest Khabar', 'ताज़ा खबर')}</small>
                <b>{(hi ? story.headline_hi || story.headline_en : story.headline_en || story.headline_hi)}</b>
                <span className="s">{t('Kasigoda Khabar', 'कसीगोडा खबर')}</span>
                <em>{t('Read story →', 'खबर पढ़ें →')}</em>
              </div></Link>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
