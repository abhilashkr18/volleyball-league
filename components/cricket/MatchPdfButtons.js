import { C } from './ui';

// Download buttons for the match report PDF. Shown once at least one ball is scored.
export default function MatchPdfButtons({ matchId, done }) {
  const btn = { padding: '.5rem 1rem', borderRadius: 999, fontWeight: 800, fontSize: '.88rem', textDecoration: 'none', whiteSpace: 'nowrap' };
  return (
    <div style={{ marginTop: '.8rem', borderTop: `1px solid ${C.line}`, paddingTop: '.7rem', display: 'flex', gap: '.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
      <a href={`/matches/${matchId}/pdf?type=summary`} download style={{ ...btn, border: `2px solid ${C.cyan}`, color: C.text, background: 'rgba(34,211,238,.12)' }}>📄 Summary PDF</a>
      <a href={`/matches/${matchId}/pdf?type=detailed`} download style={{ ...btn, border: `2px solid ${C.violet}`, color: C.text, background: 'rgba(167,139,250,.12)' }}>📑 Detailed PDF</a>
      {!done && <span style={{ color: C.muted, fontSize: '.8rem' }}>Match chal raha hai, PDF abhi tak ke score ka banega.</span>}
    </div>
  );
}
