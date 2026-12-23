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
.lv-pulse{display:grid;gap:.9rem;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));padding:.3rem .5rem}
.lv-p{--c:#A855F7;position:relative;display:block;overflow:hidden;text-decoration:none;color:#fff;min-height:150px;padding:1.1rem 1.2rem 1rem 1.4rem;border-radius:20px;border:2.5px solid var(--c);border-bottom-width:7px;background:radial-gradient(circle at 100% 0,color-mix(in srgb,var(--c) 40%,transparent),transparent 58%),linear-gradient(150deg,color-mix(in srgb,var(--c) 16%,#0a1530),#060c1d 78%);transform:skewX(-5deg);box-shadow:0 0 22px color-mix(in srgb,var(--c) 32%,transparent);transition:transform .25s,box-shadow .25s;animation:lvpulse 3.4s ease-in-out infinite}
.lv-p:nth-child(2){animation-delay:-1.1s}.lv-p:nth-child(3){animation-delay:-2.2s}
.lv-p:hover{transform:skewX(-5deg) translateY(-7px) scale(1.02);box-shadow:0 0 46px color-mix(in srgb,var(--c) 70%,transparent),0 20px 30px -18px #000}
.lv-p>*{position:relative;z-index:1;transform:skewX(5deg)}
.lv-p .wm{position:absolute;z-index:0;right:-.2rem;bottom:-1.3rem;font-size:7rem;line-height:1;opacity:.18;transform:skewX(5deg) rotate(-10deg);filter:saturate(1.4)}
.lv-p small{display:inline-flex;align-items:center;gap:.5rem;font-size:.74rem;font-weight:900;letter-spacing:.16em;text-transform:uppercase;color:#04121C;background:var(--c);padding:.25rem .8rem;border-radius:99px;margin-bottom:.6rem}
.lv-p small i{width:.5rem;height:.5rem;border-radius:50%;background:#fff;animation:lvdot 1.3s infinite}
.lv-p b{display:block;font-size:clamp(1.2rem,5vw,1.55rem);line-height:1.25;font-weight:900;text-shadow:0 2px 0 rgba(0,0,0,.45)}
.lv-p span{display:block;color:#C3D2E8;font-size:.9rem;margin-top:.45rem;font-weight:700}
.lv-p em{display:inline-block;margin-top:.7rem;font-style:normal;font-weight:900;font-size:.8rem;letter-spacing:.1em;text-transform:uppercase;color:var(--c)}
@keyframes lvpulse{0%,100%{box-shadow:0 0 16px color-mix(in srgb,var(--c) 28%,transparent)}50%{box-shadow:0 0 40px color-mix(in srgb,var(--c) 68%,transparent)}}
.lv .cd{margin-top:.6rem}
.lv-alert{display:flex;gap:.7rem;align-items:center;text-decoration:none;color:#fff;border-radius:14px;padding:.75rem .95rem;font-weight:800;font-size:.92rem;line-height:1.35;border:2px solid var(--c);background:linear-gradient(135deg,color-mix(in srgb,var(--c) 38%,#06101f),#06101f 85%)}
.lv-alert .lv-ai{font-size:1.6rem;line-height:1}
.lv-alert.red{--c:#F43F5E;animation:lvglow 1.8s ease-in-out infinite}
.lv-alert.amber{--c:#F59E0B}
.lv-alert.blue{--c:#38BDF8}
.lv-wx{--c:#22D3EE;position:relative;overflow:hidden;border-radius:26px;padding:1.3rem 1.2rem 1.2rem;color:#E0F2FE;border:3px solid var(--c);border-bottom-width:8px;background:radial-gradient(circle at 88% 0,color-mix(in srgb,var(--c) 42%,transparent),transparent 58%),radial-gradient(circle at 0 100%,color-mix(in srgb,var(--c) 22%,transparent),transparent 55%),linear-gradient(150deg,#0b2447,#050d1f 72%);box-shadow:0 0 36px color-mix(in srgb,var(--c) 38%,transparent),0 18px 40px -18px #000;transform:perspective(1100px) rotateX(2deg);animation:lvwxglow 3.2s ease-in-out infinite}
.lv-wx>*{position:relative;z-index:1}
.lv-wx.good{--c:#4ADE80}.lv-wx.maybe{--c:#F59E0B}.lv-wx.wet{--c:#38BDF8}.lv-wx.avoid{--c:#F43F5E}
.lv-wx-o{position:absolute!important;border-radius:50%;pointer-events:none;z-index:0!important;filter:blur(2px)}
.lv-wx-o.a{width:190px;height:190px;right:-50px;top:-60px;background:radial-gradient(circle,color-mix(in srgb,var(--c) 70%,#fff),transparent 68%);opacity:.55;animation:lvdrift 7s ease-in-out infinite}
.lv-wx-o.b{width:130px;height:130px;left:-30px;bottom:-40px;background:radial-gradient(circle,color-mix(in srgb,var(--c) 55%,transparent),transparent 70%);opacity:.5;animation:lvdrift 9s ease-in-out infinite reverse}
.lv-wx-live{display:inline-flex;align-items:center;gap:.5rem;font-size:.72rem;font-weight:900;letter-spacing:.16em;text-transform:uppercase;padding:.25rem .8rem;border-radius:99px;color:#04121C;background:var(--c);transform:skewX(-8deg)}
.lv-wx-live i{width:.5rem;height:.5rem;border-radius:50%;background:#fff;animation:lvblink 1s infinite}
.lv-wx-main{display:flex;align-items:center;gap:1rem;flex-wrap:wrap;margin:.9rem 0 .2rem}
.lv-wx-ic{font-size:clamp(4rem,19vw,6rem);line-height:1;filter:drop-shadow(0 0 22px var(--c));animation:lvfloat 3.4s ease-in-out infinite}
.lv-wx-tw{flex:1;min-width:140px}
.lv-wx-t{display:block;font-family:var(--font-head),Impact,sans-serif;font-weight:400;font-size:clamp(4.4rem,22vw,7rem);line-height:.92;color:#fff;text-shadow:0 0 28px var(--c),3px 3px 0 color-mix(in srgb,var(--c) 55%,#000),6px 6px 0 rgba(0,0,0,.45)}
.lv-wx-t sup{font-size:.4em;vertical-align:top;margin-left:.1em}
.lv-wx-c{font-weight:900;font-size:clamp(1.15rem,5vw,1.6rem);text-transform:uppercase;letter-spacing:.04em;margin-top:.2rem;color:var(--c);text-shadow:0 0 14px color-mix(in srgb,var(--c) 60%,transparent)}
.lv-wx-stats{display:grid;gap:.5rem;grid-template-columns:1fr 1fr;width:100%}
.lv-wx-stats div{padding:.55rem .75rem;border-radius:14px;background:rgba(224,242,254,.07);border:1.5px solid color-mix(in srgb,var(--c) 45%,transparent);transform:skewX(-4deg)}
.lv-wx-stats small{display:block;font-size:.62rem;font-weight:900;letter-spacing:.14em;text-transform:uppercase;color:#A9BAD2}
.lv-wx-stats b{font-size:1.25rem}
.lv-wx-stats .aq{grid-column:1/-1;border-color:var(--ac)}
.lv-wx-stats .aq b{color:var(--ac)}
.lv-wx-stats .aq i{font-style:normal;font-size:.8rem;font-weight:800;color:#C7D4E6;margin-left:.4rem}
.lv-wx-v{display:inline-block;margin:.9rem 0 .4rem;padding:.5rem 1.2rem;border-radius:99px;font-size:1rem;font-weight:900;color:#04121C;background:var(--c);box-shadow:0 0 24px color-mix(in srgb,var(--c) 70%,transparent);transform:skewX(-6deg)}
.lv-wx-bars{display:grid;grid-template-columns:repeat(6,1fr);gap:.4rem;margin:.5rem 0 .8rem;text-align:center}
.lv-wx-bars div{font-size:.74rem;color:#BFD3EA;font-weight:800;padding:.35rem 0 .3rem;border-radius:12px;background:rgba(224,242,254,.05);border:1px solid rgba(224,242,254,.12)}
.lv-wx-bars i{display:block;height:64px;position:relative;margin:.25rem auto;width:56%;border-radius:8px;background:rgba(224,242,254,.1);overflow:hidden}
.lv-wx-bars i:after{content:"";position:absolute;left:0;right:0;bottom:0;height:var(--h,4%);background:linear-gradient(#67E8F9,#2563EB);border-radius:8px;box-shadow:0 0 12px #38BDF8;animation:lvgrow 1.2s ease-out}
.lv-wx-bars span{display:block;font-size:1.3rem}
.lv-wx-bars b{display:block;color:#fff;font-size:.82rem}
.lv-wx-days{display:grid;gap:.5rem;grid-template-columns:repeat(auto-fit,minmax(220px,1fr))}
.lv-wx-days div{padding:.65rem .9rem;border-radius:16px;background:rgba(224,242,254,.07);border:1.5px solid color-mix(in srgb,var(--c) 40%,transparent);font-weight:800;font-size:.95rem}
.lv-wx-days small{display:block;font-size:.64rem;font-weight:900;letter-spacing:.16em;text-transform:uppercase;color:var(--c);margin-bottom:.1rem}
.lv-wx-days em{font-style:normal;color:#A9BAD2;font-weight:700;font-size:.85rem}
@keyframes lvwxglow{0%,100%{box-shadow:0 0 26px color-mix(in srgb,var(--c) 30%,transparent),0 18px 40px -18px #000}50%{box-shadow:0 0 56px color-mix(in srgb,var(--c) 65%,transparent),0 18px 40px -18px #000}}
@keyframes lvfloat{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-9px) rotate(3deg)}}
@keyframes lvdrift{0%,100%{transform:translate(0,0)}50%{transform:translate(-18px,14px)}}
@keyframes lvgrow{from{height:0}}
@keyframes lvdot{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.7);opacity:.35}}
@media(min-width:760px){.lv-wx-stats{width:auto;min-width:240px}}
@media(prefers-reduced-motion:reduce){.lv-card::after,.lv-tag i,.lv-live,.lv-wx,.lv-wx *,.lv-p,.lv-p *{animation:none!important}}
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
        <div className={`lv-wx ${W.verdict.state}`}>
          <i className="lv-wx-o a" aria-hidden="true" /><i className="lv-wx-o b" aria-hidden="true" />
          <span className="lv-wx-live"><i />{t('Live weather', 'लाइव मौसम')} · {t('Ground Zero, Muri', 'ग्राउंड ज़ीरो, मुरी')}</span>
          <div className="lv-wx-main">
            <span className="lv-wx-ic" aria-hidden="true">{W.icon}</span>
            <div className="lv-wx-tw">
              <b className="lv-wx-t">{W.temp}<sup>°C</sup></b>
              <div className="lv-wx-c">{hi ? W.hi : W.en}</div>
            </div>
            <div className="lv-wx-stats">
              <div><small>{t('Humidity', 'नमी')}</small><b>💧 {W.humidity}%</b></div>
              <div><small>{t('Wind', 'हवा')}</small><b>🌬️ {W.wind} km/h</b></div>
              {W.aqi && <div className="aq" style={{ '--ac': W.aqi.c }}><small>{t('Air quality (AQI)', 'हवा की गुणवत्ता (AQI)')}</small><b>😷 {W.aqi.v}<i>{hi ? W.aqi.hi : W.aqi.en} · PM2.5 {W.aqi.pm25}</i></b></div>}
            </div>
          </div>
          <span className="lv-wx-v">{hi ? W.verdict.hi : W.verdict.en}</span>
          <div className="lv-wx-bars" aria-label={t('Chance of rain, next hours', 'अगले घंटों में बारिश की संभावना')}>
            {W.slots.map((sl) => (
              <div key={sl.label}><span>{sl.icon}</span><i style={{ '--h': `${Math.max(4, sl.pp)}%` }} />{sl.label}<b>{sl.pp}%</b></div>
            ))}
          </div>
          <div className="lv-wx-days">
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
        <div className="lv-pulse">
          {status && (
            <Link href="/ground" className="lv-p" style={{ '--c': STATES[status.state].color }}>
              <i className="wm" aria-hidden="true">{STATES[status.state].icon}</i>
              <small><i />{t('Ground right now', 'ग्राउंड अभी')}</small>
              <b>{STATES[status.state].icon} {hi ? HI_STATE[status.state] : STATES[status.state].text}</b>
              {status.note ? <span>{status.note}</span> : null}
              <em>{t('Ground status →', 'ग्राउंड स्टेटस →')}</em>
            </Link>
          )}
          {diary && (
            <Link href="/ground" className="lv-p" style={{ '--c': '#F472B6' }}>
              <i className="wm" aria-hidden="true">📖</i>
              <small><i />{t('Ground diary', 'ग्राउंड डायरी')}</small>
              <b>{diary.body.length > 110 ? diary.body.slice(0, 107) + '…' : diary.body}</b>
              <span>{diary.author_name ? `${diary.author_name} · ` : ''}{ago(diary.created_at, hi)}</span>
              <em>{t('Read diary →', 'डायरी पढ़ें →')}</em>
            </Link>
          )}
          {story && (story.headline_en || story.headline_hi) && (
            <Link href="/khabar" className="lv-p" style={{ '--c': '#FB923C' }}>
              <i className="wm" aria-hidden="true">📰</i>
              <small><i />{t('Latest Khabar', 'ताज़ा खबर')}</small>
              <b>{(hi ? story.headline_hi || story.headline_en : story.headline_en || story.headline_hi)}</b>
              <span>{t('Kasigoda Khabar', 'कसीगोडा खबर')}</span>
              <em>{t('Read story →', 'खबर पढ़ें →')}</em>
            </Link>
          )}
        </div>
      )}
    </section>
  );
}
