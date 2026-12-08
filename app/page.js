import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';
import Countdown from '@/components/Countdown';
import HomeStyles from '@/components/HomeStyles';
import Reveal from '@/components/Reveal';
import Tilt from '@/components/Tilt';
import Coverflow from '@/components/Coverflow';

export const dynamic = 'force-dynamic';

const SPORT = {
  cricket: ['🏏', '#B6F23A', '/about/p07_i01.jpg'],
  football: ['⚽', '#FF7A1A', '/about/p13_i02.jpg'],
  volleyball: ['🏐', '#37D6FF', '/about/p17_i01.jpg'],
  badminton: ['🏸', '#FFC84A', '/about/p01_i01.jpg'],
  kabaddi: ['🤼', '#FF5C8A', '/about/p33_i01.jpg'],
};
const FALLBACK_GALLERY = ['p31_i01', 'p30_i01', 'p29_i01', 'p13_i02', 'p17_i02', 'p10_i01'].map((n) => ({ id: n, image_url: `/about/${n}.jpg`, caption: 'Ground Zero Muri' }));
const fmt = (d) => new Date(d).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' });

function ytId(url) {
  const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/i);
  return m ? m[1] : null;
}

function VideoPreview({ v }) {
  const box = { width: '100%', aspectRatio: '16/9', borderRadius: 12, display: 'block' };
  if (!v) return <Link href="/videos" className="hm-btn g" style={{ ...box, display: 'grid', placeItems: 'center', background: 'linear-gradient(135deg,#1b1b1f,#0e3a2a)' }}>Highlights are coming soon</Link>;
  const id = ytId(v.video_url);
  if (id) {
    return (
      <Link href="/videos" style={{ position: 'relative', display: 'block' }}>
        <img src={`https://img.youtube.com/vi/${id}/hqdefault.jpg`} alt={v.title} style={{ ...box, objectFit: 'cover' }} />
        <span style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontSize: '3rem', color: '#fff', textShadow: '0 0 20px #000' }}>▶</span>
      </Link>
    );
  }
  if (/instagram\.com|facebook\.com|fb\.watch/i.test(v.video_url)) {
    return <Link href="/videos" style={{ ...box, display: 'grid', placeItems: 'center', background: 'linear-gradient(135deg,#1b1b1f,#3a1d05)', border: '1px solid var(--orline)', color: '#fff', textDecoration: 'none', fontWeight: 700 }}>▶ {v.title}</Link>;
  }
  return <video controls preload="metadata" src={v.video_url} style={{ ...box, background: '#000' }} />;
}

export default async function Home() {
  const sb = supabaseServer();
  const [ev, news, photos, vids, comps, cats, sports, live, latest, pc, hl, ranked, kplS] = await Promise.all([
    sb.from('events').select('id,title,venue,starts_at,image_url').gte('starts_at', new Date().toISOString()).order('starts_at').limit(1),
    sb.from('news').select('id,title').order('created_at', { ascending: false }).limit(6),
    sb.from('photos').select('id,image_url,caption').order('created_at', { ascending: false }).limit(8),
    sb.from('videos').select('id,title,video_url').order('created_at', { ascending: false }).limit(1),
    sb.from('competitions').select('id,name,category_id').order('created_at', { ascending: false }),
    sb.from('categories').select('id,name').eq('is_active', true).order('sort_order'),
    sb.from('sports').select('id,slug,name,player_sports(count)').eq('is_active', true).order('id'),
    sb.from('matches').select('id,team_a:teams!matches_team_a_id_fkey(name),team_b:teams!matches_team_b_id_fkey(name)').eq('status', 'live').limit(1),
    sb.from('players').select('player_code,full_name,photo_url').eq('status', 'active').order('created_at', { ascending: false }).limit(10),
    sb.from('players').select('*', { count: 'exact', head: true }),
    sb.from('home_highlights').select('id,title,description,image_url').order('sort_order').order('id', { ascending: false }).limit(12),
    sb.rpc('players_by_age', { lim: 30 }),
    sb.from('kpl_seasons').select('season,champion').order('season', { ascending: false }).limit(1),
  ]);
  const event = ev.data && ev.data[0];
  const liveMatch = live.data && live.data[0];
  const gallery = photos.data && photos.data.length ? photos.data : FALLBACK_GALLERY;
  const video = vids.data && vids.data[0];
  const sportList = sports.data || [];
  const compList = comps.data || [];
  const highlights = hl.data || [];
  const players = ranked.data && ranked.data.length ? ranked.data : (latest.data || []).map((p) => ({ ...p, has_dob: false }));
  const kpl = kplS.data && kplS.data[0];

  return (
    <div className="hm">
      <HomeStyles />
      {liveMatch && (
        <Link className="hm-live" href={`/matches/${liveMatch.id}`}><i />LIVE NOW: {liveMatch.team_a ? liveMatch.team_a.name : ''} vs {liveMatch.team_b ? liveMatch.team_b.name : ''} · Watch the score →</Link>
      )}

      <Tilt as="section" mode="vars" className="hm-hero">
        <div className="hm-bg" aria-hidden="true" />
        <div className="hm-aur" aria-hidden="true" />
        <div className="hm-grid3d" aria-hidden="true" />
        <div className="hm-orbit" aria-hidden="true">
          <div className="ch glass c1"><small>Since 2005</small>🏏 Cricket</div>
          <div className="ch glass c2"><small>Every year</small>🏆 KPL</div>
          <div className="ch glass c3"><small>Since 2023</small>🏐 Volleyball</div>
        </div>
        <div className="in">
          <span className="hm-kick">Kasigoda · Muri · Jharkhand</span>
          <h1>Ground Zero<span>Muri</span></h1>
          <p className="tg">One ground. Many sports. Generations of players. A story that began with cricket and keeps growing.</p>
          <div className="hm-cta">
            <Link className="hm-btn p" href="/sports">Explore sports</Link>
            <Link className="hm-btn g" href="/kpl">🏆 KPL</Link>
            <Link className="hm-btn g" href="/about">Our story</Link>
            <Link className="hm-btn g" href="/videos">Watch highlights</Link>
          </div>
        </div>
      </Tilt>

      <div className="hm-mq" aria-hidden="true">
        <div>{[0, 1, 2, 3].map((k) => (<span key={k}>Cricket ✦ Football ✦ Volleyball ✦ Badminton ✦ Kabaddi ✦ KPL ✦ Community ✦ </span>))}</div>
      </div>

      <div className="hm-wrap">
        <div className="hm-st">
          {[['2005-06', 'Cricket roots', '#B6F23A'], [String(pc.count ?? 0), 'Players', '#37D6FF'], [String(compList.length), 'Competitions', '#FFC84A'], [String(sportList.length), 'Sports', '#FF7A1A']].map(([v, l, c]) => (
            <Tilt key={l} max={14} className="hm-stat glass" style={{ '--c': c }}><b>{v}</b><span>{l}</span></Tilt>
          ))}
        </div>

        <Tilt max={3} className="hm-evbar glass">
          <div className="lab">Upcoming<b>Event</b></div>
          <div className="nm"><b>{event ? event.title : 'Next event coming soon'}</b><span className="muted">{event ? [fmt(event.starts_at), event.venue].filter(Boolean).join(' · ') : 'Muri, Jharkhand'}</span></div>
          {event ? <Countdown target={event.starts_at} /> : <div />}
          <Link className="hm-btn p" href="/events" style={{ padding: '.6rem 1.2rem' }}>Know more</Link>
        </Tilt>

        <Reveal>
          <div className="hm-h"><span className="k">01 · Play</span><h2>Our <em>Sports</em></h2><p>Multiple games. One community.</p></div>
          <div className="hm-sp">
            {sportList.map((s) => {
              const m = SPORT[s.slug] || ['🏆', '#37D6FF', '/about/p01_i01.jpg'];
              return (
                <Tilt key={s.slug} max={12}>
                  <Link href={`/sports/${s.slug}`} className="hm-sc" style={{ '--c': m[1], '--img': `url(${m[2]})` }}>
                    <div className="tx"><span className="ic">{m[0]}</span><b>{s.name}</b><small>{(s.player_sports && s.player_sports[0] ? s.player_sports[0].count : 0)} players</small><span className="go">Explore →</span></div>
                  </Link>
                </Tilt>
              );
            })}
          </div>
        </Reveal>

        {highlights.length > 0 && (
          <Reveal>
            <div className="hm-h"><span className="k">02 · Highlights</span><h2>Ground <em>Moments</em></h2><p>Swipe through the best of Ground Zero.</p></div>
            <Coverflow>
              {highlights.map((h) => (
                <Tilt key={h.id} max={8} className="hm-fr glass">
                  <div className="ph"><img src={h.image_url} alt={h.title} loading="lazy" /></div>
                  <div className="cap"><b>{h.title}</b>{h.description && <p>{h.description}</p>}</div>
                </Tilt>
              ))}
            </Coverflow>
          </Reveal>
        )}

        <Reveal>
          <div className="hm-h"><span className="k">03 · Legacy</span><h2>Our <em>Story</em></h2></div>
          <div className="hm-split">
            <div className="hm-fig"><Tilt max={7} className="hm-fr wide glass"><div className="ph"><img src="/about/p10_i01.jpg" alt="Ground Zero Muri players with the Season 5 winners cheque" loading="lazy" /></div></Tilt></div>
            <div className="hm-tx">
              <h2>More than a <em>place to play.</em></h2>
              <p>Ground Zero Muri is the modern identity of the long-running Kasigoda Ground sporting community in Muri, Jharkhand. It began around 2005-06, when local senior players needed a large, flat ground, and it grew into a meeting point for generations: cricket, football, volleyball, badminton and the people who keep coming back.</p>
              <div className="hm-years">
                {[['2005-06 Cricket', '#B6F23A'], ['2018 Football', '#FF7A1A'], ['2022 KPL', '#FFC84A'], ['2023 Volleyball', '#37D6FF']].map(([t, c]) => <span key={t} style={{ '--c': c }}>{t}</span>)}
              </div>
              <div className="hm-cta">
                <Link className="hm-btn p" href="/about">Read our story</Link>
                <Link className="hm-btn g" href="/about?lang=hi">हिंदी में पढ़ें</Link>
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal>
          <div className="hm-h"><span className="k">04 · League</span><h2>The <em>KPL</em></h2><p>Kasigoda Premier League</p></div>
          <Tilt max={3} className="hm-kpl glass">
            <div className="hm-split">
              <div className="hm-fig"><Tilt max={8} className="hm-fr wide glass"><div className="ph"><img src="/about/p09_i02.jpg" alt="KPL winners with the cheque" loading="lazy" /></div></Tilt></div>
              <div className="hm-tx">
                <div className="eb">Player-owned · Player-run</div>
                <h2>Paper slips. <em style={{ color: 'var(--gold)' }}>Live bidding.</em></h2>
                {kpl && kpl.champion && <div className="hm-champ"><span style={{ fontSize: '2rem' }}>🏆</span><div><b>KPL {kpl.season} Champions</b><small>{kpl.champion}</small></div></div>}
                <p>Every year three teams, an auction at the ground and cold-morning matches decide the KPL champions. Scorecards, points tables and leaders of every season are on the KPL page.</p>
                <div className="hm-cta">
                  <Link className="hm-btn p" href="/kpl" style={{ background: 'linear-gradient(180deg,#ffe08a,#FFC84A 50%,#FF7A1A)', color: '#1a0f00', boxShadow: '0 5px 0 #8a5a07,0 12px 30px rgba(255,200,74,.4)' }}>Open KPL stats</Link>
                  <Link className="hm-btn g" href="/about?tab=kpl">KPL story</Link>
                </div>
              </div>
            </div>
          </Tilt>
        </Reveal>

        {players.length > 0 && (
          <Reveal>
            <div className="hm-h"><span className="k">05 · Squad</span><h2>Our <em>Players</em></h2><p>Seniors first. One ID for every sport.</p></div>
            <Coverflow>
              {players.map((p, i) => (
                <Tilt key={p.player_code} max={9} className="hm-pc glass">
                  <Link href={`/players/${p.player_code}`} style={{ color: 'inherit', textDecoration: 'none', display: 'block' }}>
                    <div className="im">
                      {p.has_dob && <i className="rk" style={{ fontStyle: 'normal' }}>{i < 3 ? '👑 ' : '#'}{i + 1}</i>}
                      {p.photo_url ? <img src={p.photo_url} alt={p.full_name} loading="lazy" /> : p.full_name[0]}
                    </div>
                    <div className="bd">{p.has_dob && i < 10 && <em className="og" style={{ fontStyle: 'normal' }}>OG</em>}<b>{p.full_name}</b><span>{p.player_code}</span></div>
                  </Link>
                </Tilt>
              ))}
            </Coverflow>
            <p style={{ textAlign: 'center' }}><Link className="hm-btn g" href="/players">See all players</Link></p>
          </Reveal>
        )}

        {cats.data && cats.data.length > 0 && (
          <Reveal>
            <div className="hm-h"><span className="k">06 · Compete</span><h2>Our <em>Competitions</em></h2></div>
            <div className="grid">
              {cats.data.map((c) => {
                const mine = compList.filter((x) => x.category_id === c.id);
                return (
                  <div className="cat" key={c.id}>
                    <h3><Link href={`/competitions?category=${c.id}`}>{c.name}</Link></h3>
                    {mine.length === 0 ? <p className="muted">No competitions yet.</p> : mine.slice(0, 3).map((x) => <p key={x.id} style={{ margin: '.25rem 0' }}><Link href={`/competitions/${x.id}`}>{x.name}</Link></p>)}
                  </div>
                );
              })}
            </div>
          </Reveal>
        )}

        <Reveal>
          <div className="hm-h"><span className="k">07 · Gallery</span><h2>Moments that <em>inspire</em></h2></div>
          <div className="hm-gl">
            {gallery.map((p) => (<Tilt key={p.id} max={12} className="tile glass"><Link href="/gallery"><img src={p.image_url} alt={p.caption || 'Ground Zero Muri photo'} loading="lazy" /></Link></Tilt>))}
          </div>
          <p style={{ textAlign: 'center', marginTop: '1rem' }}><Link className="hm-btn g" href="/gallery">Open the gallery</Link></p>
        </Reveal>

        <Reveal>
          <div className="hm-h"><span className="k">08 · Watch</span><h2>Relive the <em>action</em></h2></div>
          <div style={{ maxWidth: 720, margin: '0 auto' }}>
            <VideoPreview v={video} />
            {video && <p className="muted" style={{ margin: '.5rem 0 0' }}>{video.title}</p>}
            <p style={{ textAlign: 'center', marginTop: '.8rem' }}><Link className="hm-btn g" href="/videos">All videos</Link></p>
          </div>
        </Reveal>

        {((news.data && news.data.length > 0) || event) && (
          <Reveal>
            <div className="hm-h"><span className="k">09 · Updates</span><h2>Events &amp; <em>News</em></h2></div>
            <div className="box">
              <div className="news">
                {event && event.image_url && <Link href="/events"><img src={event.image_url} alt={event.title} /></Link>}
                <div>
                  {event && <h3>{event.title}</h3>}
                  {event && <p className="muted">{[fmt(event.starts_at), event.venue].filter(Boolean).join(' · ')}</p>}
                  {news.data && news.data.length > 0 && (<><h3>Latest Updates</h3><ul>{news.data.map((n) => <li key={n.id}>{n.title}</li>)}</ul></>)}
                  <Link className="hm-btn g" href="/events">All events</Link>
                </div>
              </div>
            </div>
          </Reveal>
        )}

        <Tilt max={3} className="hm-join glass">
          <h2>Join the <em style={{ color: 'var(--lime)', fontStyle: 'italic' }}>community</em></h2>
          <p>Follow Ground Zero Muri and find us on the map. One ground, every generation.</p>
          <Link className="hm-btn p" href="/about">Meet Ground Zero Muri</Link>
        </Tilt>
      </div>
    </div>
  );
}
