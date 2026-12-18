import { Pdf, fitText, W, H } from './pdfKit.js';
import { matchState } from './cricket.js';
import { overByOver, partnerships, runBreakdown, commentary, superstar } from './cricketStats.js';

// Cricket match report (PDF): a one-page summary, or a detailed report with both scorecards,
// stats, partnerships, superstar points and the ball-by-ball list. Latin letters only (built-in fonts).
const BG = '#050B16', PANEL = '#081423', TRACK = '#12263A', TXT = '#E0F2FE', SOFT = '#8FB8D0', INK = '#04121C';
const CY = '#22D3EE', PK = '#F472B6', VI = '#A855F7', GR = '#4ADE80', RD = '#F87171';
const M = 36, CW = W - M * 2, BOTTOM = H - 44;
const S = (x) => (x == null ? '' : String(x));
const up = (s) => String(s ?? '').toUpperCase();

class Doc {
  constructor(headline) {
    this.pdf = new Pdf(); this.headline = headline; this.pg = null; this.y = 0; this.count = 0;
    this.newPage();
  }
  newPage() {
    this.pg = this.pdf.addPage(); this.count += 1;
    const pg = this.pg;
    pg.rect(0, 0, W, H, BG);
    pg.poly([[0, 0], [300, 0], [this.count === 1 ? 250 : 280, this.count === 1 ? 190 : 46], [0, this.count === 1 ? 190 : 46]], { fill: CY, a: 0.18 });
    pg.poly([[W, 0], [W - 150, 0], [W - 120, this.count === 1 ? 120 : 46], [W, this.count === 1 ? 120 : 46]], { fill: PK, a: 0.14 });
    if (this.count > 1) {
      pg.text('GROUND ZERO MURI', M, 28, { size: 9, font: 'bold', color: CY, cs: 2 });
      pg.text(fitText(this.headline, 9, 'reg', 300), W - M, 28, { size: 9, color: SOFT, align: 'right' });
      pg.line(M, 38, W - M, 38, TRACK, 1);
      this.y = 56;
    }
    return pg;
  }
  ensure(h) { if (this.y + h > BOTTOM) this.newPage(); }
  heading(text, color = CY) {
    this.ensure(34);
    this.pg.rect(M, this.y, 4, 16, color);
    this.pg.text(up(text), M + 12, this.y + 12.5, { size: 11, font: 'bold', color: TXT, cs: 1.2 });
    this.y += 26;
  }
  finish(host, when) {
    const n = this.pdf.pages.length;
    this.pdf.pages.forEach((pg, i) => {
      pg.line(M, H - 30, W - M, H - 30, TRACK, 1);
      pg.text(`Ground Zero Muri${host ? ` | ${host}` : ''} | ${when}`, M, H - 16, { size: 8, color: SOFT });
      pg.text(`Page ${i + 1} of ${n}`, W - M, H - 16, { size: 8, color: SOFT, align: 'right' });
    });
    return this.pdf.build();
  }
}

// cols: { k, label, x, w, align, bold, color(row) }
function table(doc, cols, rows, { rowH = 17, size = 9 } = {}) {
  const cx = (c) => (c.align === 'right' ? c.x + c.w : c.align === 'center' ? c.x + c.w / 2 : c.x);
  const head = () => {
    doc.pg.rect(M, doc.y, CW, rowH, TRACK);
    cols.forEach((c) => doc.pg.text(c.label, cx(c), doc.y + 12, { size: 8, font: 'bold', color: SOFT, align: c.align || 'left' }));
    doc.y += rowH;
  };
  doc.ensure(rowH * 3);
  head();
  rows.forEach((r, i) => {
    if (doc.y + rowH > BOTTOM) { doc.newPage(); head(); }
    if (i % 2 === 0) doc.pg.rect(M, doc.y, CW, rowH, PANEL);
    cols.forEach((c) => {
      const raw = S(r[c.k]);
      const font = c.bold ? 'bold' : 'reg';
      const str = c.align === 'right' || c.align === 'center' ? raw : fitText(raw, size, font, c.w);
      doc.pg.text(str, cx(c), doc.y + 12, { size, font, color: c.color ? c.color(r) : TXT, align: c.align || 'left' });
    });
    doc.y += rowH;
  });
  doc.y += 8;
}

function wrapText(str, size, maxW) {
  const words = S(str).split(/\s+/).filter(Boolean);
  const lines = []; let cur = '';
  for (const w of words) {
    const t = cur ? `${cur} ${w}` : w;
    if (fitText(t, size, 'reg', maxW) === t) cur = t; else { if (cur) lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines;
}

function bars(pg, x, y, w, h, rows, color) {
  const max = Math.max(6, ...rows.map((r) => r.runs));
  const n = Math.max(rows.length, 1);
  const slot = w / n, bw = Math.min(26, slot * 0.66);
  pg.line(x, y + h, x + w, y + h, TRACK, 1);
  rows.forEach((r, i) => {
    const bh = Math.max(2, (r.runs / max) * (h - 18));
    const bx = x + i * slot + (slot - bw) / 2;
    pg.rrect(bx, y + h - bh, bw, bh, 2, { fill: color });
    pg.text(String(r.runs), bx + bw / 2, y + h - bh - 3, { size: 7, color: TXT, align: 'center' });
    pg.text(String(r.over), bx + bw / 2, y + h + 10, { size: 7, color: SOFT, align: 'center' });
    for (let k = 0; k < r.wickets; k += 1) pg.circle(bx + bw / 2, y + h - bh - 12 - k * 7, 2.6, { fill: RD });
  });
}

export function buildCricketPdf({ match, teams, names, balls, meta = {}, kind = 'summary', host = '' }) {
  const st = matchState(match, balls);
  const nm = (id) => { const n = names[S(id)] || ''; return /[A-Za-z0-9]/.test(n) ? n : 'Player'; };
  const tn = (id) => teams[S(id)]?.name || 'Team';
  const tw = S(match.toss_winner_team_id);
  const other = tw === S(match.team_a_id) ? S(match.team_b_id) : S(match.team_a_id);
  const first = tw && match.cr_toss_choice ? (match.cr_toss_choice === 'bat' ? tw : other) : S(match.team_a_id);
  const second = first === S(match.team_a_id) ? S(match.team_b_id) : S(match.team_a_id);
  const inn1 = st.innings1, inn2 = st.innings2;
  const star = superstar(match, balls, nm);
  const head = `${tn(match.team_a_id)} vs ${tn(match.team_b_id)}`;
  const doc = new Doc(head);
  const pg = doc.pg;

  // ---------- Page 1: header, result, scores ----------
  pg.text('GROUND ZERO MURI', M, 44, { size: 10, font: 'bold', color: CY, cs: 3 });
  pg.text(kind === 'detailed' ? 'DETAILED MATCH REPORT' : 'MATCH SUMMARY', M, 84, { size: 28, font: 'bold', color: TXT, cs: 1 });
  pg.text(fitText(head, 15, 'bold', CW), M, 112, { size: 15, font: 'bold', color: CY });
  const line = [meta.competition, meta.round, meta.date, meta.venue, `${match.cr_overs} overs, ${match.cr_players} a side`].filter(Boolean).join('  |  ');
  pg.text(fitText(line, 9, 'reg', CW), M, 130, { size: 9, color: SOFT });
  doc.y = 150;

  const result = st.result
    ? (st.result.by === 'tie' ? 'MATCH TIED' : `${up(tn(st.result.winner))} WON BY ${st.result.margin} ${st.result.by === 'runs' ? 'RUN' : 'WICKET'}${st.result.margin === 1 ? '' : 'S'}`)
    : balls.length ? 'MATCH IN PROGRESS (SCORE SO FAR)' : 'MATCH NOT STARTED';
  pg.rrect(M, doc.y, CW, 38, 10, { fill: CY, a: 0.16, stroke: CY, lw: 1.2 });
  pg.text(fitText(result, 15, 'bold', CW - 20), W / 2, doc.y + 25, { size: 15, font: 'bold', color: CY, align: 'center', cs: 0.8 });
  doc.y += 50;

  const panel = (x, tid, s, color, label) => {
    pg.rrect(x, doc.y, 255, 96, 12, { fill: PANEL, stroke: color, lw: 1.2 });
    pg.text(label, x + 14, doc.y + 18, { size: 8, font: 'bold', color, cs: 1.4 });
    pg.text(fitText(tn(tid), 13, 'bold', 227), x + 14, doc.y + 36, { size: 13, font: 'bold', color: TXT });
    pg.text(s ? `${s.runs}/${s.wickets}` : '-', x + 14, doc.y + 72, { size: 34, font: 'bold', color });
    pg.text(s ? `${s.overs} overs  |  RR ${s.runRate}` : 'Did not bat', x + 241, doc.y + 72, { size: 10, color: SOFT, align: 'right' });
  };
  panel(M, first, inn1, CY, '1ST INNINGS');
  panel(M + CW - 255, second, inn2, PK, '2ND INNINGS');
  doc.y += 108;

  const toss = tw && match.cr_toss_choice ? `${tn(tw)} won the toss and chose to ${match.cr_toss_choice} first.` : '';
  if (toss) { pg.text(toss, M, doc.y + 8, { size: 9.5, color: SOFT }); doc.y += 22; }
  if (inn2 && !st.result && st.need != null) { pg.text(`${tn(second)} need ${st.need} runs from ${st.ballsLeft} balls.`, M, doc.y + 8, { size: 9.5, color: SOFT }); doc.y += 22; }

  // Player of the match
  if (star.playerOfMatch) {
    const p = star.playerOfMatch;
    pg.rrect(M, doc.y, CW, 58, 12, { fill: PANEL, stroke: VI, lw: 1.2 });
    pg.text(st.result ? 'PLAYER OF THE MATCH' : 'MATCH SUPERSTAR SO FAR', M + 16, doc.y + 18, { size: 8, font: 'bold', color: VI, cs: 1.4 });
    pg.text(fitText(p.name, 17, 'bold', 330), M + 16, doc.y + 42, { size: 17, font: 'bold', color: TXT });
    const bits = [p.runs > 0 ? `${p.runs} runs (${p.balls})` : null, p.wickets > 0 ? `${p.wickets} wkts` : null, p.catches + p.runouts + p.stumpings > 0 ? `${p.catches + p.runouts + p.stumpings} fielding` : null].filter(Boolean).join('  |  ');
    pg.text(bits, W - M - 90, doc.y + 40, { size: 9.5, color: SOFT, align: 'right' });
    pg.text(`${p.total}`, W - M - 16, doc.y + 42, { size: 22, font: 'bold', color: VI, align: 'right' });
    pg.text('PTS', W - M - 16, doc.y + 18, { size: 8, font: 'bold', color: VI, align: 'right' });
    doc.y += 70;
  }

  // Top performers
  const topOf = (s) => (s ? { b: Object.values(s.batters).sort((a, c) => c.runs - a.runs)[0], w: Object.values(s.bowlers).sort((a, c) => c.wickets - a.wickets || a.runs - c.runs)[0] } : null);
  const tops = [[first, topOf(inn1), CY], [second, topOf(inn2), PK]];
  doc.heading('Top performers');
  tops.forEach(([tid, t, color]) => {
    if (!t?.b) return;
    pg.rrect(M, doc.y, CW, 38, 9, { fill: PANEL });
    pg.rect(M, doc.y + 5, 3, 28, color);
    pg.text(fitText(tn(tid), 10, 'bold', 150), M + 14, doc.y + 15, { size: 10, font: 'bold', color });
    pg.text(`${fitText(nm(t.b.player_id), 10, 'bold', 130)}  ${t.b.runs} (${t.b.balls})`, M + 14, doc.y + 30, { size: 10, color: TXT });
    if (t.w) pg.text(`Best bowler v them: ${fitText(nm(t.w.player_id), 10, 'bold', 130)}  ${t.w.wickets}-${t.w.runs}`, M + 270, doc.y + 30, { size: 10, color: TXT });
    doc.y += 44;
  });
  doc.y += 2;

  // Team vs team numbers
  const rb1 = runBreakdown(match, balls, 1), rb2 = runBreakdown(match, balls, 2);
  let versus = [
    ['Runs', inn1?.runs ?? 0, inn2?.runs ?? 0], ['Wickets lost', inn1?.wickets ?? 0, inn2?.wickets ?? 0], ['Run rate', inn1?.runRate ?? 0, inn2?.runRate ?? 0],
    ['Fours', rb1.fours, rb2.fours], ['Sixes', rb1.sixes, rb2.sixes], ['Boundary runs', rb1.boundaryRuns, rb2.boundaryRuns],
    ['Dot balls', rb1.dots, rb2.dots], ['Extras', inn1?.extras.total ?? 0, inn2?.extras.total ?? 0],
  ];
  doc.heading('Team vs team', PK);
  if (kind === 'summary') versus = versus.filter((v) => ['Runs', 'Wickets lost', 'Run rate', 'Fours', 'Sixes', 'Extras'].includes(v[0]));
  doc.ensure(versus.length * 20 + 6);
  pg.text(fitText(tn(first), 9, 'bold', 160), M, doc.y + 8, { size: 9, font: 'bold', color: CY });
  pg.text(fitText(tn(second), 9, 'bold', 160), W - M, doc.y + 8, { size: 9, font: 'bold', color: PK, align: 'right' });
  doc.y += 14;
  versus.forEach(([label, a, b]) => {
    const na = Number(a) || 0, nb = Number(b) || 0, tot = na + nb || 1;
    const p = doc.pg;
    p.text(String(a), M, doc.y + 9, { size: 10, font: 'bold', color: CY });
    p.text(label, W / 2, doc.y + 9, { size: 9, color: SOFT, align: 'center' });
    p.text(String(b), W - M, doc.y + 9, { size: 10, font: 'bold', color: PK, align: 'right' });
    p.rect(M, doc.y + 13, CW, 4, TRACK);
    p.rect(M, doc.y + 13, (na / tot) * CW, 4, CY);
    p.rect(M + (na / tot) * CW, doc.y + 13, (nb / tot) * CW, 4, PK);
    doc.y += 20;
  });

  if (kind === 'summary') {
    const rows1 = overByOver(match, balls, 1), rows2 = overByOver(match, balls, 2);
    if (rows1.length && doc.y + 112 < BOTTOM) {
      doc.y += 2;
      doc.heading('Runs per over', VI);
      const half = (CW - 20) / 2;
      doc.pg.text(fitText(tn(first), 8, 'bold', half), M, doc.y + 4, { size: 8, font: 'bold', color: CY });
      doc.pg.text(fitText(tn(second), 8, 'bold', half), M + half + 20, doc.y + 4, { size: 8, font: 'bold', color: PK });
      bars(doc.pg, M, doc.y + 10, half, 62, rows1, CY);
      if (rows2.length) bars(doc.pg, M + half + 20, doc.y + 10, half, 62, rows2, PK);
      doc.y += 84;
    }
    return doc.finish(host, meta.generated || '');
  }

  // ---------- Detailed: scorecards ----------
  const howOut = (b) => {
    if (!b.out) return 'not out';
    const bw = nm(b.bowler_id), f = b.fielder_id ? nm(b.fielder_id) : null;
    switch (b.how) {
      case 'bowled': return `b ${bw}`;
      case 'caught': return f ? (S(b.fielder_id) === S(b.bowler_id) ? `c & b ${bw}` : `c ${f} b ${bw}`) : `c ? b ${bw}`;
      case 'lbw': return `lbw b ${bw}`;
      case 'run out': return f ? `run out (${f})` : 'run out';
      case 'stumped': return `st ${f || '?'} b ${bw}`;
      case 'hit wicket': return `hit wicket b ${bw}`;
      default: return b.how || 'out';
    }
  };
  const card = (s, tid, n, color) => {
    if (!s) return;
    if (n === 1 || doc.y + 330 > BOTTOM) doc.newPage(); else doc.y += 16;
    doc.pg.rrect(M, doc.y, CW, 40, 10, { fill: PANEL, stroke: color, lw: 1.2 });
    doc.pg.text(fitText(`${up(tn(tid))}  -  ${n === 1 ? '1ST' : '2ND'} INNINGS`, 12, 'bold', 340), M + 14, doc.y + 25, { size: 12, font: 'bold', color: TXT, cs: 0.8 });
    doc.pg.text(`${s.runs}/${s.wickets}`, W - M - 14, doc.y + 27, { size: 20, font: 'bold', color, align: 'right' });
    doc.pg.text(`(${s.overs} ov)`, W - M - 84, doc.y + 25, { size: 9, color: SOFT, align: 'right' });
    doc.y += 54;
    const bats = Object.values(s.batters).sort((a, b) => a.order - b.order);
    table(doc, [
      { k: 'name', label: 'BATTER', x: M + 8, w: 128, bold: true }, { k: 'how', label: 'HOW OUT', x: 176, w: 160, color: () => SOFT },
      { k: 'r', label: 'R', x: 340, w: 34, align: 'right', bold: true, color: () => color }, { k: 'b', label: 'B', x: 376, w: 34, align: 'right' },
      { k: 'f', label: '4S', x: 412, w: 34, align: 'right' }, { k: 'x', label: '6S', x: 448, w: 34, align: 'right' }, { k: 'sr', label: 'SR', x: 490, w: 66, align: 'right' },
    ], bats.map((b) => ({ name: nm(b.player_id), how: howOut(b), r: b.runs, b: b.balls, f: b.fours, x: b.sixes, sr: b.balls ? ((b.runs * 100) / b.balls).toFixed(1) : '0.0' })));
    const e = s.extras;
    doc.pg.text(`Extras ${e.total}  (wd ${e.wide}, nb ${e.noball}, b ${e.bye}, lb ${e.legbye})     Total ${s.runs}/${s.wickets} in ${s.overs} overs     Run rate ${s.runRate}`, M, doc.y + 8, { size: 9, color: SOFT });
    doc.y += 22;
    if (s.fallOfWickets.length) {
      const fow = `Fall of wickets: ${s.fallOfWickets.map((f) => `${f.runs}-${f.wicket} (${nm(f.player_id)}, ${f.overs})`).join(', ')}`;
      wrapText(fow, 8.5, CW).forEach((ln) => { doc.ensure(14); doc.pg.text(ln, M, doc.y + 8, { size: 8.5, color: SOFT }); doc.y += 13; });
      doc.y += 8;
    }
    doc.heading('Bowling', color);
    const bowls = Object.values(s.bowlers).sort((a, b) => a.order - b.order);
    table(doc, [
      { k: 'name', label: 'BOWLER', x: M + 8, w: 200, bold: true }, { k: 'o', label: 'O', x: 280, w: 50, align: 'right' }, { k: 'm', label: 'M', x: 336, w: 40, align: 'right' },
      { k: 'r', label: 'R', x: 382, w: 50, align: 'right' }, { k: 'w', label: 'W', x: 438, w: 40, align: 'right', bold: true, color: () => color }, { k: 'e', label: 'ECON', x: 484, w: 72, align: 'right' },
    ], bowls.map((b) => ({ name: nm(b.player_id), o: `${Math.floor(b.legal / 6)}.${b.legal % 6}`, m: b.maidens, r: b.runs, w: b.wickets, e: b.legal ? ((b.runs * 6) / b.legal).toFixed(2) : '0.00' })));
  };
  card(inn1, first, 1, CY);
  card(inn2 && (inn2.legal || Object.keys(inn2.batters).length) ? inn2 : null, second, 2, PK);

  // ---------- Stats ----------
  doc.newPage();
  doc.heading('Runs per over');
  [[first, rb1, overByOver(match, balls, 1), CY], [second, rb2, overByOver(match, balls, 2), PK]].forEach(([tid, rb, rows, color]) => {
    if (!rows.length) return;
    doc.ensure(170);
    doc.pg.text(fitText(tn(tid), 10, 'bold', CW), M, doc.y + 6, { size: 10, font: 'bold', color });
    bars(doc.pg, M, doc.y + 14, CW, 78, rows, color);
    doc.y += 124;
    doc.pg.text(`1s ${rb.ones}   2s ${rb.twos}   3s ${rb.threes}   4s ${rb.fours}   6s ${rb.sixes}   dots ${rb.dots}   ${rb.boundaryPct}% of runs from boundaries   (red dot = wicket)`, M, doc.y, { size: 8.5, color: SOFT });
    doc.y += 22;
  });
  [[first, 1, CY], [second, 2, PK]].forEach(([tid, n, color]) => {
    const parts = partnerships(match, balls, n);
    if (!parts.length) return;
    doc.heading(`${tn(tid)}: partnerships`, color);
    table(doc, [
      { k: 'w', label: 'WKT', x: M + 8, w: 34 }, { k: 'pair', label: 'BATTERS', x: 82, w: 330, bold: true },
      { k: 'runs', label: 'RUNS', x: 420, w: 60, align: 'right', bold: true, color: () => color }, { k: 'balls', label: 'BALLS', x: 486, w: 70, align: 'right' },
    ], parts.map((p) => ({ w: p.ended ? p.wicket : `${p.wicket}*`, pair: `${nm(p.a)} ${p.byA}(${p.ballsA})  +  ${nm(p.b)} ${p.byB}(${p.ballsB})`, runs: p.runs, balls: p.balls })));
  });

  // ---------- Superstars ----------
  doc.ensure(330);
  doc.heading('Superstar points', VI);
  const awards = [
    ['Top batter', star.topBatter && `${star.topBatter.name}: ${star.topBatter.runs} (${star.topBatter.balls})`],
    ['Top bowler', star.topBowler && `${star.topBowler.name}: ${star.topBowler.wickets}-${star.topBowler.bowlRuns}`],
    ['Most sixes', star.mostSixes && star.mostSixes.sixes > 0 && `${star.mostSixes.name}: ${star.mostSixes.sixes}`],
    ['Most fours', star.mostFours && star.mostFours.fours > 0 && `${star.mostFours.name}: ${star.mostFours.fours}`],
    ['Best economy', star.bestEconomy && `${star.bestEconomy.name}: ${Number(star.bestEconomy.economy).toFixed(2)}`],
    ['Best fielder', star.bestFielder && `${star.bestFielder.name}: ${star.bestFielder.catches + star.bestFielder.runouts + star.bestFielder.stumpings}`],
  ].filter(([, v]) => v);
  awards.forEach(([k, v]) => { doc.ensure(16); doc.pg.text(k, M + 4, doc.y + 8, { size: 9, color: SOFT }); doc.pg.text(fitText(v, 9.5, 'bold', 340), M + 110, doc.y + 8, { size: 9.5, font: 'bold', color: TXT }); doc.y += 16; });
  doc.y += 8;
  table(doc, [
    { k: 'n', label: '#', x: M + 8, w: 24 }, { k: 'name', label: 'PLAYER', x: 76, w: 220, bold: true },
    { k: 'bat', label: 'BAT', x: 300, w: 50, align: 'right' }, { k: 'bowl', label: 'BOWL', x: 356, w: 50, align: 'right' }, { k: 'field', label: 'FIELD', x: 412, w: 50, align: 'right' },
    { k: 'pts', label: 'POINTS', x: 468, w: 88, align: 'right', bold: true, color: () => VI },
  ], star.all.slice(0, 14).map((p, i) => ({ n: i + 1, name: p.name, bat: p.batPts, bowl: p.bowlPts, field: p.fieldPts, pts: p.total })));
  doc.pg.text('Points: run 1, four +1, six +2, 30+ bonus 5, 50+ bonus 10, wicket 25, maiden 10, 3 wickets bonus 10, catch 8, run-out 10, stumping 10.', M, doc.y + 4, { size: 8, color: SOFT });
  doc.y += 16;

  // ---------- Ball by ball ----------
  const all = commentary(match, balls, nm).reverse();
  [1, 2].forEach((n) => {
    const list = all.filter((c) => c.innings === n);
    if (!list.length) return;
    if (n === 1 || doc.y + 80 > BOTTOM) doc.newPage(); else doc.y += 14;
    doc.heading(`${tn(n === 1 ? first : second)}: ball by ball`, n === 1 ? CY : PK);
    list.forEach((c, i) => {
      if (doc.y + 15 > BOTTOM) { doc.newPage(); }
      if (i % 2 === 0) doc.pg.rect(M, doc.y, CW, 15, PANEL);
      doc.pg.text(c.over, M + 6, doc.y + 10.5, { size: 8, color: SOFT });
      const chip = c.wicket ? RD : c.four || c.six ? CY : TRACK;
      doc.pg.rrect(M + 40, doc.y + 2, 30, 11, 5, { fill: chip });
      doc.pg.text(String(c.label), M + 55, doc.y + 10.3, { size: 7.5, font: 'bold', color: c.wicket || c.four || c.six ? INK : TXT, align: 'center' });
      doc.pg.text(fitText(`${c.who}: ${c.text}`, 8.5, c.wicket ? 'bold' : 'reg', CW - 84), M + 80, doc.y + 10.5, { size: 8.5, font: c.wicket ? 'bold' : 'reg', color: c.wicket ? RD : TXT });
      doc.y += 15;
    });
  });
  return doc.finish(host, meta.generated || '');
}
