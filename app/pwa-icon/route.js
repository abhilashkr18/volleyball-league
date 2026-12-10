import { ImageResponse } from 'next/og';

export const runtime = 'edge';

export async function GET(req) {
  const u = new URL(req.url);
  const s = Math.min(1024, Math.max(48, parseInt(u.searchParams.get('s'), 10) || 512));
  const maskable = u.searchParams.get('m') === '1';
  const f = maskable ? 0.4 : 0.52;
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(145deg,#2b1a55,#050505 65%)' }}>
        <div style={{ display: 'flex', fontSize: Math.round(s * f), fontWeight: 900, letterSpacing: -4, color: '#F5B820', textShadow: `0 ${Math.round(s * 0.02)}px 0 #7a4a00` }}>GZ</div>
      </div>
    ),
    { width: s, height: s }
  );
}
