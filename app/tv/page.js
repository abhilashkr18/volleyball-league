import { supabaseServer } from '@/lib/supabase/server';
import { fetchFeed } from '@/lib/khabar';
import TvScreen from '@/components/TvScreen';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Ground Zero Muri TV', description: 'Live scores, commentary and news for the big screen.' };

const T = 'id,name,team_code,logo_url';
const SEL = `id,round_label,scheduled_at,venue,best_of,status,winner_team_id,cr_overs,cr_players,cr_wide_run,cr_noball_run,cr_xi_a,cr_xi_b,toss_winner_team_id,cr_toss_choice,competitions(id,name,sports(name)),team_a:teams!matches_team_a_id_fkey(${T}),team_b:teams!matches_team_b_id_fkey(${T})`;

async function rows(q) { try { const { data } = await q; return data || []; } catch { return []; } }

export default async function TvPage() {
  const sb = supabaseServer();
  const live = await rows(sb.from('matches').select(SEL).eq('status', 'live').order('scheduled_at', { ascending: false }).limit(4));
  const featured = live.find((m) => m.cr_overs && m.team_a && m.team_b) || live.find((m) => m.team_a && m.team_b) || null;
  const [upcoming, recent, feed] = await Promise.all([
    rows(sb.from('matches').select(SEL).not('status', 'in', '("live","completed")').gte('scheduled_at', new Date(Date.now() - 12 * 3600 * 1000).toISOString()).order('scheduled_at').limit(5)),
    rows(sb.from('matches').select(SEL).eq('status', 'completed').order('scheduled_at', { ascending: false }).limit(5)),
    fetchFeed(sb).catch(() => []),
  ]);
  let balls = []; let names = {}; let sets = [];
  if (featured?.cr_overs) {
    balls = await rows(sb.from('cricket_balls').select('*').eq('match_id', featured.id).order('innings').order('seq'));
    const regs = await rows(sb.from('competition_players').select('team_id,players(id,full_name)').in('team_id', [featured.team_a.id, featured.team_b.id]));
    regs.forEach((r) => { if (r.players) names[String(r.players.id)] = r.players.full_name; });
    const xi = [...(featured.cr_xi_a || []), ...(featured.cr_xi_b || [])].map(String).filter((id) => !names[id]);
    if (xi.length) (await rows(sb.from('players').select('id,full_name').in('id', xi))).forEach((p) => { names[String(p.id)] = p.full_name; });
  } else if (featured) {
    sets = await rows(sb.from('match_sets').select('set_number,points_a,points_b,completed').eq('match_id', featured.id).order('set_number'));
  }
  const ids = recent.filter((m) => !m.cr_overs).map((m) => m.id);
  const rs = ids.length ? await rows(sb.from('match_sets').select('match_id,set_number,points_a,points_b').in('match_id', ids).order('set_number')) : [];
  const recentSets = {};
  rs.forEach((s) => { (recentSets[s.match_id] ||= []).push(`${s.points_a}-${s.points_b}`); });
  const auc = (await rows(sb.from('gz_auctions').select('competition_id,status').eq('status', 'live').limit(1)))[0] || null;
  // slim stories for the screen
  const stories = feed.slice(0, 14).map((p) => ({
    key: p.key, kind: p.kind, image: p.image, sport: p.sport,
    headline: p.headline, summary: p.summary, hero: { name: p.hero.name, line: p.hero.line }, date: p.dateLabel,
  }));
  const { data: news } = await sb.from('news').select('title').order('created_at', { ascending: false }).limit(6).then((r) => r, () => ({ data: [] }));
  const slim = (m) => ({ id: m.id, comp: m.competitions?.name || '', sport: m.competitions?.sports?.name || '', round: m.round_label, at: m.scheduled_at, status: m.status, winner: m.winner_team_id, a: m.team_a, b: m.team_b, cricket: !!m.cr_overs });
  return (
    <TvScreen
      match={featured} initialBalls={balls} names={names} initialSets={sets}
      upcoming={upcoming.filter((m) => m.team_a && m.team_b).map(slim)} recent={recent.filter((m) => m.team_a && m.team_b).map((m) => ({ ...slim(m), sets: recentSets[m.id] || [] }))}
      stories={stories} ticker={(news || []).map((n) => n.title)} auction={auc ? { id: auc.competition_id } : null}
    />
  );
}
