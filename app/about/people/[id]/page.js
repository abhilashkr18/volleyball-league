import Link from 'next/link';
import Avatar from '@/components/Avatar';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import AboutStyles from '@/components/AboutStyles';
import PeopleDirStyles from '@/components/PeopleDirStyles';
import PersonPhotos from '@/components/PersonPhotos';
import { paragraphs } from '@/lib/aboutParse';

export const dynamic = 'force-dynamic';

const pick = (lang, en, hi) => (lang === 'hi' && hi && String(hi).trim() ? hi : en);

export async function generateMetadata({ params }) {
  const { data: p } = await supabaseServer().from('about_people').select('name').eq('id', params.id).maybeSingle();
  return { title: p ? `${p.name} | Ground Zero Muri` : 'About | Ground Zero Muri' };
}

export default async function PersonProfile({ params, searchParams }) {
  const lang = searchParams.lang === 'hi' ? 'hi' : 'en';
  const hi = lang === 'hi';
  const sb = supabaseServer();
  const { data: p } = await sb.from('about_people').select('*').eq('id', params.id).maybeSingle();
  if (!p || !p.published) notFound();
  const { data: ph } = await sb.from('about_people_photos').select('src,cap_en,cap_hi').eq('person_id', p.id).order('sort_order').order('created_at');
  const photos = (ph || []).map((x) => ({ src: x.src, cap: pick(lang, x.cap_en, x.cap_hi) }));
  const bio = paragraphs(pick(lang, p.bio_en, p.bio_hi));

  return (
    <main className="wrap ab" style={{ '--ac': '#37D6FF' }}>
      <AboutStyles />
      <PeopleDirStyles />
      <div className="pp">
        <Link className="pp-back" href={`/about?tab=people&lang=${lang}#all-people`}>← {hi ? 'सभी लोग' : 'All people'}</Link>
        <section className="pp-hero">
          <div className="pic">{p.photo_url ? <Avatar thumb="md" src={p.photo_url} alt={p.name} /> : p.name[0]}</div>
          <div>
            <div className="eb">{hi ? 'लोग' : 'People'}</div>
            <h1>{p.name}</h1>
            {p.role && <div className="rl">{p.role}</div>}
            {(p.since_year || p.play_style) && (
              <div className="pp-facts">
                {p.since_year && <div><b>{p.since_year}</b><span>{hi ? 'कब से खेल रहे' : 'Playing since'}</span></div>}
                {p.play_style && <div><b>{p.play_style}</b><span>{hi ? 'बल्लेबाज़ी / गेंदबाज़ी' : 'Batting / bowling style'}</span></div>}
              </div>
            )}
            {bio.length > 0 && <div className="pp-bio">{bio.map((t, i) => <p key={i}>{t}</p>)}</div>}
          </div>
        </section>

        {photos.length > 0 && (
          <section className="pp-photos">
            <h2>{hi ? 'तस्वीरें' : 'Photos'}</h2>
            <PersonPhotos images={photos} />
          </section>
        )}
      </div>
    </main>
  );
}
