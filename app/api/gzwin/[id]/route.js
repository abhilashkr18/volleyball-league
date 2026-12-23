import { supabaseServer } from '@/lib/supabase/server';
import { matchState } from '@/lib/cricket';
import { winNow, winHistory } from '@/lib/gzWinChance';

export const dynamic = 'force-dynamic';
const J = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

export async function GET(_req, { params }) {
  const id = String(params.id || '');
  if (!/^[0-9a-zA-Z-]{1,40}$/.test(id)) return J({ ok: false }, 400);
  const sb = supabaseServer();
  const { data: m } = await sb.from('matches').select('*').eq('id', id).maybeSingle();
  if (!m) return J({ ok: false }, 404);
  const { data: tn } = await sb.from('teams').select('id,name,team_code').in('id', [m.team_a_id, m.team_b_id].filter(Boolean));
  const nameOf = (tid) => { const t = (tn || []).find((x) => String(x.id) === String(tid)); return t ? t.name : 'Team'; };
  const base = { ok: true, status: m.status, an: nameOf(m.team_a_id), bn: nameOf(m.team_b_id), ov: m.cr_overs || 0 };
  if (!m.cr_overs) return J({ ...base, na: true });
  const { data: balls } = await sb.from('cricket_balls').select('*').eq('match_id', id).order('innings').order('seq');
  const list = balls || [];
  const now = winNow(m, list);
  const hist = list.length ? winHistory(m, list) : [];
  const prev = hist.length > 6 ? hist[hist.length - 7].a : 50;
  let line = '';
  if (now.phase === 'chase') {
    const chaser = now.chaserIsA ? base.an : base.bn;
    line = now.need <= 0 ? `${chaser} ne target pura kar liya!` : `${chaser} ko ${now.ballsLeft} gend me ${now.need} run chahiye (${now.wk} wicket gir chuke)`;
  } else if (now.phase === 'first') {
    line = `${now.firstIsA ? base.an : base.bn} ${now.runs}/${now.wk} (${now.overs} over), pehli pari chal rahi hai`;
  } else if (now.phase === 'done') {
    line = now.tie ? 'Match tie!' : 'Match khatam';
  } else line = 'Match abhi shuru nahi hua';
  return J({ ...base, ...now, line, hist, delta: now.a - prev });
}
