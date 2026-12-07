// Original team badge: shield in the team colour with the short name
export default function KplLogo({ name = '', short, color = '#F5B820', size = 56 }) {
  const t = (short || name.split(' ').map((w) => w[0]).join('')).slice(0, 3).toUpperCase();
  const id = 'g' + t + String(color).replace('#', '');
  return (
    <svg width={size} height={size * 1.12} viewBox="0 0 100 112" role="img" aria-label={name} style={{ display: 'block', flex: 'none' }}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} />
          <stop offset="1" stopColor="#0b0b0d" />
        </linearGradient>
      </defs>
      <path d="M50 3 L93 17 V56 C93 82 74 100 50 109 C26 100 7 82 7 56 V17 Z" fill={`url(#${id})`} stroke="#F5B820" strokeWidth="4" />
      <path d="M50 12 L84 23 V56 C84 77 69 91 50 99 C31 91 16 77 16 56 V23 Z" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="1.5" />
      <text x="50" y="62" textAnchor="middle" fontFamily="Anton, Impact, sans-serif" fontSize={t.length > 2 ? 30 : 36} fill="#fff" letterSpacing="1">{t}</text>
      <path d="M30 76 H70" stroke="#F5B820" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
