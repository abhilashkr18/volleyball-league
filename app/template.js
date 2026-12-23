import FestivalLayer from '@/components/FestivalLayer';
import PageTracker from '@/components/PageTracker';
import { loadFestivals, pickFestival, safeColor } from '@/lib/festivals';

// Wraps every page. Shows the festival banner (if today is a festival) above the page content.
export default async function Template({ children }) {
  let pick = null;
  try { pick = pickFestival(await loadFestivals()); } catch {}
  return (
    <>
      <PageTracker />
      {pick ? (
        <FestivalLayer
          id={pick.key}
          emoji={pick.f.emoji}
          phase={pick.phase}
          text={pick.phase === 'on' ? (pick.f.greet_en || `Happy ${pick.f.name_en}!`) : `${pick.f.name_en} in ${pick.daysTo} day${pick.daysTo === 1 ? '' : 's'}`}
          sub={pick.phase === 'on' ? (pick.f.greet_hi || '') : (pick.f.greet_hi ? `${pick.f.name_hi || pick.f.name_en} ${pick.daysTo} दिन में` : '')}
          c1={safeColor(pick.f.c1, '#F59E0B')}
          c2={safeColor(pick.f.c2, '#EC4899')}
          c3={safeColor(pick.f.c3, '#22D3EE')}
          particles={pick.f.particles !== false}
        />
      ) : null}
      {children}
    </>
  );
}
