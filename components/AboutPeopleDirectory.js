import Link from 'next/link';
import Avatar from '@/components/Avatar';
import PeopleDirStyles from './PeopleDirStyles';

const pick = (lang, en, hi) => (lang === 'hi' && hi && String(hi).trim() ? hi : en);

// Cards for everyone added in Admin > About > People directory. Tap a card to open that person's page.
export default function AboutPeopleDirectory({ people, lang }) {
  if (!people || people.length === 0) return null;
  const hi = lang === 'hi';
  return (
    <section className="pd-wrap" id="all-people">
      <PeopleDirStyles />
      <h3>{hi ? 'सभी खिलाड़ी और सदस्य' : 'All players and members'}</h3>
      <p className="sub">{hi ? 'किसी पर टैप करें और उनकी पूरी प्रोफ़ाइल व तस्वीरें देखें।' : 'Tap anyone to open their profile and photos.'}</p>
      <div className="pd-grid">
        {people.map((p) => {
          const bio = pick(lang, p.bio_en, p.bio_hi);
          const photos = (p.about_people_photos || []).length;
          return (
            <Link key={p.id} className="pd-card" href={`/about/people/${p.id}?lang=${lang}`}>
              <div className="ph">{p.photo_url ? <Avatar thumb="md" src={p.photo_url} alt={p.name} loading="lazy" /> : p.name[0]}</div>
              <div className="bd">
                <h4>{p.name}</h4>
                {p.role && <div className="rl">{p.role}</div>}
                <div className="meta">
                  {p.since_year && <span>{hi ? `${p.since_year} से` : `Since ${p.since_year}`}</span>}
                  {p.play_style && <span>{p.play_style}</span>}
                  {photos > 0 && <span>📷 {photos}</span>}
                </div>
                {bio && <p>{bio}</p>}
                <span className="more">{hi ? 'प्रोफ़ाइल देखें →' : 'View profile →'}</span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
