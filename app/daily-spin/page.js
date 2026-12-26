import { supabaseServer } from '@/lib/supabase/server';
import GzSpinWheel from '@/components/GzSpinWheel';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Daily Spin | Ground Zero Muri' };

const CSS = `
.gs-page{background:radial-gradient(900px 500px at 50% -10%,rgba(217,70,239,.35),transparent 70%),#0d0216;border-radius:22px;padding:1.2rem 1rem 2rem;margin:.5rem 0}
.gs-page h1{font-family:var(--font-head),Impact,sans-serif;font-weight:400;letter-spacing:.05em;font-size:2.4rem;margin:.1rem 0;text-align:center;background:linear-gradient(90deg,#FBBF24,#F0ABFC,#22D3EE);-webkit-background-clip:text;background-clip:text;color:transparent}
.gs-sub{text-align:center;color:#d8b4fe;margin:0 0 1rem}
.gs{max-width:520px;margin:0 auto}
.gs-card{border:2px solid #a21caf;border-radius:18px;padding:1rem;background:linear-gradient(150deg,rgba(162,28,175,.3),rgba(13,2,22,.95));box-shadow:0 5px 0 #3b0764}
.gs-card h2{margin:0 0 .4rem;font-family:var(--font-head),Impact,sans-serif;font-weight:400;letter-spacing:.04em}
.gs-mut{color:#c4b5fd;font-size:.9rem}
.gs-row{display:flex;gap:.6rem;margin-top:.7rem}
.gs-in{width:6rem;text-align:center;font-size:2rem;font-weight:900;letter-spacing:.2em;padding:.4rem;border-radius:14px;border:3px solid #F0ABFC;background:#12031f;color:#fff}
.gs-btn{flex:1;border-radius:14px;border:3px solid #FBBF24;background:#4a044e;color:#fff;font-weight:900;font-size:1.05rem;cursor:pointer}
.gs-err{color:#fda4af;font-weight:800;margin:.6rem 0 0}
.gs-pick{margin-top:.8rem;display:grid;gap:.5rem}
.gs-p{display:flex;gap:.7rem;align-items:center;text-align:left;padding:.5rem .7rem;border-radius:14px;border:2px solid #7e22ce;background:#1a0630;color:#fff;cursor:pointer}
.gs-p small,.gs-me small{display:block;color:#a78bfa;font-size:.72rem}
.gs-p img,.gs-av,.gs-me img,.gs-bd img{width:42px;height:42px;border-radius:50%;object-fit:cover;border:2px solid #F0ABFC;flex:none}
.gs-av{display:inline-flex;align-items:center;justify-content:center;background:#701a75;font-weight:900}
.gs-me{display:flex;align-items:center;gap:.7rem;margin-bottom:.8rem}
.gs-me div{flex:1}
.gs-link{background:none;border:0;color:#F0ABFC;text-decoration:underline;font-weight:800;cursor:pointer}
.gs-streak{text-align:center;padding:.8rem;border-radius:20px;border:3px solid #FBBF24;background:linear-gradient(160deg,#4a044e,#12031f);box-shadow:0 6px 0 #2e1065,0 0 30px rgba(251,191,36,.25)}
.gs-flame{font-size:2.6rem;line-height:1}
.gs-sn{font-family:var(--font-head),Impact,sans-serif;font-size:4.6rem;line-height:1;color:#FBBF24;text-shadow:0 4px 0 #78350f}
.gs-sl{font-weight:900;letter-spacing:.25em;color:#F0ABFC;font-size:.8rem}
.gs-sm{color:#c4b5fd;font-size:.8rem;margin-top:.3rem}
.gs-miles{display:grid;grid-template-columns:repeat(6,1fr);gap:.35rem;margin:.9rem 0}
.gs-mi{text-align:center;padding:.4rem .1rem;border-radius:12px;border:2px solid #3b0764;background:#12031f;opacity:.45;filter:grayscale(1)}
.gs-mi.on{opacity:1;filter:none;border-color:#FBBF24;box-shadow:0 0 14px rgba(251,191,36,.35)}
.gs-mi span{font-size:1.4rem;display:block}.gs-mi small{font-size:.6rem;font-weight:800;color:#e9d5ff}
.gs-wheelbox{position:relative;width:min(88vw,340px);margin:1rem auto .6rem}
.gs-ptr{position:absolute;left:50%;top:-14px;transform:translateX(-50%);font-size:2.2rem;color:#FBBF24;z-index:2;text-shadow:0 3px 0 #78350f}
.gs-wheel{width:100%;display:block;filter:drop-shadow(0 8px 20px rgba(217,70,239,.5))}
.gs-spin{display:block;width:100%;padding:1rem;border-radius:18px;border:3px solid #fff;background:linear-gradient(180deg,#d946ef,#86198f);color:#fff;font-family:var(--font-head),Impact,sans-serif;font-size:1.7rem;letter-spacing:.08em;cursor:pointer;box-shadow:0 6px 0 #4a044e}
.gs-spin:disabled{opacity:.7}
.gs-done{text-align:center;padding:.9rem;border-radius:18px;border:3px solid #22c55e;background:#052e16;font-weight:900}
.gs-won{margin:1rem 0;text-align:center;padding:1rem;border:4px solid;border-radius:22px;background:#12031f;animation:gsPop .5s}
.gs-we{font-size:4rem}.gs-wt{font-family:var(--font-head),Impact,sans-serif;font-size:2rem}.gs-wr{font-weight:900;letter-spacing:.2em;font-size:.8rem}
@keyframes gsPop{from{transform:scale(.6);opacity:0}to{transform:scale(1);opacity:1}}
.gs-h{margin:1.4rem 0 .5rem;font-family:var(--font-head),Impact,sans-serif;font-weight:400;letter-spacing:.05em;color:#F0ABFC}
.gs-col{display:grid;grid-template-columns:repeat(4,1fr);gap:.4rem}
.gs-c{text-align:center;padding:.5rem .1rem;border-radius:12px;border:2px dashed #4c1d95;background:#12031f}
.gs-c.on{border-style:solid;background:#1f0838}
.gs-c span{font-size:1.6rem;display:block}.gs-c small{font-size:.62rem;font-weight:800;line-height:1.1;display:block}
.gs-board{display:grid;gap:.4rem}
.gs-bd{display:flex;align-items:center;gap:.6rem;padding:.45rem .6rem;border-radius:14px;border:2px solid #3b0764;background:#12031f}
.gs-bd.me{border-color:#FBBF24}
.gs-bd b{flex:1}.gs-bs{font-weight:900;color:#FBBF24}.gs-bs small{color:#a78bfa;font-weight:600}
.gs-rk{width:1.6rem;text-align:center;font-weight:900;color:#F0ABFC}
`;

export default async function Page() {
  const sb = supabaseServer();
  const today = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
  const yest = new Date(new Date(today + 'T00:00:00Z').getTime() - 864e5).toISOString().slice(0, 10);
  const [{ data: prizes }, { data: rows }] = await Promise.all([
    sb.from('gz_spin_prizes').select('id,title,emoji,rarity').eq('active', true).order('id'),
    sb.from('gz_spin').select('code,streak,best,last_day').gte('last_day', yest).order('streak', { ascending: false }).limit(15),
  ]);
  const codes = (rows || []).map((r) => r.code);
  const { data: pl } = codes.length ? await sb.from('players').select('player_code,full_name,photo_url').in('player_code', codes) : { data: [] };
  const pm = new Map((pl || []).map((p) => [p.player_code, p]));
  const board = (rows || []).filter((r) => r.streak > 0 && pm.has(r.code)).map((r) => ({ code: r.code, streak: r.streak, best: r.best, name: pm.get(r.code).full_name, photo: pm.get(r.code).photo_url || null }));
  return (
    <main className="wrap">
      <div className="gs-page">
        <h1>DAILY SPIN</h1>
        <p className="gs-sub">Roz ghumao · streak banao · titles jeeto 🔥</p>
        <GzSpinWheel prizes={prizes || []} board={board} />
      </div>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
    </main>
  );
}
