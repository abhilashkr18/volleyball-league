// Kasigoda Khabar: builds the newspaper feed.
// 1) Stories are created automatically from the site's own data (KPL, events, volleyball archive, matches, auctions, trophies, awards).
// 2) A row in gz_times_posts with the same source_key overrides any field the admin edited.
// 3) Rows with manual = true are stories the admin wrote by hand.
import { computeStats } from '@/lib/kplStats';
import { matchState } from '@/lib/cricket';
import { hiForEvent } from '@/lib/khabarHindi';

export const KINDS = {
  tournament: { en: 'Tournament', hi: 'टूर्नामेंट', icon: '🏆' },
  match: { en: 'Match report', hi: 'मैच रिपोर्ट', icon: '📰' },
  record: { en: 'Record', hi: 'रिकॉर्ड', icon: '⭐' },
  milestone: { en: 'Milestone', hi: 'मील का पत्थर', icon: '🚩' },
  community: { en: 'Community', hi: 'गाँव की बात', icon: '🤝' },
  archive: { en: 'From the archive', hi: 'पुराने पन्नों से', icon: '📖' },
  auction: { en: 'Auction', hi: 'नीलामी', icon: '🔨' },
  award: { en: 'Award', hi: 'सम्मान', icon: '🏅' },
  feature: { en: 'Feature', hi: 'ख़ास', icon: '✨' },
};
export const SPORTS = {
  cricket: { en: 'Cricket', hi: 'क्रिकेट' },
  football: { en: 'Football', hi: 'फ़ुटबॉल' },
  volleyball: { en: 'Volleyball', hi: 'वॉलीबॉल' },
  badminton: { en: 'Badminton', hi: 'बैडमिंटन' },
};
export const kindOf = (k) => KINDS[k] || KINDS.feature;

const inr = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');
const iso = (d) => (d ? String(d).slice(0, 10) : null);
const sportSlug = (s) => { const x = String(s || '').toLowerCase(); return SPORTS[x] ? x : (Object.keys(SPORTS).find((k) => x.includes(k)) || ''); };
const RECON = 'Reconstructed from member recollections and known match formats. Not an original scorebook entry.';
const RECON_HI = 'सदस्यों की यादों और खेल के प्रारूप के आधार पर दोबारा तैयार किया गया। यह मूल स्कोरबुक की प्रविष्टि नहीं है।';

export function fmtDate(d, lang = 'en') {
  if (!d) return '';
  const x = new Date(`${String(d).slice(0, 10)}T00:00:00+05:30`);
  if (Number.isNaN(x.getTime())) return '';
  return x.toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric' });
}

// one story in the shape every page uses
function post(o) {
  const two = (v) => ({ en: (v && v[0]) || '', hi: (v && v[1]) || '' });
  return {
    key: o.key, kind: o.kind || 'feature', sport: o.sport || '', date: iso(o.date), dateLabel: two(o.label),
    headline: two(o.h), summary: two(o.s), body: two(o.b),
    hero: o.hero ? { name: o.hero.name || '', code: o.hero.code || '', line: two(o.hero.line) } : { name: '', code: '', line: two() },
    facts: o.facts || [], image: o.image || '', gallery: o.gallery || [], href: o.href || '', note: two(o.note),
    extra: o.extra || null, pinned: false, hidden: false, manual: false, edited: false,
  };
}

async function safe(fn) { try { return await fn(); } catch { return []; } }
async function all(q) { const { data } = await q; return data || []; }

// ------------------------------------------------------------------ KPL
async function kplPosts(sb, codeOf) {
  const [seasons, teams, squad, matches] = await Promise.all([
    all(sb.from('kpl_seasons').select('*').order('season')),
    all(sb.from('kpl_teams').select('*').order('pos')),
    all(sb.from('kpl_squad').select('season,team,player_name,player_code,price_k,is_owner')),
    all(sb.from('kpl_matches').select('season,no,stage,match_date,team_a,team_b,toss,result,winner,pom,pom_code,innings').order('season').order('no')),
  ]);
  const out = [];
  for (const s of seasons) {
    const n = s.season;
    const ms = matches.filter((m) => m.season === n);
    const ts = teams.filter((t) => t.season === n);
    const teamOf = {};
    squad.filter((q) => q.season === n).forEach((q) => { teamOf[q.player_name] = q.team; });
    const st = computeStats(ms, teamOf);
    const final = ms.find((m) => m.stage === 'Final');
    const champ = ts.find((t) => t.name === s.champion);
    const end = iso(s.end_date || s.start_date || final?.match_date);
    const topRun = st.runs[0];
    const topWk = st.wickets[0];
    const heroFinal = final?.pom ? { name: final.pom.replace(/\s*Impact\s*$/i, ''), code: final.pom_code || codeOf(final.pom) } : null;

    if (s.champion) {
      const B = [[], []];
      const add = (en, hi) => { B[0].push(en); B[1].push(hi || en); };
      if (s.start_date) add(`Season ${n} of the Kasigoda Premier League ran from ${fmtDate(s.start_date)} to ${fmtDate(s.end_date || s.start_date)}${s.overs ? `, ${s.overs} overs a side` : ''}${s.players_per_side ? ` and ${s.players_per_side} players a side` : ''}.`,
        `कासीगोड़ा प्रीमियर लीग का सीज़न ${n} (${fmtDate(s.start_date, 'hi')} से ${fmtDate(s.end_date || s.start_date, 'hi')} तक) खेला गया${s.overs ? `, हर टीम ${s.overs} ओवर` : ''}${s.players_per_side ? ` और ${s.players_per_side} खिलाड़ी प्रति टीम` : ''}।`);
      if (final) add(`In the final on ${fmtDate(final.match_date)}, ${final.result}.`, `${fmtDate(final.match_date, 'hi')} को खेले गए फ़ाइनल में: ${final.result}।`);
      if (champ?.owner_name) add(`${s.champion} were led by captain and owner ${champ.owner_name}.`, `${s.champion} की कमान कप्तान और मालिक ${champ.owner_name} के हाथ में रही।`);
      if (topRun && topWk) add(`${topRun.n} topped the run charts with ${topRun.runs} runs, while ${topWk.n} led the wicket-takers with ${topWk.wk}.`, `${topRun.n} ने ${topRun.runs} रन बनाकर रन चार्ट में पहला स्थान पाया और ${topWk.n} ${topWk.wk} विकेट लेकर गेंदबाज़ों में सबसे आगे रहे।`);
      if (ms.length) add(`The season produced ${st.totals.sixes} sixes and ${st.totals.fours} fours across ${ms.length} matches.`, `${ms.length} मैचों में ${st.totals.sixes} छक्के और ${st.totals.fours} चौके लगे।`);
      if (s.notes) add(String(s.notes));
      out.push(post({
        key: `kpl-s${n}`, kind: 'tournament', sport: 'cricket', date: end, label: [String(end ? end.slice(0, 4) : `KPL ${n}`), String(end ? end.slice(0, 4) : `KPL ${n}`)],
        h: [`KPL SEASON ${n} | ${String(s.champion).toUpperCase()} LIFT THE TROPHY 🏆`, `KPL सीज़न ${n} | ${s.champion} ने उठाई ट्रॉफ़ी 🏆`],
        s: [`${s.champion} are the KPL ${n} champions${s.runner_up ? `, with ${s.runner_up} the runners-up` : ''}.`, `${s.champion} बने KPL ${n} के चैंपियन${s.runner_up ? `, उपविजेता रहे ${s.runner_up}` : ''}।`],
        b: [B[0].join('\n\n'), B[1].join('\n\n')],
        hero: heroFinal ? { ...heroFinal, line: ['Player of the Match in the final', 'फ़ाइनल के मैन ऑफ़ द मैच'] } : (topRun ? { name: topRun.n, code: topRun.c, line: [`Top run-scorer, ${topRun.runs} runs`, `सबसे ज़्यादा रन, ${topRun.runs}`] } : null),
        facts: [
          { label: 'Champion', value: s.champion }, ...(s.runner_up ? [{ label: 'Runner-up', value: s.runner_up }] : []),
          ...(ms.length ? [{ label: 'Matches', value: String(ms.length) }, { label: 'Sixes', value: String(st.totals.sixes) }] : []),
          ...(s.format ? [{ label: 'Format', value: s.format }] : []),
        ],
        href: `/kpl?s=${n}`,
        extra: { type: 'kpl', season: n, teams: ts.map((t) => ({ name: t.name, played: t.played, won: t.won, lost: t.lost, points: t.points, nrr: t.nrr })),
          bat: st.runs.slice(0, 5).map((p) => ({ n: p.n, c: p.c, v: `${p.runs} runs` })), bowl: st.wickets.slice(0, 5).map((p) => ({ n: p.n, c: p.c, v: `${p.wk} wkts` })) },
      }));
    } else if (s.notes) {
      out.push(post({
        key: `kpl-s${n}`, kind: 'tournament', sport: 'cricket', date: end || (/(20\d\d)/.exec(s.notes) ? `${/(20\d\d)/.exec(s.notes)[1]}-06-30` : null),
        label: [(/(20\d\d)/.exec(s.notes) || [])[1] || `KPL ${n}`, (/(20\d\d)/.exec(s.notes) || [])[1] || `KPL ${n}`],
        h: [`KPL SEASON ${n} | ${/cancel/i.test(s.notes) ? 'THE SEASON IS CALLED OFF' : 'SEASON NOTES'}`, `KPL सीज़न ${n} | ${/cancel/i.test(s.notes) ? 'सीज़न रद्द' : 'सीज़न की जानकारी'}`],
        s: [String(s.notes).slice(0, 160), String(s.notes).slice(0, 160)], b: [String(s.notes), String(s.notes)], href: `/kpl?s=${n}`,
        facts: [{ label: 'Season', value: `KPL ${n}` }],
      }));
    }
    if (topRun && topWk && s.champion) {
      out.push(post({
        key: `kpl-s${n}-caps`, kind: 'record', sport: 'cricket', date: end, label: [`KPL ${n}`, `KPL ${n}`],
        h: [`KPL ${n} | ORANGE CAP ${topRun.n.toUpperCase()} (${topRun.runs}) · PURPLE CAP ${topWk.n.toUpperCase()} (${topWk.wk})`, `KPL ${n} | ऑरेंज कैप ${topRun.n} (${topRun.runs}) · पर्पल कैप ${topWk.n} (${topWk.wk})`],
        s: [`${topRun.n} scored the most runs and ${topWk.n} took the most wickets in KPL ${n}.`, `KPL ${n} में सबसे ज़्यादा रन ${topRun.n} ने और सबसे ज़्यादा विकेट ${topWk.n} ने लिए।`],
        b: [`${topRun.n} (${topRun.team || 'KPL'}) finished the season with ${topRun.runs} runs from ${topRun.inns} innings, a high score of ${topRun.hs}${topRun.hsNo ? '*' : ''} and a strike rate of ${topRun.sr.toFixed(1)}.\n\n${topWk.n} (${topWk.team || 'KPL'}) took ${topWk.wk} wickets at an economy of ${topWk.econ.toFixed(2)}, with a best of ${topWk.bestW}/${topWk.bestR}.`,
          `${topRun.n} (${topRun.team || 'KPL'}) ने ${topRun.inns} पारियों में ${topRun.runs} रन बनाए, सर्वोच्च स्कोर ${topRun.hs}${topRun.hsNo ? '*' : ''} और स्ट्राइक रेट ${topRun.sr.toFixed(1)} रहा।\n\n${topWk.n} (${topWk.team || 'KPL'}) ने ${topWk.wk} विकेट लिए, इकॉनमी ${topWk.econ.toFixed(2)} और सर्वश्रेष्ठ गेंदबाज़ी ${topWk.bestW}/${topWk.bestR}।`],
        hero: { name: topRun.n, code: topRun.c, line: [`Orange cap, ${topRun.runs} runs`, `ऑरेंज कैप, ${topRun.runs} रन`] },
        facts: [{ label: 'Orange cap', value: `${topRun.n} · ${topRun.runs} runs` }, { label: 'Purple cap', value: `${topWk.n} · ${topWk.wk} wickets` }],
        href: `/kpl?s=${n}`, extra: { type: 'kpl', season: n, teams: [], bat: st.runs.slice(0, 5).map((p) => ({ n: p.n, c: p.c, v: `${p.runs} runs` })), bowl: st.wickets.slice(0, 5).map((p) => ({ n: p.n, c: p.c, v: `${p.wk} wkts` })) },
      }));
    }
    if (final) {
      const tot = (final.innings || []).map((i) => `${i.team} ${i.runs}/${i.wkts} (${i.overs} ov)`);
      out.push(post({
        key: `kpl-s${n}-final`, kind: 'match', sport: 'cricket', date: final.match_date || end, label: [`KPL ${n} Final`, `KPL ${n} फ़ाइनल`],
        h: [`KPL ${n} FINAL | ${String(final.winner || s.champion || 'THE CHAMPIONS').toUpperCase()} WIN THE BIG ONE`, `KPL ${n} फ़ाइनल | ${final.winner || s.champion || 'चैंपियन'} ने जीता बड़ा मुक़ाबला`],
        s: [`${final.team_a} vs ${final.team_b}: ${final.result}.`, `${final.team_a} बनाम ${final.team_b}: ${final.result}।`],
        b: [`${tot.join('\n')}\n\n${final.result}.${final.toss ? `\n\nToss: ${final.toss}.` : ''}`, `${tot.join('\n')}\n\n${final.result}।${final.toss ? `\n\nटॉस: ${final.toss}।` : ''}`],
        hero: heroFinal ? { ...heroFinal, line: ['Player of the Match', 'मैन ऑफ़ द मैच'] } : null,
        facts: [{ label: 'Match', value: `${final.team_a} vs ${final.team_b}` }, ...tot.map((t, i) => ({ label: `Innings ${i + 1}`, value: t })), ...(final.pom ? [{ label: 'Player of the Match', value: final.pom }] : [])],
        href: `/kpl?s=${n}`,
      }));
    }
  }
  return out;
}

// ------------------------------------------------------------------ events (history + archive highlights)
async function eventPosts(sb, codeOf, kplSeasons) {
  const evs = await all(sb.from('events').select('id,title,description,venue,starts_at,image_url,sports(name)').order('starts_at'));
  let pages = {};
  try { const { data } = await sb.from('gz_event_pages').select('event_id,kind,date_label,body,facts,archive_no,note'); (data || []).forEach((p) => { pages[String(p.event_id)] = p; }); } catch {}
  const now = Date.now();
  const out = [];
  for (const e of evs) {
    if (new Date(e.starts_at).getTime() > now) continue;
    const m = /^KPL SEASON (\d+)/i.exec(e.title);
    if (m && kplSeasons.has(Number(m[1]))) continue; // the KPL story already covers it
    const p = pages[String(e.id)] || {};
    const hi = hiForEvent(e.title);
    const facts = Array.isArray(p.facts) ? p.facts : [];
    const who = facts.find((f) => f.label === 'Batter' || f.label === 'Bowler' || f.label === 'Player');
    const sc = /^(.+?) scored (\d+)(?: off (\d+) balls)? for (.+)\.$/.exec(e.description || '');
    const bw = /^(.+?) took (\d+) wickets? for (\d+) runs? for (.+)\.$/.exec(e.description || '');
    let summaryHi = hi?.s || '';
    if (!summaryHi && sc) summaryHi = `${sc[4]} के लिए ${sc[1]} ने ${sc[3] ? `${sc[3]} गेंदों में ` : ''}${sc[2]} रन बनाए।`;
    if (!summaryHi && bw) summaryHi = `${bw[4]} के लिए ${bw[1]} ने ${bw[3]} रन देकर ${bw[2]} विकेट लिए।`;
    const arch = p.kind === 'archive';
    const key = `ev-${e.id}`;
    const sp = sportSlug(e.sports?.name);
    out.push(post({
      key, kind: p.kind || 'milestone', sport: sp, date: e.starts_at, label: [p.date_label || fmtDate(e.starts_at), p.date_label || fmtDate(e.starts_at, 'hi')],
      h: [e.title, hi?.h || e.title], s: [e.description, summaryHi || e.description], b: [p.body || e.description, hi?.b || p.body || e.description],
      hero: who ? { name: who.value, code: codeOf(who.value), line: [who.label === 'Bowler' ? 'Best bowling figures' : 'Top innings', who.label === 'Bowler' ? 'सर्वश्रेष्ठ गेंदबाज़ी' : 'शानदार पारी'] } : null,
      facts, image: e.image_url, href: `/events/${e.id}`, note: p.note ? [p.note, arch ? RECON_HI : p.note] : (arch ? [RECON, RECON_HI] : null),
      extra: p.archive_no ? { type: 'archive', no: p.archive_no } : null,
    }));
  }
  return out;
}

// ------------------------------------------------------------------ volleyball archive (reconstructed estimates)
async function volleyballPosts(sb, codeOf) {
  const rows = [];
  for (let from = 0; from < 5000; from += 1000) {
    const { data } = await sb.from('volleyball_matches').select('no,match_date,sets,winner,pom').order('no').range(from, from + 999);
    if (!data || !data.length) break;
    rows.push(...data);
    if (data.length < 1000) break;
  }
  if (!rows.length) return [];
  const mg = (m) => Math.abs((m.sets || []).reduce((a, s) => a + (s[0] - s[1]), 0));
  const tot = (m) => (m.sets || []).reduce((a, s) => a + s[0] + s[1], 0);
  const setsTxt = (m) => (m.sets || []).map((s) => `${s[0]}-${s[1]}`).join(', ');
  const base = (m, key, h, s, extra = {}) => post({
    key, kind: 'archive', sport: 'volleyball', date: m.match_date, label: [fmtDate(m.match_date), fmtDate(m.match_date, 'hi')], h, s,
    b: [`${s[0]}\n\nSets: ${setsTxt(m)}. ${m.winner} won${m.pom ? `, with ${m.pom} as Player of the Match` : ''}.`, `${s[1]}\n\nसेट: ${setsTxt(m)}। ${m.winner} जीता${m.pom ? `, मैन ऑफ़ द मैच रहे ${m.pom}` : ''}।`],
    hero: m.pom ? { name: m.pom, code: codeOf(m.pom), line: ['Player of the Match', 'मैन ऑफ़ द मैच'] } : null,
    facts: [{ label: 'Match', value: `#${m.no}` }, { label: 'Sets', value: setsTxt(m) }, { label: 'Winner', value: m.winner }, ...(m.pom ? [{ label: 'Player of the Match', value: m.pom }] : [])],
    href: `/volleyball-archive/${m.no}`, note: [RECON, RECON_HI], ...extra,
  });
  const out = [];
  const first = rows[0];
  out.push(base(first, 'vb-first', [`VOLLEYBALL ARCHIVE | MATCH #${first.no} OPENS THE BOOK 🏐`, `वॉलीबॉल आर्काइव | मैच #${first.no} से खुला इतिहास 🏐`],
    [`The first match in the volleyball archive, played on ${fmtDate(first.match_date)}.`, `वॉलीबॉल आर्काइव का पहला मैच, ${fmtDate(first.match_date, 'hi')} को खेला गया।`]));
  const three = rows.filter((m) => (m.sets || []).length >= 3);
  if (three.length) {
    const dm = (m) => { const l = m.sets[m.sets.length - 1]; return Math.abs(l[0] - l[1]); };
    const c = three.filter((m) => dm(m) > 0).reduce((a, m) => (!a || dm(m) < dm(a) ? m : a), null);
    if (c) out.push(base(c, 'vb-close', [`MATCH #${c.no} | A ${c.sets.length}-SET THRILLER, DECIDER WON BY ${dm(c)} POINT${dm(c) === 1 ? '' : 'S'} 😮`, `मैच #${c.no} | ${c.sets.length} सेट का रोमांच, निर्णायक सेट सिर्फ़ ${dm(c)} अंक से जीता 😮`],
      [`The tightest finish in the archive: the deciding set was settled by just ${dm(c)} point${dm(c) === 1 ? '' : 's'}.`, `आर्काइव का सबसे कड़ा अंत: निर्णायक सेट का फ़ैसला सिर्फ़ ${dm(c)} अंक से हुआ।`]));
  }
  const big = rows.reduce((a, m) => (mg(m) > mg(a) ? m : a));
  out.push(base(big, 'vb-big', [`MATCH #${big.no} | THE BIGGEST WIN IN THE VOLLEYBALL ARCHIVE 🔥`, `मैच #${big.no} | वॉलीबॉल आर्काइव की सबसे बड़ी जीत 🔥`],
    [`${big.winner} won by a points margin of ${mg(big)} across the sets, the widest in the archive.`, `${big.winner} ने सेटों में ${mg(big)} अंक के अंतर से जीत पाई, जो आर्काइव में सबसे बड़ा है।`]));
  const long = rows.reduce((a, m) => (tot(m) > tot(a) ? m : a));
  out.push(base(long, 'vb-long', [`MATCH #${long.no} | THE LONGEST BATTLE, ${tot(long)} POINTS PLAYED ⏱️`, `मैच #${long.no} | सबसे लंबी लड़ाई, कुल ${tot(long)} अंक ⏱️`],
    [`The most points ever played in one match in the archive: ${tot(long)} across ${long.sets.length} sets.`, `आर्काइव के एक मैच में खेले गए सबसे ज़्यादा अंक: ${long.sets.length} सेट में कुल ${tot(long)}।`]));
  const pc = {};
  rows.forEach((m) => { if (m.pom) pc[m.pom] = (pc[m.pom] || 0) + 1; });
  const top = Object.entries(pc).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 5);
  const last = rows[rows.length - 1];
  if (top.length) {
    out.push(post({
      key: 'vb-pom', kind: 'record', sport: 'volleyball', date: last.match_date, label: ['Volleyball archive', 'वॉलीबॉल आर्काइव'],
      h: [`VOLLEYBALL | ${top[0][0].toUpperCase()} LEADS THE PLAYER OF THE MATCH TABLE 🏅`, `वॉलीबॉल | मैन ऑफ़ द मैच तालिका में ${top[0][0]} सबसे आगे 🏅`],
      s: [`${top[0][0]} has ${top[0][1]} Player of the Match awards in ${rows.length} archive matches.`, `${rows.length} आर्काइव मैचों में ${top[0][0]} के नाम ${top[0][1]} मैन ऑफ़ द मैच हैं।`],
      b: [`Most Player of the Match awards in the volleyball archive: ${top.map(([n, c]) => `${n} (${c})`).join(', ')}.`, `वॉलीबॉल आर्काइव में सबसे ज़्यादा मैन ऑफ़ द मैच: ${top.map(([n, c]) => `${n} (${c})`).join(', ')}।`],
      hero: { name: top[0][0], code: codeOf(top[0][0]), line: [`${top[0][1]} Player of the Match awards`, `${top[0][1]} मैन ऑफ़ द मैच`] },
      facts: top.map(([n, c]) => ({ label: n, value: `${c} awards` })), href: '/volleyball-archive', note: [RECON, RECON_HI],
    }));
  }
  const yc = {};
  rows.forEach((m) => { const y = String(m.match_date).slice(0, 4); yc[y] = (yc[y] || 0) + 1; });
  const by = Object.entries(yc).sort((a, b) => b[1] - a[1])[0];
  if (by) out.push(post({
    key: 'vb-year', kind: 'archive', sport: 'volleyball', date: `${by[0]}-12-31`, label: [by[0], by[0]],
    h: [`VOLLEYBALL ARCHIVE | ${by[0]} WAS THE BUSIEST YEAR, ${by[1]} MATCHES 🏐`, `वॉलीबॉल आर्काइव | ${by[0]} सबसे व्यस्त साल, ${by[1]} मैच 🏐`],
    s: [`Out of ${rows.length} matches in the archive, ${by[1]} were played in ${by[0]}.`, `आर्काइव के ${rows.length} मैचों में से ${by[1]} अकेले ${by[0]} में खेले गए।`],
    b: [`The volleyball archive holds ${rows.length} matches. The busiest year was ${by[0]} with ${by[1]} matches.`, `वॉलीबॉल आर्काइव में ${rows.length} मैच दर्ज हैं। सबसे व्यस्त साल ${by[0]} रहा, जिसमें ${by[1]} मैच खेले गए।`],
    facts: [{ label: 'Matches', value: String(rows.length) }, { label: 'Year', value: by[0] }], href: '/volleyball-archive', note: [RECON, RECON_HI],
  }));
  return out;
}

// ------------------------------------------------------------------ matches recorded on the site (volleyball, cricket, others)
async function matchPosts(sb) {
  const ms = await all(sb.from('matches')
    .select('id,round_label,scheduled_at,ended_at,status,winner_team_id,cr_overs,cr_players,cr_wide_run,cr_noball_run,competitions(id,name,sports(name,slug)),team_a:teams!matches_team_a_id_fkey(id,name),team_b:teams!matches_team_b_id_fkey(id,name)')
    .eq('status', 'completed').order('scheduled_at', { ascending: false }).limit(80));
  if (!ms.length) return [];
  const ids = ms.map((m) => m.id);
  const sets = await all(sb.from('match_sets').select('match_id,set_number,points_a,points_b').in('match_id', ids).order('set_number'));
  const cids = ms.filter((m) => m.cr_overs).map((m) => m.id);
  const balls = [];
  for (let from = 0; cids.length && from < 12000; from += 1000) {
    const { data } = await sb.from('cricket_balls').select('*').in('match_id', cids).order('match_id').order('innings').order('seq').range(from, from + 999);
    if (!data || !data.length) break;
    balls.push(...data);
    if (data.length < 1000) break;
  }
  const out = [];
  for (const m of ms) {
    if (!m.team_a || !m.team_b) continue;
    const comp = m.competitions?.name || 'Match';
    const sp = sportSlug(m.competitions?.sports?.slug || m.competitions?.sports?.name) || (m.cr_overs ? 'cricket' : '');
    const A = m.team_a.name; const B = m.team_b.name;
    let winner = m.winner_team_id === m.team_a.id ? A : m.winner_team_id === m.team_b.id ? B : '';
    let score = ''; let scoreHi = ''; const facts = [{ label: 'Competition', value: comp }, { label: 'Match', value: `${A} vs ${B}` }];
    if (m.cr_overs) {
      const st = matchState(m, balls.filter((b) => b.match_id === m.id));
      const i1 = st.innings1; const i2 = st.innings2;
      const nm = (id) => (id === m.team_a.id ? A : id === m.team_b.id ? B : '');
      if (i1) { facts.push({ label: 'Innings 1', value: `${nm(i1.batting_team_id) || A} ${i1.runs}/${i1.wickets}` }); }
      if (i2) { facts.push({ label: 'Innings 2', value: `${nm(i2.batting_team_id) || B} ${i2.runs}/${i2.wickets}` }); }
      if (st.result?.winner) {
        winner = nm(st.result.winner) || winner;
        score = `${winner} won by ${st.result.margin} ${st.result.by === 'runs' ? `run${st.result.margin === 1 ? '' : 's'}` : `wicket${st.result.margin === 1 ? '' : 's'}`}`;
        scoreHi = `${winner} ने ${st.result.margin} ${st.result.by === 'runs' ? 'रन' : 'विकेट'} से जीत पाई`;
      } else if (st.result?.by === 'tie') { score = 'Match tied'; scoreHi = 'मैच टाई रहा'; }
    } else {
      const mine = sets.filter((s) => s.match_id === m.id);
      if (mine.length) {
        const txt = mine.map((s) => `${s.points_a}-${s.points_b}`).join(', ');
        facts.push({ label: 'Sets', value: txt }); score = `Sets: ${txt}`; scoreHi = `सेट: ${txt}`;
      }
    }
    const day = iso(m.ended_at || m.scheduled_at);
    out.push(post({
      key: `m-${m.id}`, kind: 'match', sport: sp, date: day, label: [fmtDate(day), fmtDate(day, 'hi')],
      h: [winner ? `${comp.toUpperCase()} | ${winner.toUpperCase()} BEAT ${(winner === A ? B : A).toUpperCase()}` : `${comp.toUpperCase()} | ${A.toUpperCase()} VS ${B.toUpperCase()}`,
        winner ? `${comp} | ${winner} ने ${winner === A ? B : A} को हराया` : `${comp} | ${A} बनाम ${B}`],
      s: [[m.round_label, score].filter(Boolean).join(' · ') || `${A} vs ${B}`, [m.round_label, scoreHi].filter(Boolean).join(' · ') || `${A} बनाम ${B}`],
      b: [`${A} vs ${B}${m.round_label ? ` (${m.round_label})` : ''} in ${comp}. ${score}${score ? '.' : ''}`, `${comp} में ${A} बनाम ${B}${m.round_label ? ` (${m.round_label})` : ''}। ${scoreHi}${scoreHi ? '।' : ''}`],
      facts: winner ? [...facts, { label: 'Winner', value: winner }] : facts, href: `/matches/${m.id}`,
    }));
  }
  return out;
}

// ------------------------------------------------------------------ auctions
async function auctionPosts(sb) {
  const as = await all(sb.from('gz_auctions').select('*').eq('status', 'completed'));
  const out = [];
  for (const a of as) {
    const { data: comp } = await sb.from('competitions').select('id,name,sports(name,slug)').eq('id', a.competition_id).maybeSingle();
    const lots = await all(sb.from('gz_auction_lots').select('sold_price,status,is_foreign,foreign_name,players(full_name,player_code),sold_team:teams!gz_auction_lots_sold_team_fkey(name)').eq('auction_id', a.id).eq('status', 'sold'));
    if (!lots.length) continue;
    const nm = (l) => l.players?.full_name || l.foreign_name || 'Player';
    const sorted = [...lots].sort((x, y) => (y.sold_price || 0) - (x.sold_price || 0));
    const top = sorted[0];
    const total = lots.reduce((s, l) => s + (l.sold_price || 0), 0);
    const cn = comp?.name || 'Auction';
    const day = iso(a.updated_at || a.created_at);
    out.push(post({
      key: `auc-${a.competition_id}`, kind: 'auction', sport: sportSlug(comp?.sports?.slug || comp?.sports?.name), date: day, label: [fmtDate(day), fmtDate(day, 'hi')],
      h: [`AUCTION NIGHT | ${cn.toUpperCase()} | ${nm(top).toUpperCase()} GOES FOR ${inr(top.sold_price)} 🔨`, `नीलामी की रात | ${cn} | ${nm(top)} बिके ${inr(top.sold_price)} में 🔨`],
      s: [`${lots.length} players sold, ${inr(total)} spent in total.`, `${lots.length} खिलाड़ी बिके, कुल ${inr(total)} खर्च हुए।`],
      b: [`The ${cn} auction is complete. ${lots.length} players were sold for ${inr(total)} in total. The top buy was ${nm(top)}${top.sold_team?.name ? ` to ${top.sold_team.name}` : ''} for ${inr(top.sold_price)}.\n\nTop five buys: ${sorted.slice(0, 5).map((l) => `${nm(l)} (${inr(l.sold_price)})`).join(', ')}.`,
        `${cn} की नीलामी पूरी हुई। कुल ${lots.length} खिलाड़ी ${inr(total)} में बिके। सबसे महँगे खिलाड़ी ${nm(top)} रहे${top.sold_team?.name ? `, जिन्हें ${top.sold_team.name} ने ख़रीदा` : ''}, क़ीमत ${inr(top.sold_price)}।\n\nसबसे महँगे पाँच: ${sorted.slice(0, 5).map((l) => `${nm(l)} (${inr(l.sold_price)})`).join(', ')}।`],
      hero: { name: nm(top), code: top.players?.player_code || '', line: [`Top buy, ${inr(top.sold_price)}`, `सबसे महँगा, ${inr(top.sold_price)}`] },
      facts: [{ label: 'Sold', value: String(lots.length) }, { label: 'Total spent', value: inr(total) }, { label: 'Top buy', value: `${nm(top)} · ${inr(top.sold_price)}` }],
      href: `/auction/${a.competition_id}/report`,
    }));
  }
  return out;
}

// ------------------------------------------------------------------ trophies, awards, home highlights
async function trophyPosts(sb) {
  const ts = await all(sb.from('trophies').select('*'));
  return ts.map((t) => {
    const y = String(t.year || '').slice(0, 4);
    return post({
      key: `tr-${t.id}`, kind: 'tournament', sport: sportSlug(t.sport || t.title), date: /^\d{4}$/.test(y) ? `${y}-12-31` : iso(t.created_at), label: [y || '', y || ''],
      h: [`TROPHY ROOM | ${String(t.title).toUpperCase()}${t.winner ? ` · ${String(t.winner).toUpperCase()}` : ''} 🏆`, `ट्रॉफ़ी रूम | ${t.title}${t.winner ? ` · ${t.winner}` : ''} 🏆`],
      s: [t.description || `${t.title}${t.winner ? `: ${t.winner}` : ''}`, t.description || `${t.title}${t.winner ? `: ${t.winner}` : ''}`], b: [t.description || '', t.description || ''],
      facts: [...(t.winner ? [{ label: 'Winner', value: t.winner }] : []), ...(t.runner_up ? [{ label: 'Runner-up', value: t.runner_up }] : []), ...(y ? [{ label: 'Year', value: y }] : [])],
      image: t.image_url, href: '/trophies',
    });
  });
}
async function awardPosts(sb, nameOf) {
  const as = await all(sb.from('player_awards').select('*').order('starts_on', { ascending: false }).limit(60));
  return as.map((a) => {
    const name = nameOf(a.player_code) || a.player_code;
    const m = a.kind === 'month';
    return post({
      key: `aw-${a.id}`, kind: 'award', sport: '', date: a.starts_on, label: [fmtDate(a.starts_on), fmtDate(a.starts_on, 'hi')],
      h: [`PLAYER OF THE ${m ? 'MONTH' : 'WEEK'} | ${String(name).toUpperCase()} 🏅`, `${m ? 'महीने' : 'हफ़्ते'} का खिलाड़ी | ${name} 🏅`],
      s: [a.highlight || `${name} is the Player of the ${m ? 'Month' : 'Week'}.`, a.highlight || `${name} बने ${m ? 'महीने' : 'हफ़्ते'} के खिलाड़ी।`],
      b: [[a.highlight, a.reason].filter(Boolean).join('\n\n') || `${name} is the Player of the ${m ? 'Month' : 'Week'}.`, [a.highlight, a.reason].filter(Boolean).join('\n\n') || `${name} बने ${m ? 'महीने' : 'हफ़्ते'} के खिलाड़ी।`],
      hero: { name, code: a.player_code, line: [`Player of the ${m ? 'Month' : 'Week'}`, `${m ? 'महीने' : 'हफ़्ते'} का खिलाड़ी`] },
      facts: [{ label: 'Awards', value: m ? 'Player of the Month' : 'Player of the Week' }], href: '/awards',
    });
  });
}
async function highlightPosts(sb) {
  const hs = await all(sb.from('home_highlights').select('*'));
  return hs.map((h) => post({
    key: `hl-${h.id}`, kind: 'feature', date: iso(h.created_at), label: [fmtDate(h.created_at), fmtDate(h.created_at, 'hi')],
    h: [String(h.title || 'Highlight').toUpperCase(), h.title || 'हाइलाइट'], s: [h.description || '', h.description || ''], b: [h.description || '', h.description || ''], image: h.image_url, href: '/',
  }));
}

// ------------------------------------------------------------------ merge
const FIELDS = ['kind', 'sport', 'date_label', 'headline_en', 'headline_hi', 'summary_en', 'summary_hi', 'body_en', 'body_hi', 'hero_name', 'hero_code', 'hero_line_en', 'hero_line_hi', 'image_url', 'link_href'];
function applyRow(p, r) {
  const q = { ...p, headline: { ...p.headline }, summary: { ...p.summary }, body: { ...p.body }, dateLabel: { ...p.dateLabel }, hero: { ...p.hero, line: { ...p.hero.line } } };
  const t = (v) => (v !== null && v !== undefined && String(v).trim() !== '');
  if (t(r.kind)) q.kind = r.kind;
  if (t(r.sport)) q.sport = r.sport;
  if (r.happened_on) q.date = iso(r.happened_on);
  if (t(r.date_label)) { q.dateLabel.en = r.date_label; q.dateLabel.hi = r.date_label; }
  if (t(r.headline_en)) q.headline.en = r.headline_en;
  if (t(r.headline_hi)) q.headline.hi = r.headline_hi;
  if (t(r.summary_en)) q.summary.en = r.summary_en;
  if (t(r.summary_hi)) q.summary.hi = r.summary_hi;
  if (t(r.body_en)) q.body.en = r.body_en;
  if (t(r.body_hi)) q.body.hi = r.body_hi;
  if (t(r.hero_name)) q.hero.name = r.hero_name;
  if (t(r.hero_code)) q.hero.code = r.hero_code;
  if (t(r.hero_line_en)) q.hero.line.en = r.hero_line_en;
  if (t(r.hero_line_hi)) q.hero.line.hi = r.hero_line_hi;
  if (Array.isArray(r.facts) && r.facts.length) q.facts = r.facts;
  if (t(r.image_url)) q.image = r.image_url;
  if (Array.isArray(r.gallery) && r.gallery.length) q.gallery = r.gallery;
  if (t(r.link_href)) q.href = r.link_href;
  q.pinned = !!r.pinned; q.hidden = !!r.hidden; q.edited = true;
  return q;
}
function fromManual(r) {
  const p = post({
    key: r.source_key, kind: r.kind, sport: r.sport, date: r.happened_on || r.created_at, label: [r.date_label || fmtDate(r.happened_on || r.created_at), r.date_label || fmtDate(r.happened_on || r.created_at, 'hi')],
    h: [r.headline_en, r.headline_hi], s: [r.summary_en, r.summary_hi], b: [r.body_en, r.body_hi],
    hero: r.hero_name ? { name: r.hero_name, code: r.hero_code, line: [r.hero_line_en, r.hero_line_hi] } : null,
    facts: Array.isArray(r.facts) ? r.facts : [], image: r.image_url, gallery: Array.isArray(r.gallery) ? r.gallery : [], href: r.link_href,
  });
  p.pinned = !!r.pinned; p.hidden = !!r.hidden; p.manual = true; p.edited = true;
  return p;
}

export async function fetchFeed(sb, { includeHidden = false } = {}) {
  const players = await safe(() => all(sb.from('players').select('player_code,full_name')));
  const byName = new Map(); const first = new Map(); const nameBy = new Map();
  players.forEach((p) => {
    nameBy.set(p.player_code, p.full_name);
    byName.set(String(p.full_name).toLowerCase(), p.player_code);
    const f = String(p.full_name).toLowerCase().split(/\s+/)[0];
    first.set(f, first.has(f) ? null : p.player_code);
  });
  const codeOf = (n) => { const k = String(n || '').toLowerCase().trim().replace(/\s*impact\s*$/, ''); return byName.get(k) || first.get(k.split(/\s+/)[0]) || ''; };
  const nameOf = (c) => nameBy.get(c) || '';
  const kpl = await safe(() => kplPosts(sb, codeOf));
  const kplSet = new Set(kpl.filter((p) => /^kpl-s\d+$/.test(p.key)).map((p) => Number(p.key.slice(5))));
  const lists = await Promise.all([
    safe(() => eventPosts(sb, codeOf, kplSet)), safe(() => volleyballPosts(sb, codeOf)), safe(() => matchPosts(sb)),
    safe(() => auctionPosts(sb)), safe(() => trophyPosts(sb)), safe(() => awardPosts(sb, nameOf)), safe(() => highlightPosts(sb)),
  ]);
  const autos = [kpl, ...lists].flat();
  let rows = [];
  try { const { data } = await sb.from('gz_times_posts').select('*'); rows = data || []; } catch {}
  const byKey = new Map(rows.map((r) => [r.source_key, r]));
  const out = [];
  const seen = new Set();
  for (const a of autos) {
    if (seen.has(a.key)) continue; seen.add(a.key);
    const r = byKey.get(a.key);
    out.push(r ? Object.assign(applyRow(a, r), { auto: a }) : a);
  }
  for (const r of rows) if (r.manual && !seen.has(r.source_key)) out.push(fromManual(r));
  const list = out.filter((p) => includeHidden || !p.hidden);
  list.sort((a, b) => (b.pinned - a.pinned) || String(b.date || '').localeCompare(String(a.date || '')) || a.key.localeCompare(b.key));
  return list;
}

export const pick = (o, lang) => (o && (o[lang] || o.en)) || '';
