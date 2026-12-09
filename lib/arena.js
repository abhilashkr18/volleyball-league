// Shared data for GZ Arena: one compact record per registered player, with a rating and a card rarity.
const ICON = { Cricket: '🏏', Volleyball: '🏐', Football: '⚽', Badminton: '🏸', Kabaddi: '🤼' };
const n = (v) => { const x = Number(v); return Number.isFinite(x) ? x : 0; };
const L = (v) => Math.log10(1 + Math.max(0, v));

export async function getArenaPlayers(sb) {
  const [{ data: pl }, { data: car }, { data: sq }] = await Promise.all([
    sb.from('players').select('player_code,full_name,photo_url,player_sports(sports(name))').order('player_code'),
    sb.from('player_career').select('player_code,stats,other,archive,card'),
    sb.from('kpl_squad').select('player_code,season'),
  ]);
  const cm = {}; (car || []).forEach((c) => { cm[c.player_code] = c; });
  const kseas = {}; (sq || []).forEach((r) => { if (r.player_code) (kseas[r.player_code] = kseas[r.player_code] || new Set()).add(r.season); });

  const rows = (pl || []).map((p) => {
    const c = cm[p.player_code] || {};
    const st = c.stats || {}, a = c.archive || {}, fb = c.other?.Football || {}, vb = c.other?.Volleyball || {};
    const sports = [...new Set([...(n(st.Matches) > 0 || c.archive ? ['Cricket'] : []), ...(p.player_sports || []).map((s) => s.sports?.name), ...(c.other?.Football ? ['Football'] : []), ...(c.other?.Volleyball ? ['Volleyball'] : [])])].filter(Boolean);
    const matches = Math.max(n(st.Matches), n(a.matches)) + n(fb.Matches) + n(vb.Matches);
    const runs = Math.max(n(st.Runs), n(a.runs));
    const wkts = Math.max(n(st.Wickets), n(a.wkts));
    const goals = n(fb.Goals), assists = n(fb.Assists), vbw = n(vb.Wins);
    const potm = n(a.potm) + n(fb['Man of the Match']) + n(vb['Player of Match']);
    const kpl = kseas[p.player_code]?.size || 0;
    const score = 8 * L(matches) + 6 * L(runs) + 8 * L(wkts) + 7 * L(goals) + 5 * L(assists) + 6 * L(potm) + 3 * L(vbw) + 5 * kpl;
    const cand = [['RUNS', runs], ['WKTS', wkts], ['GOALS', goals], ['ASSISTS', assists], ['VB WINS', vbw], ['MOM', potm], ['KPL', kpl]].filter((x) => x[1] > 0).sort((x, y) => L(y[1]) - L(x[1]));
    const stats = [['MAT', matches], ...cand.slice(0, 2)].filter((x) => x[1] > 0).map(([k, v]) => [k, v >= 10000 ? `${Math.round(v / 1000)}K` : v >= 1000 ? v.toLocaleString('en-IN') : String(v)]);
    return { code: p.player_code, name: p.full_name, photo: p.photo_url || c.card?.photo || '', sports, icons: sports.map((s) => ICON[s]).filter(Boolean).join(' '), stats, score };
  });
  const sorted = rows.slice().sort((a, b) => a.score - b.score);
  const total = sorted.length;
  sorted.forEach((r, i) => {
    const pct = total > 1 ? i / (total - 1) : 1;
    r.rating = r.score <= 0 ? 55 : 60 + Math.round(39 * pct);
    r.rar = r.score <= 0 ? 'bronze' : pct >= 0.94 ? 'icon' : pct >= 0.75 ? 'gold' : pct >= 0.4 ? 'silver' : 'bronze';
    delete r.score;
  });
  return rows.sort((a, b) => b.rating - a.rating || a.name.localeCompare(b.name));
}
