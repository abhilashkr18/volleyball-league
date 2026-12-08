import Link from 'next/link';
import { cookies } from 'next/headers';
import { supabaseServer } from '@/lib/supabase/server';
import { getFeed } from '@/lib/galleryData';
import GalleryFeed from '@/components/GalleryFeed';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Gallery | Ground Zero Muri' };

const TAB = { cricket: '#22C55E', volleyball: '#FF6A00', football: '#3B82F6', badminton: '#FACC15', kabaddi: '#EF4444' };
const ICON = { cricket: '🏏', volleyball: '🏐', football: '⚽', badminton: '🏸', kabaddi: '🤼' };

const CSS = `
.gx{--p:#DD2A7B;--o:#F58529;--v:#8134AF}
.gx-hero{position:relative;overflow:hidden;text-align:center;padding:2.4rem 1rem 2rem;border-radius:28px;margin-bottom:1.2rem;border:2px solid rgba(221,42,123,.55);border-bottom:6px solid #831843;background:radial-gradient(circle at 10% 0,rgba(245,133,41,.4),transparent 50%),radial-gradient(circle at 95% 100%,rgba(129,52,175,.45),transparent 50%),radial-gradient(circle at 60% 0,rgba(221,42,123,.3),transparent 50%),#0c0709;box-shadow:0 24px 50px -16px rgba(0,0,0,.8),0 0 40px rgba(221,42,123,.22)}
.gx-script{font-family:var(--font-script),cursive;color:#F5B820;font-size:1.6rem;transform:rotate(-3deg);display:inline-block}
.gx-hero h1{font-size:clamp(2.6rem,11vw,4.8rem);line-height:.95;margin:.2rem 0;font-style:italic;color:#fff;text-shadow:1px 1px 0 #fde4ef,2px 2px 0 #f9a8d4,3px 3px 0 #db2777,4px 4px 0 #9d174d,5px 5px 0 #500724,6px 12px 18px rgba(0,0,0,.7)}
.gx-hero h1 em{font-style:italic;background:linear-gradient(90deg,#F58529,#DD2A7B 55%,#a855f7);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(2px 3px 0 #500724)}
.gx-hero p{color:#e5d5dc;margin:.3rem 0 0}
.gx-tabs{display:flex;gap:.6rem;flex-wrap:wrap;justify-content:center;margin:0 0 1.4rem}
.gx-tabs a{padding:.6rem 1.3rem;border-radius:14px;font-family:var(--font-head),Impact,sans-serif;font-size:1.15rem;letter-spacing:.08em;text-transform:uppercase;text-decoration:none;color:var(--t);border:2px solid var(--t);border-bottom-width:5px;background:linear-gradient(180deg,#1d1d22,#0d0d10);transition:.2s;box-shadow:0 6px 14px -6px rgba(0,0,0,.8)}
.gx-tabs a:hover{transform:translateY(-2px)}
.gx-tabs a.on{color:#111;background:linear-gradient(180deg,color-mix(in srgb,var(--t) 70%,#fff),var(--t) 60%,color-mix(in srgb,var(--t) 70%,#000));box-shadow:0 0 22px var(--t),0 6px 14px -6px rgba(0,0,0,.8);transform:translateY(-2px)}
.gx-feed{max-width:540px;margin:0 auto;display:flex;flex-direction:column;gap:1.6rem}
.gx-card{border-radius:22px;overflow:hidden;background:linear-gradient(180deg,#17171b,#0d0d10);border:1.5px solid color-mix(in srgb,var(--c) 45%,#2a2a30);border-bottom:6px solid color-mix(in srgb,var(--c) 70%,#000);box-shadow:0 24px 40px -18px rgba(0,0,0,.9)}
.gx-top{display:flex;align-items:center;gap:.7rem;padding:.8rem .9rem}
.gx-top>div{flex:1;min-width:0}
.gx-top b{display:block;font-size:.95rem}
.gx-top small{color:#9ca3af}
.gx-av{width:44px;height:44px;flex:none;border-radius:50%;display:grid;place-items:center;padding:3px;background:conic-gradient(from 200deg,#F58529,#DD2A7B,#8134AF,#F58529)}
.gx-av b{width:100%;height:100%;border-radius:50%;display:grid;place-items:center;background:#0d0d10;font-family:var(--font-head),Impact,sans-serif;font-weight:400;font-size:.95rem;letter-spacing:.04em}
.gx-tag{font-size:.68rem;font-weight:800;letter-spacing:.1em;text-transform:uppercase;padding:.2rem .65rem;border-radius:999px;color:var(--c);border:1.5px solid var(--c);background:color-mix(in srgb,var(--c) 15%,transparent)}
.gx-img{position:relative;background:#0b0b0e;min-height:240px;cursor:pointer;user-select:none;-webkit-user-select:none}
.gx-img:not(.ok){background:linear-gradient(110deg,#141418 30%,#1f1f26 50%,#141418 70%);background-size:200% 100%;animation:gxsh 1.3s linear infinite}
@keyframes gxsh{to{background-position:-200% 0}}
.gx-img img{display:block;width:100%;height:auto}
.gx-heart{position:absolute;left:50%;top:50%;font-size:6rem;line-height:1;transform:translate(-50%,-50%) scale(0);color:#fff;filter:drop-shadow(0 6px 20px rgba(221,42,123,.9));animation:gxpop .8s ease-out forwards;pointer-events:none}
@keyframes gxpop{0%{transform:translate(-50%,-50%) scale(0);opacity:0}25%{transform:translate(-50%,-50%) scale(1.25);opacity:1}60%{transform:translate(-50%,-50%) scale(1);opacity:1}100%{transform:translate(-50%,-62%) scale(1.1);opacity:0}}
.gx-act{display:flex;align-items:center;gap:.3rem;padding:.6rem .6rem .1rem}
.gx-b{background:transparent;border:0;color:#fff;cursor:pointer;display:flex;align-items:center;gap:.4rem;padding:.35rem .55rem;border-radius:12px;font-size:1.55rem;line-height:1;transition:transform .15s}
.gx-b:hover{background:rgba(255,255,255,.07)}
.gx-b:active{transform:scale(.85)}
.gx-b.on span{animation:gxbeat .4s}
@keyframes gxbeat{50%{transform:scale(1.4)}}
.gx-b.dl{margin-left:auto;font-size:1.2rem;background:linear-gradient(180deg,#F58529,#DD2A7B);border-bottom:3px solid #831843;padding:.4rem .9rem}
.gx-b.dl em{font-style:normal;font-weight:800;font-size:.78rem;letter-spacing:.08em;text-transform:uppercase}
.gx-likes{padding:0 .9rem;font-weight:800}
.gx-cap{margin:.3rem .9rem 0;line-height:1.5;color:#e5e7eb}
.gx-more{background:none;border:0;color:#9ca3af;padding:.4rem .9rem 0;cursor:pointer;font:inherit;font-size:.9rem}
.gx-cm{padding:.2rem .9rem 0}
.gx-cm p{margin:.25rem 0;line-height:1.45;font-size:.92rem;color:#d4d4d8;word-break:break-word}
.gx-cm b{color:#fff}
.gx-x{margin-left:.5rem;background:none;border:0;color:#f87171;cursor:pointer;font-size:.8rem}
.gx-form{display:flex;gap:.4rem;padding:.7rem .9rem .9rem;border-top:1px solid #26262c;margin-top:.7rem}
.gx-form input{min-width:0;flex:1;background:#0a0a0c;border:1.5px solid #2e2e36;border-radius:12px;padding:.55rem .75rem;color:#fff;font:inherit;font-size:.9rem}
.gx-form input.nm{flex:0 0 28%}
.gx-form button{border:0;border-radius:12px;padding:.5rem 1.1rem;font-weight:800;letter-spacing:.06em;color:#fff;cursor:pointer;background:linear-gradient(180deg,#a855f7,#8134AF);border-bottom:3px solid #4c1d95}
.gx-form button:disabled{opacity:.5}
.gx-err{color:#f87171;margin:0 .9rem .7rem;font-size:.85rem}
.gx-load{text-align:center;color:#9ca3af;padding:1rem}
.gx-btnmore{display:block;margin:.6rem auto 0;background:transparent;color:#9ca3af;border:1.5px solid #2e2e36;border-radius:999px;padding:.4rem 1.1rem;cursor:pointer;font:inherit;font-size:.85rem}
.gx-endmsg{text-align:center;color:#9ca3af;padding:1rem 0 2rem;letter-spacing:.1em}
`;

export default async function Gallery({ searchParams }) {
  const sb = supabaseServer();
  const sport = searchParams?.sport || '';
  const voter = cookies().get('gz_voter')?.value || '';
  const [{ data: sports }, { data: isAdmin }, feed] = await Promise.all([
    sb.from('sports').select('id,slug,name').eq('is_active', true).order('id'),
    sb.rpc('is_admin'),
    getFeed(sb, { sport, offset: 0, limit: 8, voter }),
  ]);
  const cur = (sports || []).find((s) => s.slug === sport);
  return (
    <main className="wrap gx">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <section className="gx-hero">
        <div className="gx-script">Moments that inspire</div>
        <h1>Photo <em>Gallery</em></h1>
        <p>Like, comment and download your favourite moments.</p>
      </section>
      <nav className="gx-tabs">
        <Link href="/gallery" className={cur ? '' : 'on'} style={{ '--t': '#F5B820' }}>✦ All</Link>
        {(sports || []).map((s) => (
          <Link key={s.slug} href={`/gallery?sport=${s.slug}`} className={cur?.slug === s.slug ? 'on' : ''} style={{ '--t': TAB[s.slug] || '#A855F7' }}>{ICON[s.slug] || '🏅'} {s.name}</Link>
        ))}
      </nav>
      {feed.items.length === 0 && <p className="muted" style={{ textAlign: 'center' }}>No photos yet. Check back soon.</p>}
      <GalleryFeed key={sport} initial={feed.items} more={feed.more} sport={sport} isAdmin={!!isAdmin} />
    </main>
  );
}
