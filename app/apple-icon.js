import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(145deg,#2b1a55,#050505 65%)' }}>
        <div style={{ display: 'flex', fontSize: 96, fontWeight: 900, color: '#F5B820' }}>GZ</div>
      </div>
    ),
    { ...size }
  );
}
