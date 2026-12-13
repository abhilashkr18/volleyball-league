'use client';
// Cricket field diagram. Shows where shots went (wagon wheel) or lets the scorer tap a spot.
// A spot is stored as x and y between -1 and 1 from the middle of the pitch: x to the right, y downwards.
const CX = 100;
const CY = 100;
const R = 92;

export const RUN_COLOR = { 0: '#7d94a0', 1: '#9fd3e6', 2: '#22d3ee', 3: '#a78bfa', 4: '#34d399', 5: '#f472b6', 6: '#fbbf24' };
const colorOf = (r) => RUN_COLOR[Math.min(Math.max(r, 0), 6)] || RUN_COLOR[6];

// 8 equal slices. Slice 0 is straight up (towards the bowler's end), then clockwise.
export const sliceOf = (x, y) => {
  const a = (Math.atan2(x, -y) * 180) / Math.PI;
  return Math.floor((((a + 22.5) % 360) + 360) % 360 / 45);
};
export const SLICE_NAMES = ['Straight', 'Front right', 'Right', 'Back right', 'Behind', 'Back left', 'Left', 'Front left'];

export function sliceTotals(shots) {
  const t = Array.from({ length: 8 }, () => ({ runs: 0, n: 0 }));
  shots.forEach((s) => { const k = sliceOf(s.x, s.y); t[k].runs += s.runs; t[k].n += 1; });
  return t;
}

export default function WagonField({ shots = [], mode = 'lines', onPick, pick, size = 300, label }) {
  const clamp = (v) => Math.max(-1, Math.min(1, v));
  const tap = (e) => {
    if (!onPick) return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * 200;
    const py = ((e.clientY - r.top) / r.height) * 200;
    let x = (px - CX) / R;
    let y = (py - CY) / R;
    const d = Math.hypot(x, y);
    if (d > 1) { x /= d; y /= d; }
    onPick({ x: Math.round(clamp(x) * 1000) / 1000, y: Math.round(clamp(y) * 1000) / 1000 });
  };
  const totals = sliceTotals(shots);
  const maxRuns = Math.max(1, ...totals.map((t) => t.runs));
  const wedge = (k) => {
    const a0 = ((k * 45 - 22.5) * Math.PI) / 180;
    const a1 = ((k * 45 + 22.5) * Math.PI) / 180;
    const p = (a) => `${CX + R * Math.sin(a)} ${CY - R * Math.cos(a)}`;
    return `M ${CX} ${CY} L ${p(a0)} A ${R} ${R} 0 0 1 ${p(a1)} Z`;
  };
  const spokes = Array.from({ length: 8 }, (_, k) => { const a = ((k * 45 + 22.5) * Math.PI) / 180; return [CX + R * Math.sin(a), CY - R * Math.cos(a)]; });
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} role="img" aria-label={label || 'Cricket field'} onClick={tap} style={{ maxWidth: '100%', height: 'auto', display: 'block', margin: '0 auto', cursor: onPick ? 'crosshair' : 'default', touchAction: onPick ? 'manipulation' : 'auto' }}>
      <defs>
        <radialGradient id="wf-grass" cx="50%" cy="50%" r="55%"><stop offset="0%" stopColor="#14673f" /><stop offset="100%" stopColor="#0b4a2e" /></radialGradient>
        <filter id="wf-glow"><feGaussianBlur stdDeviation="1.6" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      </defs>
      <circle cx={CX} cy={CY} r={R + 4} fill="#06202c" />
      <circle cx={CX} cy={CY} r={R} fill="url(#wf-grass)" stroke="#22d3ee" strokeWidth="2" />
      {mode === 'zones' && totals.map((t, k) => (<path key={k} d={wedge(k)} fill="#22d3ee" fillOpacity={t.runs ? 0.12 + 0.5 * (t.runs / maxRuns) : 0} />))}
      {spokes.map(([x, y], i) => (<line key={i} x1={CX} y1={CY} x2={x} y2={y} stroke="#ffffff" strokeOpacity=".12" strokeWidth=".8" />))}
      <circle cx={CX} cy={CY} r={R * 0.52} fill="none" stroke="#ffffff" strokeOpacity=".35" strokeWidth="1" strokeDasharray="3 3" />
      <rect x={CX - 5} y={CY - 21} width="10" height="42" rx="1.5" fill="#d9c28f" stroke="#a88f55" strokeWidth=".6" />
      <line x1={CX - 5} y1={CY - 14} x2={CX + 5} y2={CY - 14} stroke="#fff" strokeWidth=".8" />
      <line x1={CX - 5} y1={CY + 14} x2={CX + 5} y2={CY + 14} stroke="#fff" strokeWidth=".8" />
      {mode === 'lines' && shots.map((s, i) => {
        const x2 = CX + s.x * R;
        const y2 = CY + s.y * R;
        const big = s.runs >= 4;
        return (
          <g key={i} filter={big ? 'url(#wf-glow)' : undefined}>
            <line x1={CX} y1={CY} x2={x2} y2={y2} stroke={colorOf(s.runs)} strokeWidth={big ? 2 : 1.3} strokeOpacity={s.runs === 0 ? 0.45 : 0.9} strokeLinecap="round" />
            <circle cx={x2} cy={y2} r={big ? 2.8 : 2} fill={colorOf(s.runs)} />
          </g>
        );
      })}
      {mode === 'zones' && totals.map((t, k) => {
        const a = (k * 45 * Math.PI) / 180;
        const tx = CX + R * 0.68 * Math.sin(a);
        const ty = CY - R * 0.68 * Math.cos(a);
        return t.n ? (<g key={k}><text x={tx} y={ty} textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff">{t.runs}</text><text x={tx} y={ty + 8} textAnchor="middle" fontSize="6" fill="#bfeaf5">{t.n} {t.n === 1 ? 'ball' : 'balls'}</text></g>) : null;
      })}
      {pick && (<g><circle cx={CX + pick.x * R} cy={CY + pick.y * R} r="6" fill="none" stroke="#fbbf24" strokeWidth="2" /><line x1={CX} y1={CY} x2={CX + pick.x * R} y2={CY + pick.y * R} stroke="#fbbf24" strokeWidth="1.5" strokeDasharray="3 2" /></g>)}
    </svg>
  );
}
