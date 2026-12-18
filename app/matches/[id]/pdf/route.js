import { supabaseServer } from '@/lib/supabase/server';
import { buildCricketPdf } from '@/lib/cricketPdf';

export const dynamic = 'force-dynamic';

// Cricket match report as a PDF: /matches/<id>/pdf?type=summary  or  ?type=detailed
const slug = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || 'team';
const IST = { timeZone: 'Asia/Kolkata' };

export async function GET(req, { params }) {
  const url = new URL(req.url);
  const kind = url.searchParams.get('type') === 'detailed' ? 'detailed' : 'summary';
  const sb = supabaseServer();
  const { data: m } = await sb.from('matches')
    .select('id,status,round_label,scheduled_at,venue,team_a_id,team_b_id,cr_overs,cr_players,cr_wide_run,cr_noball_run,toss_winner_team_id,cr_toss_choice,competitions(name),team_a:teams!matches_team_a_id_fkey(id,name),team_b:teams!matches_team_b_id_fkey(id,name)')
    .eq('id', params.id).maybeSingle();
  if (!m || !m.cr_overs) return new Response('Cricket match not found.', { status: 404 });
  const { data: balls } = await sb.from('cricket_balls').select('*').eq('match_id', m.id).order('innings').order('seq');
  if (!balls || balls.length === 0) return new Response('No balls have been scored in this match yet.', { status: 404 });

  const ids = [...new Set(balls.flatMap((b) => [b.striker_id, b.non_striker_id, b.bowler_id, b.out_player_id, b.fielder_id]).filter(Boolean).map(String))];
  const names = {};
  if (ids.length) {
    const { data: ps } = await sb.from('players').select('id,full_name').in('id', ids);
    for (const p of ps || []) names[String(p.id)] = p.full_name;
  }
  const teams = { [String(m.team_a.id)]: m.team_a, [String(m.team_b.id)]: m.team_b };
  const meta = {
    competition: m.competitions?.name || '',
    round: m.round_label || '',
    venue: m.venue || '',
    date: m.scheduled_at ? new Date(m.scheduled_at).toLocaleString('en-GB', { ...IST, dateStyle: 'medium', timeStyle: 'short' }) : '',
    generated: new Date().toLocaleDateString('en-GB', { ...IST, dateStyle: 'medium' }),
  };
  const pdf = buildCricketPdf({ match: m, teams, names, balls, meta, kind, host: url.host });
  return new Response(pdf, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="GZM-${slug(m.team_a.name)}-vs-${slug(m.team_b.name)}-${kind}.pdf"`,
      'Cache-Control': 'no-store',
    },
  });
}
