// Shared look for the cricket Match Center (cyan / teal glass style).
import Avatar from '@/components/Avatar';
export const C = {
  line: '#1b6b82', cyan: '#22d3ee', blue: '#3b82f6', pink: '#f472b6', green: '#34d399', violet: '#a78bfa', red: '#ef4444',
  text: '#e6faff', muted: '#86b7c7', deep: '#06202c',
};
export const TEAM_COLORS = [C.cyan, C.violet];

export const panel = {
  background: 'linear-gradient(160deg, #0d2f3e, #081f2b)', border: `1px solid ${C.line}`, borderBottom: `3px solid ${C.cyan}`,
  borderRadius: 18, padding: '1rem', marginTop: '1rem', boxShadow: '0 8px 28px rgba(34,211,238,.12)',
};
export const S = (x) => (x == null ? '' : String(x));

export function Panel({ title, right, children, style }) {
  return (
    <section style={{ ...panel, ...style }}>
      {(title || right) && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '.5rem', flexWrap: 'wrap', marginBottom: '.7rem' }}>
          <h3 style={{ margin: 0, color: C.cyan, letterSpacing: '.02em' }}>{title}</h3>
          {right}
        </div>
      )}
      {children}
    </section>
  );
}

export function Stat({ value, label, color = C.cyan }) {
  return (
    <div style={{ background: 'rgba(34,211,238,.07)', border: `1px solid ${C.line}`, borderRadius: 14, padding: '.7rem .4rem', textAlign: 'center', minWidth: 0 }}>
      <div style={{ fontSize: '1.5rem', fontWeight: 800, color, lineHeight: 1.1 }}>{value}</div>
      <div style={{ fontSize: '.75rem', color: C.muted, marginTop: '.2rem' }}>{label}</div>
    </div>
  );
}

export function Logo({ t, size = 52 }) {
  const s = { width: size, height: size, borderRadius: 14, border: `2px solid ${C.cyan}`, flex: 'none', objectFit: 'cover', display: 'grid', placeItems: 'center', background: C.deep, fontWeight: 800, fontSize: size / 2.5, color: C.cyan };
  return t?.logo_url ? <Avatar thumb="sm" src={t.logo_url} alt="" style={s} /> : <span style={s}>{t?.name?.[0] || '?'}</span>;
}

export const th = { padding: '.4rem .3rem', textAlign: 'right', color: C.muted, fontWeight: 600, fontSize: '.8rem' };
export const thl = { ...th, textAlign: 'left' };
export const td = { padding: '.5rem .3rem', textAlign: 'right', borderTop: `1px solid ${C.line}55` };
export const tdl = { ...td, textAlign: 'left' };

export const ballChip = (t) => {
  const w = t.includes('W'), b = t === '4' || t === '6';
  return {
    minWidth: 34, height: 34, padding: '0 .4rem', borderRadius: 999, display: 'inline-grid', placeItems: 'center', fontWeight: 800, fontSize: '.85rem',
    background: w ? C.red : b ? C.cyan : '#0d2f3e', color: w ? '#fff' : b ? '#06202c' : C.text, border: `1px solid ${w ? C.red : C.line}`,
  };
};

export function Empty({ children }) {
  return <p style={{ color: C.muted, margin: '.3rem 0' }}>{children}</p>;
}
