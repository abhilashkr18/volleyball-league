import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Sports | Ground Zero Muri' };

const ICON = { volleyball: '🏐', cricket: '🏏', football: '⚽', badminton: '🏸', kabaddi: '🤼' };
const LINE = {
  cricket: 'Where Ground Zero began. Thousands of matches, one passion.',
  football: 'Fast, fierce and full of young talent.',
  volleyball: 'Spikes, blocks and the sound of the net.',
  badminton: 'Quick hands, sharper reflexes.',
  kabaddi: 'Raw strength, pure nerve.',
};

const CSS = `
.sp-hero{text-align:center;padding:2.2rem 1rem;border:1px solid rgba(245,184,32,.4);border-radius:22px;margin-bottom:1.4rem;background:linear-gradient(115deg,transparent 62%,rgba(245,184,32,.22) 62% 66%,transparent 66% 69%,rgba(245,184,32,.12) 69% 71%,transparent 71%),radial-gradient(circle at 20% 0,#2A2A30,#08080A 70%)}
.sp-stats{display:flex;justify-content:center;gap:1.6rem;flex-wrap:wrap;margin-top:1rem}
.sp-stats b{display:block;font-size:2rem;color:#F5B820}
.sp-stats small{color:#A9A9B2;text-transform:uppercase;letter-spacing:.1em}
.sp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:1rem}
.sp-card{position:relative;overflow:hidden;display:block;padding:1.3rem;border-radius:20px;border:1px solid rgba(245,184,32,.35);background:linear-gradient(160deg,#17171C,#09090B);color:inherit;text-decoration:none;transition:.2s}
.sp-card:hover{transform:translateY(-4px);border-color:#F5B820;box-shadow:0 0 30px rgba(245,184,32,.2)}
.sp-ic{position:absolute;right:-8px;top:-14px;font-size:6rem;opacity:.14}
.sp-card h3{font-size:2rem;color:#fff;margin:0}
.sp-tag{color:#A9A9B2;min-height:2.6em}
.sp-faces{display:flex;margin:.8rem 0}
.sp-faces img,.sp-faces span{width:44px;height:44px;border-radius:50%;object-fit:cover;object-position:top;border:2px solid #0B0B0E;margin-left:-10px;background:#262630;display:flex;align-items:center;justify-content:center}
.sp-faces :first-child{margin-left:0}
.sp-foot{display:flex;justify-content:space-between;align-items:center;gap:.5rem}
.sp-go{padding:.35rem 1rem;border-radius:999px;background:#F5B820;color:#111;font-weight:800}
`;

export default async function Sports() {
  const sb = supabaseServer();
  const [{ data: sports }, { data: rows }, { count: archive }] = await Promise.all([
    sb.from('sports').select('id,slug,name').eq('is_active', true).order('id'),
    sb.from('player_sports').select('sport_id,players(full_name,photo_url,status)'),
    sb.from('archive_matches').select('no', { count: 'exact', head: true }),
  ]);
  const by = {};
  (rows || []).filter((r) => r.players?.status === 'active').forEach((r) => { (by[r.sport_id] ||= []).push(r.players); });
  const totalPlayers = new Set((rows || []).filter((r) => r.players?.status === 'active').map((r) => r.players.full_name)).size;
  return (
    <main className="wrap">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <section className="sp-hero">
        <h1>Our <em style={{ color: '#F5B820' }}>Sports</em></h1>
        <p className="muted">Multiple Games. One Community.</p>
        <div className="sp-stats">
          <div><b>{(sports || []).length}</b><small>Sports</small></div>
          <div><b>{totalPlayers}</b><small>Players</small></div>
          <div><b>{(archive ?? 0).toLocaleString('en-IN')}</b><small>Archive matches</small></div>
        </div>
      </section>
      <div className="sp-grid">
        {(sports || []).map((s) => {
          const list = by[s.id] || [];
          const faces = list.filter((p) => p.photo_url).slice(0, 5);
          return (
            <Link key={s.slug} href={`/sports/${s.slug}`} className="sp-card">
              <div className="sp-ic">{ICON[s.slug] || '🏆'}</div>
              <h3>{ICON[s.slug] || '🏆'} {s.name}</h3>
              <p className="sp-tag">{LINE[s.slug] || 'Part of the Ground Zero family.'}</p>
              <div className="sp-faces">
                {faces.map((p) => <img key={p.full_name} src={p.photo_url} alt="" loading="lazy" />)}
                {list.length > faces.length && <span className="muted" style={{ fontSize: '.75rem' }}>+{list.length - faces.length}</span>}
              </div>
              <div className="sp-foot">
                <span><b>{list.length}</b> <span className="muted">players{s.slug === 'cricket' && archive ? ` · ${archive.toLocaleString('en-IN')} matches` : ''}</span></span>
                <span className="sp-go">Explore →</span>
              </div>
            </Link>
          );
        })}
      </div>
    </main>
  );
}
