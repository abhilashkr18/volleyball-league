import { supabaseServer } from '@/lib/supabase/server';
import GzMapSearch from '@/components/GzMapSearch';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Mohalla Map | Ground Zero Muri' };

const CSS = `
.mh-page{background:radial-gradient(900px 400px at 50% -10%,rgba(34,211,238,.28),transparent 70%),#04121a;border-radius:22px;padding:1.1rem .9rem 1.4rem;margin:.5rem 0}
.mh-page h1{font-family:var(--font-head),Impact,sans-serif;font-weight:400;letter-spacing:.05em;font-size:2.4rem;margin:.1rem 0;text-align:center;background:linear-gradient(90deg,#22D3EE,#A7F3D0,#FBBF24);-webkit-background-clip:text;background-clip:text;color:transparent}
.mh-sub{text-align:center;color:#a5f3fc;margin:0 0 .9rem}
`;

export default async function Page() {
  const sb = supabaseServer();
  const { data: pins } = await sb.from('gz_map_pins').select('player_code,lat,lng,note').eq('visible', true);
  const codes = (pins || []).map((p) => p.player_code);
  const { data: pl } = codes.length ? await sb.from('players').select('player_code,full_name,photo_url').in('player_code', codes) : { data: [] };
  const pm = new Map((pl || []).map((p) => [p.player_code, p]));
  const list = (pins || []).filter((p) => pm.has(p.player_code)).map((p) => ({ code: p.player_code, lat: p.lat, lng: p.lng, note: p.note || '', name: pm.get(p.player_code).full_name, photo: pm.get(p.player_code).photo_url || null }));
  return (
    <main className="wrap">
      <div className="mh-page">
        <h1>MOHALLA MAP</h1>
        <p className="mh-sub">Ground Zero ke players, kahan se aate hain 📍 ({list.length} players)</p>
        <GzMapSearch pins={list} />
      </div>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
    </main>
  );
}
