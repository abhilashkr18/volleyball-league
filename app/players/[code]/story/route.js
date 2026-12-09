import { ImageResponse } from 'next/og';
import { supabaseServer } from '@/lib/supabase/server';
import { computeRatings, ATTRS, tierOf } from '@/lib/playerRating';

export const dynamic = 'force-dynamic';

// 1080x1920 Instagram story poster for a player. Every div with more than one child uses display:flex (required by next/og).
const COLORS = ['#22D3EE', '#F472B6', '#4ADE80', '#FB923C', '#60A5FA', '#C084FC'];
const n = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
const fmt = (v) => n(v).toLocaleString('en-IN');

async function photoData(url) {
  if (!url) return null;
  try {
    const res = await fetch(url, { cache: 'no-store' });
    const type = res.headers.get('content-type') || '';
    if (!res.ok || !/image\/(png|jpe?g)/.test(type)) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    return `data:${type.split(';')[0]};base64,${buf.toString('base64')}`;
  } catch {
    return null;
  }
}

export async function GET(req, { params }) {
  const code = String(params.code || '').toUpperCase();
  const sb = supabaseServer();
  const [{ data: p }, { data: all }] = await Promise.all([
    sb.from('players').select('player_code,full_name,photo_url,village').eq('player_code', code).maybeSingle(),
    sb.from('player_career').select('player_code,stats,other,archive'),
  ]);
  if (!p) return new Response('Player not found', { status: 404 });

  const career = (all || []).find((c) => c.player_code === code) || {};
  const s = career.stats || {};
  const a = career.archive || {};
  const me = computeRatings(all).get(code);
  const ovr = me?.ovr ?? null;
  const [, tier, tc] = tierOf(ovr);
  const photo = await photoData(p.photo_url);
  const host = new URL(req.url).host;

  const stats = [
    ['MATCHES', Math.max(n(s.Matches), n(a.matches))],
    ['RUNS', Math.max(n(s.Runs), n(a.runs))],
    ['WICKETS', Math.max(n(s.Wickets), n(a.wkts))],
    ['SIXES', Math.max(n(s.Sixes), n(a.sixes))],
  ].filter(([, v]) => v > 0);

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '80px 70px', color: '#E0F2FE',
        backgroundColor: '#050B16',
        backgroundImage: 'radial-gradient(circle at 0% 0%, rgba(34,211,238,0.45), transparent 45%), radial-gradient(circle at 100% 40%, rgba(236,72,153,0.4), transparent 45%), radial-gradient(circle at 20% 100%, rgba(168,85,247,0.45), transparent 50%)' }}>
        <div style={{ display: 'flex', padding: '12px 36px', borderRadius: 999, background: '#67E8F9', color: '#04121C', fontSize: 30, fontWeight: 800, letterSpacing: 8 }}>GROUND ZERO MURI</div>

        <div style={{ display: 'flex', marginTop: 50, width: 560, height: 660, borderRadius: 40, border: '8px solid #22D3EE', overflow: 'hidden', alignItems: 'center', justifyContent: 'center',
          background: 'linear-gradient(150deg,#0B2236,#1E1037)', boxShadow: '0 0 0 10px rgba(236,72,153,0.7), 0 0 80px rgba(34,211,238,0.7)' }}>
          {photo
            ? <img src={photo} width={560} height={660} style={{ objectFit: 'cover', objectPosition: 'top' }} />
            : <div style={{ display: 'flex', fontSize: 260, color: '#22D3EE' }}>{p.full_name[0]}</div>}
        </div>

        <div style={{ display: 'flex', marginTop: 50, fontSize: p.full_name.length > 16 ? 84 : 104, fontWeight: 800, fontStyle: 'italic', color: '#67E8F9', textTransform: 'uppercase', textAlign: 'center', lineHeight: 1,
          textShadow: '4px 4px 0 #0891B2, 8px 8px 0 #BE185D, 12px 12px 0 #4C1D95' }}>{p.full_name}</div>
        <div style={{ display: 'flex', marginTop: 28, padding: '10px 40px', background: 'linear-gradient(90deg,#EC4899,#A855F7)', color: '#FDF2F8', fontSize: 34, fontWeight: 800, letterSpacing: 6 }}>{p.player_code}</div>

        <div style={{ display: 'flex', alignItems: 'center', marginTop: 50 }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: 230, height: 230, borderRadius: 999, border: `12px solid ${tc}`, background: '#061423', boxShadow: `0 0 60px ${tc}` }}>
            <div style={{ display: 'flex', fontSize: 110, fontWeight: 800, color: tc, lineHeight: 1 }}>{ovr == null ? '--' : String(ovr)}</div>
            <div style={{ display: 'flex', fontSize: 26, fontWeight: 800, letterSpacing: 8, color: '#8FB8D0' }}>OVR</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', marginLeft: 44 }}>
            <div style={{ display: 'flex', padding: '10px 36px', background: tc, color: '#04121C', fontSize: 64, fontWeight: 800, letterSpacing: 4 }}>{tier.toUpperCase()}</div>
            <div style={{ display: 'flex', marginTop: 18, fontSize: 36, fontWeight: 800 }}>{ovr == null ? 'Unrated' : `Rank #${me.rank} of ${me.total}`}</div>
          </div>
        </div>

        {stats.length > 0 && (
          <div style={{ display: 'flex', width: '100%', marginTop: 50, justifyContent: 'space-between' }}>
            {stats.map(([label, v], i) => (
              <div key={label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, margin: '0 8px', padding: '22px 6px', borderRadius: 24,
                border: `3px solid ${COLORS[i]}`, background: 'rgba(6,20,35,0.85)' }}>
                <div style={{ display: 'flex', fontSize: 48, fontWeight: 800, color: COLORS[i] }}>{fmt(v)}</div>
                <div style={{ display: 'flex', fontSize: 22, fontWeight: 800, letterSpacing: 3, color: '#8FB8D0' }}>{label}</div>
              </div>
            ))}
          </div>
        )}

        {ovr != null && (
          <div style={{ display: 'flex', flexWrap: 'wrap', width: '100%', marginTop: 34, justifyContent: 'space-between' }}>
            {ATTRS.map(([k, label], i) => (
              <div key={k} style={{ display: 'flex', flexDirection: 'column', width: '31%', marginBottom: 18 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 26, fontWeight: 800 }}>
                  <div style={{ display: 'flex', color: '#8FB8D0' }}>{label.toUpperCase()}</div>
                  <div style={{ display: 'flex', color: COLORS[i] }}>{String(me.attrs[k])}</div>
                </div>
                <div style={{ display: 'flex', marginTop: 8, height: 12, borderRadius: 6, background: 'rgba(103,232,249,0.15)' }}>
                  <div style={{ display: 'flex', width: `${me.attrs[k]}%`, height: 12, borderRadius: 6, background: COLORS[i] }} />
                </div>
              </div>
            ))}
          </div>
        )}

        <div style={{ display: 'flex', marginTop: 'auto', fontSize: 30, fontWeight: 800, color: '#67E8F9' }}>{`${host}/players/${p.player_code}`}</div>
      </div>
    ),
    { width: 1080, height: 1920, headers: { 'Cache-Control': 'public, max-age=300' } },
  );
}
