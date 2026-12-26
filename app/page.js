import Link from 'next/link';
import Avatar from '@/components/Avatar';
import { supabaseServer } from '@/lib/supabase/server';
import Countdown from '@/components/Countdown';
import HomeStyles from '@/components/HomeStyles';
import Reveal from '@/components/Reveal';
import Tilt from '@/components/Tilt';
import Coverflow from '@/components/Coverflow';
import KplOne from '@/components/KplOne';
import HomeBoard from '@/components/HomeBoard';
import LivingStrip from '@/components/LivingStrip';
import CosmicStyles from '@/components/CosmicStyles';

export const dynamic = 'force-dynamic';

const LANG_CSS = `
.hm-lang{position:absolute;top:1rem;right:1rem;z-index:20;padding:.5rem 1.2rem;border-radius:999px;font-weight:900;font-size:.95rem;text-decoration:none;color:#FDF2F8;border:2px solid #F0ABFC;background:linear-gradient(90deg,#EC4899,#A855F7 55%,#06B6D4);box-shadow:0 0 18px rgba(168,85,247,.6);animation:hmLangGlow 1.8s ease-in-out infinite}
.hm-lang:hover{transform:scale(1.06)}
@keyframes hmLangGlow{0%,100%{box-shadow:0 0 12px rgba(168,85,247,.5)}50%{box-shadow:0 0 30px rgba(236,72,153,.95)}}
.hm-hi p,.hm-hi h2,.hm-hi h3,.hm-hi small,.hm-hi .hm-btn,.hm-hi .k,.hm-hi .tg,.hm-hi .hm-kick,.hm-hi .hm-stat span,.hm-hi .lab,.hm-hi .nm,.hm-hi .hm-mq span,.hm-hi li,.hm-hi .hm-years span,.hm-hi .eb,.hm-hi .ch,.hm-hi .tx b,.hm-hi .hm-live{font-family:var(--font-deva),var(--font-body),system-ui,sans-serif;letter-spacing:0;text-transform:none}
.hm-hi h2{font-weight:800;line-height:1.25}
.hm-mkt{display:block;position:relative;overflow:hidden;margin:1.4rem 0;padding:1.4rem 1.2rem;border-radius:26px;text-decoration:none;color:#DFFBEA;border:2.5px solid #22FF88;border-bottom-width:7px;background:radial-gradient(circle at 85% 0,rgba(34,255,136,.35),transparent 55%),radial-gradient(circle at 0 100%,rgba(255,77,109,.28),transparent 50%),linear-gradient(160deg,#07170F,#030906);animation:hmMkt 2.4s ease-in-out infinite;transition:transform .2s}
.hm-mkt:hover{transform:translateY(-5px) scale(1.01)}
.hm-mkt .t{display:flex;align-items:center;gap:.8rem;flex-wrap:wrap;justify-content:space-between}
.hm-mkt h3{margin:0;font-style:italic;text-transform:uppercase;font-size:clamp(1.5rem,6vw,2.3rem);line-height:1;color:#86FFC0;text-shadow:2px 2px 0 #047857,4px 4px 0 #064E3B}
.hm-mkt p{margin:.4rem 0 0;color:#8DB8A0;max-width:36rem}
.hm-mkt .go{padding:.7rem 1.4rem;border-radius:14px;font-weight:900;text-transform:uppercase;letter-spacing:.06em;color:#031008;background:#22FF88;border-bottom:5px solid #047857;box-shadow:0 0 24px rgba(34,255,136,.6)}
.hm-mkt .up{color:#22FF88;font-weight:900}.hm-mkt .dn{color:#FF4D6D;font-weight:900}
@keyframes hmMkt{0%,100%{box-shadow:0 0 14px rgba(34,255,136,.3)}50%{box-shadow:0 0 38px rgba(34,255,136,.75)}}
@media (prefers-reduced-motion:reduce){.hm-lang,.hm-mkt{animation:none}}
`;

const SPORT = {
  cricket: ['🏏', '#22D3EE', '/about/p07_i01.jpg'],
  football: ['⚽', '#FB923C', '/about/p13_i02.jpg'],
  volleyball: ['🏐', '#A855F7', '/about/p17_i01.jpg'],
  badminton: ['🏸', '#F472B6', '/about/p01_i01.jpg'],
  kabaddi: ['🤼', '#C084FC', '/about/p33_i01.jpg'],
};
const FALLBACK_GALLERY = ['p31_i01', 'p30_i01', 'p29_i01', 'p13_i02', 'p17_i02', 'p10_i01'].map((n) => ({ id: n, image_url: `/about/${n}.jpg`, caption: 'Ground Zero Muri' }));
const fmt = (d) => new Date(d).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' });

function ytId(url) {
  const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/i);
  return m ? m[1] : null;
}

function VideoPreview({ v, hi }) {
  const box = { width: '100%', aspectRatio: '16/9', borderRadius: 12, display: 'block' };
  if (!v) return <Link href="/videos" className="hm-btn g" style={{ ...box, display: 'grid', placeItems: 'center', background: 'linear-gradient(135deg,#1b1b1f,#06394A)' }}>{hi ? 'हाइलाइट्स जल्द आ रहे हैं' : 'Highlights are coming soon'}</Link>;
  const id = ytId(v.video_url);
  if (id) {
    return (
      <Link href="/videos" style={{ position: 'relative', display: 'block' }}>
        <img src={`https://img.youtube.com/vi/${id}/hqdefault.jpg`} alt={v.title} style={{ ...box, objectFit: 'cover' }} />
        <span style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontSize: '3rem', color: '#E0F2FE', textShadow: '0 0 20px #000' }}>▶</span>
      </Link>
    );
  }
  if (/instagram\.com|facebook\.com|fb\.watch/i.test(v.video_url)) {
    return <Link href="/videos" style={{ ...box, display: 'grid', placeItems: 'center', background: 'linear-gradient(135deg,#1b1b1f,#3B0764)', border: '1px solid var(--orline)', color: '#E0F2FE', textDecoration: 'none', fontWeight: 700 }}>▶ {v.title}</Link>;
  }
  return <video controls preload="metadata" src={v.video_url} style={{ ...box, background: '#000' }} />;
}

export default async function Home({ searchParams }) {
  const hi = searchParams?.lang === 'hi';
  const t = (en, h) => (hi ? h : en);
  const aboutHref = hi ? '/about?lang=hi' : '/about';
  const sb = supabaseServer();
  const [ev, news, photos, vids, comps, cats, sports, live, latest, pc, hl, ranked, kplS] = await Promise.all([
    sb.from('events').select('id,title,venue,starts_at,image_url').gte('starts_at', new Date().toISOString()).order('starts_at').limit(6),
    sb.from('news').select('id,title').order('created_at', { ascending: false }).limit(6),
    sb.from('photos').select('id,image_url,caption').order('created_at', { ascending: false }).limit(8),
    sb.from('videos').select('id,title,video_url').order('created_at', { ascending: false }).limit(1),
    sb.from('competitions').select('id,name,category_id').order('created_at', { ascending: false }),
    sb.from('categories').select('id,name').eq('is_active', true).order('sort_order'),
    sb.from('sports').select('id,slug,name,player_sports(count)').eq('is_active', true).order('id'),
    sb.from('matches').select('id,started_at,competitions(sports(name)),team_a:teams!matches_team_a_id_fkey(name),team_b:teams!matches_team_b_id_fkey(name)').eq('status', 'live').order('started_at', { ascending: false }).limit(6),
    sb.from('players').select('player_code,full_name,photo_url').eq('status', 'active').order('created_at', { ascending: false }).limit(10),
    sb.from('players').select('*', { count: 'exact', head: true }),
    sb.from('home_highlights').select('id,title,description,image_url').order('sort_order').order('id', { ascending: false }).limit(12),
    sb.rpc('players_by_age', { lim: 30 }),
    sb.from('kpl_seasons').select('season,champion').order('season', { ascending: false }).limit(1),
  ]);
  const eventList = ev.data || [];
  const event = eventList[0];
  const dPart = (d, o) => new Date(d).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', ...o });
  const liveMatches = live.data || [];
  const sportIcon = (n) => (/cricket/i.test(n || '') ? '🏏' : /volley/i.test(n || '') ? '🏐' : /foot/i.test(n || '') ? '⚽' : /bad/i.test(n || '') ? '🏸' : /kabad/i.test(n || '') ? '🤼' : '🏆');
  const gallery = photos.data && photos.data.length ? photos.data : FALLBACK_GALLERY;
  const video = vids.data && vids.data[0];
  const sportList = sports.data || [];
  const compList = comps.data || [];
  const highlights = hl.data || [];
  const players = ranked.data && ranked.data.length ? ranked.data : (latest.data || []).map((p) => ({ ...p, has_dob: false }));
  const kpl = kplS.data && kplS.data[0];
  const [{ count: k1Matches }, { data: potP }] = await Promise.all([
    sb.from('kpl_matches').select('*', { count: 'exact', head: true }).eq('season', 1),
    sb.from('players').select('player_code,full_name').eq('player_code', 'GZM-000001').maybeSingle(),
  ]);

  return (
    <div className={`hm${hi ? ' hm-hi' : ''}`}>
      <HomeStyles />
      <CosmicStyles />
      <style dangerouslySetInnerHTML={{ __html: LANG_CSS }} />
      {liveMatches.map((lm) => (
        <Link key={lm.id} className="hm-live" href={`/matches/${lm.id}`}><i />{sportIcon(lm.competitions?.sports?.name)} {t('LIVE NOW', 'लाइव')}: {lm.team_a ? lm.team_a.name : ''} vs {lm.team_b ? lm.team_b.name : ''} · {t('Watch the score →', 'स्कोर देखें →')}</Link>
      ))}

      <Tilt as="section" mode="vars" className="hm-hero">
        <Link className="hm-lang" href={hi ? '/' : '/?lang=hi'}>{hi ? 'English' : 'हिंदी'}</Link>
        <div className="hm-bg" aria-hidden="true" />
        <div className="hm-aur" aria-hidden="true" />
        <div className="hm-grid3d" aria-hidden="true" />
        <div className="hm-orbit" aria-hidden="true">
          <div className="ch glass c1"><small>{t('Since 2005', '2005 से')}</small>{t('🏏 Cricket', '🏏 क्रिकेट')}</div>
          <div className="ch glass c2"><small>{t('Every year', 'हर साल')}</small>🏆 KPL</div>
          <div className="ch glass c3"><small>{t('Since 2023', '2023 से')}</small>{t('🏐 Volleyball', '🏐 वॉलीबॉल')}</div>
        </div>
        <div className="in">
          <span className="hm-kick">{t('Kasigoda · Muri · Jharkhand', 'कसीगोडा · मुरी · झारखंड')}</span>
          <h1>Ground Zero<span>Muri</span></h1>
          <p className="tg">{t('One ground. Many sports. Generations of players. A story that began with cricket and keeps growing.', 'एक मैदान। कई खेल। पीढ़ियों के खिलाड़ी। एक कहानी जो क्रिकेट से शुरू हुई और बढ़ती जा रही है।')}</p>
          <div className="hm-cta">
            <Link className="hm-btn p" href="/sports">{t('Explore sports', 'खेल देखें')}</Link>
            <Link className="hm-btn g" href="/kpl">🏆 KPL</Link>
            <Link className="hm-btn g" href="/market">📈 {t('Stock Market', 'स्टॉक मार्केट')}</Link>
            <Link className="hm-btn g" href={aboutHref}>{t('Our story', 'हमारी कहानी')}</Link>
            <Link className="hm-btn g" href="/videos">{t('Watch highlights', 'हाइलाइट्स देखें')}</Link>
          </div>
        </div>
      </Tilt>

      <div className="hm-mq" aria-hidden="true">
        <div>{[0, 1, 2, 3].map((k) => (<span key={k}>{t('Cricket ✦ Football ✦ Volleyball ✦ Badminton ✦ Kabaddi ✦ KPL ✦ Community ✦ ', 'क्रिकेट ✦ फुटबॉल ✦ वॉलीबॉल ✦ बैडमिंटन ✦ कबड्डी ✦ KPL ✦ समुदाय ✦ ')}</span>))}</div>
      </div>

      <div className="hm-wrap">
        <LivingStrip hi={hi} />

        <div className="hm-st">
          {[['2005-06', t('Cricket roots', 'क्रिकेट की जड़ें'), '#22D3EE'], [String(pc.count ?? 0), t('Players', 'खिलाड़ी'), '#A855F7'], [String(compList.length), t('Competitions', 'प्रतियोगिताएँ'), '#F472B6'], [String(sportList.length), t('Sports', 'खेल'), '#FB923C']].map(([v, l, c]) => (
            <Tilt key={l} max={14} className="hm-stat glass" style={{ '--c': c }}><b>{v}</b><span>{l}</span></Tilt>
          ))}
        </div>

        <section className="hm-evs">
          <div className="hm-evs-h">
            <b>{t('Upcoming', 'आने वाले')} <em>{t('Events', 'इवेंट')}</em></b>
            <Link href="/events">{t('All events →', 'सभी इवेंट →')}</Link>
          </div>
          {eventList.length === 0 && (
            <div className="hm-evc">
              <div className="dt"><b>—</b><span>{t('SOON', 'जल्द')}</span></div>
              <div className="nm"><b>{t('Next event coming soon', 'अगला इवेंट जल्द आ रहा है')}</b><span className="muted">{t('Muri, Jharkhand', 'मुरी, झारखंड')}</span></div>
              <div />
              <Link className="hm-btn p" href="/events">{t('Know more', 'और जानें')}</Link>
            </div>
          )}
          {eventList.map((e, i) => (
            <Tilt key={e.id} max={3} className="hm-evc">
              {i === 0 && <i className="nx">{t('NEXT UP', 'अगला')}</i>}
              <div className="dt"><b>{dPart(e.starts_at, { day: 'numeric' })}</b><span>{dPart(e.starts_at, { month: 'short' }).toUpperCase()}</span></div>
              <div className="nm"><b>{e.title}</b><span className="muted">{[dPart(e.starts_at, { dateStyle: 'medium', timeStyle: 'short' }), e.venue].filter(Boolean).join(' · ')}</span></div>
              <Countdown target={e.starts_at} />
              <Link className="hm-btn p" href="/events">{t('Know more', 'और जानें')}</Link>
            </Tilt>
          ))}
        </section>

        <Reveal><HomeBoard t={t} hi={hi} sports={sportList.length} /></Reveal>

        <Reveal>
          <div className="hm-h"><span className="k">{t('01 · Play', '01 · खेलो')}</span><h2>{hi ? <>हमारे <em>खेल</em></> : <>Our <em>Sports</em></>}</h2><p>{t('Multiple games. One community.', 'कई खेल। एक समुदाय।')}</p></div>
          <div className="hm-sp">
            {sportList.map((s) => {
              const m = SPORT[s.slug] || ['🏆', '#A855F7', '/about/p01_i01.jpg'];
              return (
                <Tilt key={s.slug} max={12}>
                  <Link href={`/sports/${s.slug}`} className="hm-sc" style={{ '--c': m[1], '--img': `url(${m[2]})` }}>
                    <div className="tx"><span className="ic">{m[0]}</span><b>{s.name}</b><small>{(s.player_sports && s.player_sports[0] ? s.player_sports[0].count : 0)} {t('players', 'खिलाड़ी')}</small><span className="go">{t('Explore →', 'देखें →')}</span></div>
                  </Link>
                </Tilt>
              );
            })}
          </div>
        </Reveal>

        {highlights.length > 0 && (
          <Reveal>
            <div className="hm-h"><span className="k">{t('02 · Highlights', '02 · हाइलाइट्स')}</span><h2>{hi ? <>मैदान के <em>पल</em></> : <>Ground <em>Moments</em></>}</h2><p>{t('Swipe through the best of Ground Zero.', 'ग्राउंड ज़ीरो के सबसे यादगार पल देखें।')}</p></div>
            <Coverflow>
              {highlights.map((h) => (
                <Tilt key={h.id} max={8} className="hm-fr glass">
                  <div className="ph"><Avatar thumb="md" src={h.image_url} alt={h.title} /></div>
                  <div className="cap"><b>{h.title}</b>{h.description && <p>{h.description}</p>}</div>
                </Tilt>
              ))}
            </Coverflow>
          </Reveal>
        )}

        <Reveal>
          <div className="hm-h"><span className="k">{t('03 · Legacy', '03 · विरासत')}</span><h2>{hi ? <>हमारी <em>कहानी</em></> : <>Our <em>Story</em></>}</h2></div>
          <div className="hm-split">
            <div className="hm-fig"><Tilt max={7} className="hm-fr wide glass"><div className="ph"><img src="/about/p10_i01.jpg" alt="Ground Zero Muri players with the Season 5 winners cheque" loading="lazy" /></div></Tilt></div>
            <div className="hm-tx">
              <h2>{hi ? <>खेलने की जगह से <em>कहीं बढ़कर।</em></> : <>More than a <em>place to play.</em></>}</h2>
              <p>{t('Ground Zero Muri is the modern identity of the long-running Kasigoda Ground sporting community in Muri, Jharkhand. It began around 2005-06, when local senior players needed a large, flat ground, and it grew into a meeting point for generations: cricket, football, volleyball, badminton and the people who keep coming back.', 'ग्राउंड ज़ीरो मुरी, झारखंड के मुरी में सालों से चल रहे कसीगोडा ग्राउंड खेल समुदाय की आधुनिक पहचान है। इसकी शुरुआत लगभग 2005-06 में हुई, जब स्थानीय वरिष्ठ खिलाड़ियों को एक बड़े, समतल मैदान की ज़रूरत थी। फिर यह पीढ़ियों के मिलने की जगह बन गया: क्रिकेट, फुटबॉल, वॉलीबॉल, बैडमिंटन और वे लोग जो बार-बार लौटकर आते हैं।')}</p>
              <div className="hm-years">
                {[[t('2005-06 Cricket', '2005-06 क्रिकेट'), '#22D3EE'], [t('2018 Football', '2018 फुटबॉल'), '#FB923C'], ['2022 KPL', '#F472B6'], [t('2023 Volleyball', '2023 वॉलीबॉल'), '#A855F7']].map(([t, c]) => <span key={t} style={{ '--c': c }}>{t}</span>)}
              </div>
              <div className="hm-cta">
                <Link className="hm-btn p" href={aboutHref}>{t('Read our story', 'हमारी कहानी पढ़ें')}</Link>
                <Link className="hm-btn g" href={hi ? '/about' : '/about?lang=hi'}>{hi ? 'Read in English' : 'हिंदी में पढ़ें'}</Link>
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal>
          <div className="hm-h"><span className="k">{t('04 · League', '04 · लीग')}</span><h2>{hi ? <>हमारी <em>KPL</em></> : <>The <em>KPL</em></>}</h2><p>{t('Kasigoda Premier League', 'कसीगोडा प्रीमियर लीग')}</p></div>
          <Tilt max={3} className="hm-kpl glass">
            <div className="hm-split">
              <div className="hm-fig"><Tilt max={8} className="hm-fr wide glass"><div className="ph"><img src="/about/p09_i02.jpg" alt="KPL winners with the cheque" loading="lazy" /></div></Tilt></div>
              <div className="hm-tx">
                <div className="eb">{t('Player-owned · Player-run', 'खिलाड़ियों का · खिलाड़ियों द्वारा')}</div>
                <h2>{hi ? 'काग़ज़ की पर्चियाँ। ' : 'Paper slips. '}<em style={{ color: 'var(--gold)' }}>{hi ? 'लाइव बोली।' : 'Live bidding.'}</em></h2>
                {kpl && kpl.champion && <div className="hm-champ"><span style={{ fontSize: '2rem' }}>🏆</span><div><b>KPL {kpl.season} {t('Champions', 'चैंपियन')}</b><small>{kpl.champion}</small></div></div>}
                <p>{t('Every year three teams, an auction at the ground and cold-morning matches decide the KPL champions. Scorecards, points tables and leaders of every season are on the KPL page.', 'हर साल तीन टीमें, मैदान पर नीलामी और सर्दी की सुबह के मैच KPL के चैंपियन तय करते हैं। हर सीज़न के स्कोरकार्ड, पॉइंट्स टेबल और लीडर KPL पेज पर हैं।')}</p>
                <div className="hm-cta">
                  <Link className="hm-btn p" href="/kpl" style={{ background: 'linear-gradient(180deg,#F9A8D4,#F472B6 50%,#FB923C)', color: '#04121C', boxShadow: '0 5px 0 #9D174D,0 12px 30px rgba(255,200,74,.4)' }}>{t('Open KPL stats', 'KPL आँकड़े खोलें')}</Link>
                  <Link className="hm-btn g" href={hi ? '/about?tab=kpl&lang=hi' : '/about?tab=kpl'}>{t('KPL story', 'KPL की कहानी')}</Link>
                </div>
              </div>
            </div>
          </Tilt>
        </Reveal>

        <Reveal><KplOne t={t} hi={hi} matches={k1Matches || 0} pot={potP || null} /></Reveal>

        {players.length > 0 && (
          <Reveal>
            <div className="hm-h"><span className="k">{t('05 · Squad', '05 · टीम')}</span><h2>{hi ? <>हमारे <em>खिलाड़ी</em></> : <>Our <em>Players</em></>}</h2><p>{t('Seniors first. One ID for every sport.', 'सीनियर पहले। हर खेल के लिए एक ID।')}</p></div>
            <Coverflow>
              {players.map((p, i) => (
                <Tilt key={p.player_code} max={9} className="hm-pc glass">
                  <Link href={`/players/${p.player_code}`} style={{ color: 'inherit', textDecoration: 'none', display: 'block' }}>
                    <div className="im">
                      {p.has_dob && <i className="rk" style={{ fontStyle: 'normal' }}>{i < 3 ? '👑 ' : '#'}{i + 1}</i>}
                      {p.photo_url ? <Avatar thumb="md" src={p.photo_url} alt={p.full_name} /> : p.full_name[0]}
                    </div>
                    <div className="bd">{p.has_dob && i < 10 && <em className="og" style={{ fontStyle: 'normal' }}>OG</em>}<b>{p.full_name}</b><span>{p.player_code}</span></div>
                  </Link>
                </Tilt>
              ))}
            </Coverflow>
            <p style={{ textAlign: 'center' }}><Link className="hm-btn g" href="/players">{t('See all players', 'सभी खिलाड़ी देखें')}</Link></p>
          </Reveal>
        )}

        <Reveal>
          <Link href="/market" className="hm-mkt">
            <div className="t">
              <div>
                <h3>📈 {t('Player Stock Market', 'प्लेयर स्टॉक मार्केट')}</h3>
                <p>{t('Whose value is rising, who is overpriced? Check every player’s rating and form before you pick your fantasy team.', 'किसकी वैल्यू बढ़ रही है, कौन महँगा है? फैंटेसी टीम चुनने से पहले हर खिलाड़ी की रेटिंग और फॉर्म देखें।')} <span className="up">▲ {t('Gainers', 'चढ़ने वाले')}</span> · <span className="dn">▼ {t('Losers', 'गिरने वाले')}</span></p>
              </div>
              <span className="go">{t('Open market →', 'मार्केट खोलें →')}</span>
            </div>
          </Link>
        </Reveal>

        {cats.data && cats.data.length > 0 && (
          <Reveal>
            <div className="hm-h"><span className="k">{t('06 · Compete', '06 · मुकाबला')}</span><h2>{hi ? <>हमारी <em>प्रतियोगिताएँ</em></> : <>Our <em>Competitions</em></>}</h2></div>
            <div className="grid">
              {cats.data.map((c) => {
                const mine = compList.filter((x) => x.category_id === c.id);
                return (
                  <div className="cat" key={c.id}>
                    <h3><Link href={`/competitions?category=${c.id}`}>{c.name}</Link></h3>
                    {mine.length === 0 ? <p className="muted">{t('No competitions yet.', 'अभी कोई प्रतियोगिता नहीं।')}</p> : mine.slice(0, 3).map((x) => <p key={x.id} style={{ margin: '.25rem 0' }}><Link href={`/competitions/${x.id}`}>{x.name}</Link></p>)}
                  </div>
                );
              })}
            </div>
          </Reveal>
        )}

        <Reveal>
          <div className="hm-h"><span className="k">{t('07 · Gallery', '07 · गैलरी')}</span><h2>{hi ? <>प्रेरित करने वाले <em>पल</em></> : <>Moments that <em>inspire</em></>}</h2></div>
          <div className="hm-gl">
            {gallery.map((p) => (<Tilt key={p.id} max={12} className="tile glass"><Link href="/gallery"><Avatar thumb="md" src={p.image_url} alt={p.caption || 'Ground Zero Muri photo'} /></Link></Tilt>))}
          </div>
          <p style={{ textAlign: 'center', marginTop: '1rem' }}><Link className="hm-btn g" href="/gallery">{t('Open the gallery', 'गैलरी खोलें')}</Link></p>
        </Reveal>

        <Reveal>
          <div className="hm-h"><span className="k">{t('08 · Watch', '08 · देखो')}</span><h2>{hi ? <>एक्शन को फिर से <em>जियो</em></> : <>Relive the <em>action</em></>}</h2></div>
          <div style={{ maxWidth: 720, margin: '0 auto' }}>
            <VideoPreview v={video} hi={hi} />
            {video && <p className="muted" style={{ margin: '.5rem 0 0' }}>{video.title}</p>}
            <p style={{ textAlign: 'center', marginTop: '.8rem' }}><Link className="hm-btn g" href="/videos">{t('All videos', 'सभी वीडियो')}</Link></p>
          </div>
        </Reveal>

        {((news.data && news.data.length > 0) || event) && (
          <Reveal>
            <div className="hm-h"><span className="k">{t('09 · Updates', '09 · अपडेट')}</span><h2>{hi ? <>इवेंट और <em>ख़बरें</em></> : <>Events &amp; <em>News</em></>}</h2></div>
            <div className="box">
              <div className="news">
                {event && event.image_url && <Link href="/events"><Avatar thumb="md" src={event.image_url} alt={event.title} /></Link>}
                <div>
                  {event && <h3>{event.title}</h3>}
                  {event && <p className="muted">{[fmt(event.starts_at), event.venue].filter(Boolean).join(' · ')}</p>}
                  {news.data && news.data.length > 0 && (<><h3>{t('Latest Updates', 'ताज़ा अपडेट')}</h3><ul>{news.data.map((n) => <li key={n.id}>{n.title}</li>)}</ul></>)}
                  <Link className="hm-btn g" href="/events">{t('All events', 'सभी इवेंट')}</Link>
                </div>
              </div>
            </div>
          </Reveal>
        )}

        <Tilt max={3} className="hm-join glass">
          <h2>{hi ? <>हमारे <em style={{ color: 'var(--lime)', fontStyle: 'italic' }}>समुदाय</em> से जुड़ें</> : <>Join the <em style={{ color: 'var(--lime)', fontStyle: 'italic' }}>community</em></>}</h2>
          <p>{t('Follow Ground Zero Muri and find us on the map. One ground, every generation.', 'ग्राउंड ज़ीरो मुरी को फ़ॉलो करें और हमें नक्शे पर ढूँढें। एक मैदान, हर पीढ़ी।')}</p>
          <Link className="hm-btn p" href={aboutHref}>{t('Meet Ground Zero Muri', 'ग्राउंड ज़ीरो मुरी से मिलें')}</Link>
        </Tilt>
      </div>
    </div>
  );
}

