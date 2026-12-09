import { Pdf, parseJpeg, textWidth, fitText, W, H } from './pdfKit';
import { ATTRS, tierOf } from './playerRating';

// Player vs player report (PDF). Same stat groups and win counting as the /compare page.
const A = '#F472B6', B = '#22D3EE', V = '#A855F7';
const BG = '#050B16', PANEL = '#081423', TRACK = '#12263A', TXT = '#E0F2FE', SOFT = '#8FB8D0', INK = '#04121C';

const GROUPS = [
  ['Cricket (player stats)', '#4ADE80', [
    ['Matches', (c) => c.stats?.Matches], ['Runs', (c) => c.stats?.Runs], ['Highest score', (c) => c.stats?.['Highest score']],
    ['Wickets', (c) => c.stats?.Wickets], ['Catches', (c) => c.stats?.Catches], ['Fours', (c) => c.stats?.Fours], ['Sixes', (c) => c.stats?.Sixes],
  ]],
  ['Cricket (match archive)', '#C084FC', [
    ['Matches', (c) => c.archive?.matches], ['Runs', (c) => c.archive?.runs], ['Wickets', (c) => c.archive?.wkts],
    ['Fours', (c) => c.archive?.fours], ['Sixes', (c) => c.archive?.sixes], ['Man of the Match', (c) => c.archive?.potm],
  ]],
  ['Volleyball', '#FB923C', [
    ['Matches', (c) => c.other?.Volleyball?.Matches], ['Wins', (c) => c.other?.Volleyball?.Wins],
    ['Win rate %', (c) => parseFloat(c.other?.Volleyball?.['Win rate'])], ['Smash points', (c) => c.other?.Volleyball?.['Smash points']],
    ['Service aces', (c) => c.other?.Volleyball?.['Service aces']], ['Defensive saves', (c) => c.other?.Volleyball?.['Defensive saves']],
    ['Setting assists', (c) => c.other?.Volleyball?.['Setting assists']], ['Man of the Match', (c) => c.other?.Volleyball?.['Player of Match']],
  ]],
];
const fmt = (n) => (Number.isFinite(n) ? n.toLocaleString('en-IN') : '-');

export function computeGroups(ca, cb) {
  let winA = 0, winB = 0;
  const groups = GROUPS.map(([title, color, rows]) => {
    const out = rows.map(([label, pick]) => {
      const x = Number(pick(ca)), y = Number(pick(cb));
      const a = Number.isFinite(x) ? x : NaN, b = Number.isFinite(y) ? y : NaN;
      if (!(a > 0) && !(b > 0)) return null;
      const m = Math.max(a || 0, b || 0) || 1;
      if ((a || 0) > (b || 0)) winA++; else if ((b || 0) > (a || 0)) winB++;
      return { label, a, b, pa: ((a || 0) / m) * 100, pb: ((b || 0) / m) * 100 };
    }).filter(Boolean);
    return { title, color, rows: out };
  }).filter((g) => g.rows.length);
  return { groups, winA, winB };
}

function background(pg, big) {
  pg.rect(0, 0, W, H, BG);
  const bandH = big ? 235 : 52;
  pg.poly([[0, 0], [310, 0], [big ? 250 : 296, bandH], [0, bandH]], { fill: A, a: 0.26 });
  pg.poly([[322, 0], [W, 0], [W, bandH], [big ? 262 : 298, bandH]], { fill: B, a: 0.24 });
  pg.poly([[310, 0], [322, 0], [big ? 262 : 298, bandH], [big ? 250 : 296, bandH]], { fill: V, a: 0.95 });
  pg.rect(0, bandH, W, 3, V, 0.8);
}

function footer(pg, n) {
  pg.rect(0, H - 34, W, 34, '#061423');
  pg.text('GROUND ZERO MURI', 30, H - 14, { size: 8, font: 'bold', color: B, cs: 1.5 });
  pg.text('Includes estimated figures, not official records.', W / 2, H - 14, { size: 8, color: SOFT, align: 'center' });
  pg.text(`Page ${n}`, W - 30, H - 14, { size: 8, color: SOFT, align: 'right' });
}

function player(pg, p, cx, color, photoIdx) {
  pg.circle(cx, 150, 52, { stroke: color, lw: 2, a: 0.35 });
  if (photoIdx != null) pg.photo(photoIdx, cx, 150, 44);
  else {
    pg.circle(cx, 150, 44, { fill: '#0B2236' });
    pg.text((p.name || '?')[0].toUpperCase(), cx, 166, { size: 44, font: 'bold', color, align: 'center' });
  }
  pg.circle(cx, 150, 44, { stroke: color, lw: 3.5 });
  pg.text(fitText(p.name, 17, 'ital', 200), cx, 222, { size: 17, font: 'ital', color, align: 'center' });
}

function radar(pg, cx, cy, R, ra, rb) {
  const pt = (i, r) => { const ang = ((-90 + i * 60) * Math.PI) / 180; return [cx + r * Math.cos(ang), cy + r * Math.sin(ang)]; };
  const ring = (r) => ATTRS.map((_, i) => pt(i, r));
  [0.25, 0.5, 0.75].forEach((f) => pg.poly(ring(R * f), { stroke: '#67E8F9', lw: 0.7, a: 0.2 }));
  pg.poly(ring(R), { stroke: '#67E8F9', lw: 1.3, a: 0.45 });
  ATTRS.forEach((_, i) => { const [x, y] = pt(i, R); pg.line(cx, cy, x, y, '#67E8F9', 0.7, 0.2, '3 3'); });
  const shape = (r) => ATTRS.map(([k], i) => pt(i, (R * r.attrs[k]) / 99));
  pg.poly(shape(ra), { fill: A, a: 0.3 });
  pg.poly(shape(rb), { fill: B, a: 0.26 });
  pg.poly(shape(ra), { stroke: A, lw: 2.5 });
  pg.poly(shape(rb), { stroke: B, lw: 2.5 });
  shape(ra).forEach(([x, y]) => pg.circle(x, y, 3.2, { fill: A }));
  shape(rb).forEach(([x, y]) => pg.circle(x, y, 3.2, { fill: B }));
  ATTRS.forEach(([k, label], i) => {
    const [x, y] = pt(i, R + 20);
    const align = Math.abs(x - cx) < 5 ? 'center' : x > cx ? 'left' : 'right';
    pg.text(label.toUpperCase(), x, y + 3 + (i === 3 ? 8 : 0), { size: 8.5, font: 'bold', color: SOFT, align, cs: 0.8 });
    pg.text(`${ra.attrs[k]} - ${rb.attrs[k]}`, x, y + 14 + (i === 3 ? 8 : 0), { size: 8, color: TXT, align });
  });
}

export function buildComparePdf({ a, b, ca, cb, ra, rb, h2h, date }) {
  const pdf = new Pdf();
  const ia = a.jpeg ? pdf.addImage(a.jpeg) : null;
  const ib = b.jpeg ? pdf.addImage(b.jpeg) : null;
  const { groups, winA, winB } = computeGroups(ca, cb);

  // ---- Page 1: header, players, score, ratings, radar
  let pg = pdf.addPage();
  background(pg, true);
  pg.text('GROUND ZERO MURI', W / 2, 30, { size: 10, font: 'bold', color: '#67E8F9', align: 'center', cs: 4 });
  [['#4C1D95', 6], ['#BE185D', 4], ['#22D3EE', 2], ['#67E8F9', 0]].forEach(([c, o]) =>
    pg.text('PLAYER COMPARE', W / 2 + o, 78 + o, { size: 42, font: 'ital', color: c, align: 'center' }));
  pg.text(`Report created ${date}`, W / 2, 98, { size: 8.5, color: SOFT, align: 'center' });
  player(pg, a, 105, A, ia);
  player(pg, b, W - 105, B, ib);
  pg.circle(W / 2, 152, 24, { fill: V });
  pg.circle(W / 2, 152, 24, { stroke: '#F0ABFC', lw: 1.5, a: 0.8 });
  pg.text('VS', W / 2, 160, { size: 20, font: 'ital', color: INK, align: 'center' });

  pg.rrect(40, 262, W - 80, 92, 16, { fill: PANEL, stroke: V, lw: 2 });
  pg.rect(41, 263, (W - 82) / 2, 90, A, 0.07);
  pg.rect(W / 2, 263, (W - 82) / 2 - 0.5, 90, B, 0.07);
  const sa = String(winA), sb = String(winB);
  pg.text(sa, W / 2 - 34, 322, { size: 54, font: 'bold', color: A, align: 'right' });
  pg.text('-', W / 2, 318, { size: 40, font: 'bold', color: V, align: 'center' });
  pg.text(sb, W / 2 + 34, 322, { size: 54, font: 'bold', color: B, align: 'left' });
  pg.text(`CATEGORIES WON  -  ${winA > winB ? a.name + ' LEADS' : winB > winA ? b.name + ' LEADS' : 'LEVEL'}`.toUpperCase(), W / 2, 343, { size: 8, font: 'bold', color: SOFT, align: 'center', cs: 1.2 });

  if (ra?.ovr != null && rb?.ovr != null) {
    const [, ta] = tierOf(ra.ovr), [, tb] = tierOf(rb.ovr);
    [[ra, ta, A, 40], [rb, tb, B, W / 2 + 7]].forEach(([r, t, c, x]) => {
      pg.rrect(x, 372, W / 2 - 47, 62, 14, { fill: PANEL, stroke: c, lw: 1.8 });
      pg.text(String(r.ovr), x + 22, 418, { size: 42, font: 'bold', color: c });
      pg.text('OVR', x + 86, 398, { size: 9, font: 'bold', color: SOFT, cs: 2 });
      pg.text(t.toUpperCase(), x + 86, 416, { size: 15, font: 'ital', color: c });
      pg.text(`Rank #${r.rank} of ${r.total}`, x + 86, 428, { size: 8, color: SOFT });
    });
    pg.text('RATING CLASH', W / 2, 462, { size: 13, font: 'ital', color: '#C084FC', align: 'center', cs: 3 });
    radar(pg, W / 2, 614, 96, ra, rb);
    pg.circle(W / 2 - 80, 769, 4, { fill: A });
    pg.text(fitText(a.name, 9, 'bold', 110), W / 2 - 72, 772, { size: 9, font: 'bold', color: A });
    pg.circle(W / 2 + 20, 769, 4, { fill: B });
    pg.text(fitText(b.name, 9, 'bold', 110), W / 2 + 28, 772, { size: 9, font: 'bold', color: B });
    pg.text('Fan rating: compared with every player on Ground Zero Muri.', W / 2, 792, { size: 8, color: SOFT, align: 'center' });
  } else {
    pg.text('Rating Clash appears when both players have recorded stats.', W / 2, 430, { size: 10, color: SOFT, align: 'center' });
  }
  let pageNo = 1;
  footer(pg, pageNo);

  // ---- Page 2+: head to head and stat rows
  const next = () => { pg = pdf.addPage(); pageNo++; background(pg, false); pg.text(`${fitText(a.name, 11, 'ital', 200)}   VS   ${fitText(b.name, 11, 'ital', 200)}`.toUpperCase(), W / 2, 32, { size: 11, font: 'ital', color: '#E0F2FE', align: 'center', cs: 1 }); footer(pg, pageNo); return 78; };
  let y = next();
  const need = (h) => { if (y + h > H - 50) y = next(); };

  if (h2h?.length) {
    pg.text('HEAD TO HEAD', 40, y + 14, { size: 17, font: 'ital', color: A }); y += 26;
    h2h.forEach((r) => {
      need(86);
      const col = r.sport === 'cricket' ? '#4ADE80' : '#FB923C';
      pg.rrect(40, y, W - 80, 74, 12, { fill: PANEL, stroke: col, lw: 1.5 });
      pg.text(r.sport === 'cricket' ? 'CRICKET' : 'VOLLEYBALL', 54, y + 18, { size: 11, font: 'ital', color: col, cs: 1.5 });
      pg.text(`Same team: ${fmt(r.together)}   |   Won together: ${fmt(r.together_wins)} (${r.together ? Math.round((r.together_wins / r.together) * 100) : 0}%)`, 54, y + 36, { size: 9.5, color: TXT });
      pg.text(`Played against each other: ${fmt(r.against)}`, 54, y + 52, { size: 9.5, color: TXT });
      if (r.against > 0) {
        pg.text(`${fitText(a.name, 9, 'bold', 120)} won ${fmt(r.aw)}`, 54, y + 67, { size: 9, font: 'bold', color: A });
        pg.text(`${fitText(b.name, 9, 'bold', 120)} won ${fmt(r.bw)}`, W - 54, y + 67, { size: 9, font: 'bold', color: B, align: 'right' });
      }
      y += 86;
    });
    y += 6;
  }

  if (groups.length === 0) pg.text('No stats available for these players yet.', W / 2, y + 20, { size: 11, color: SOFT, align: 'center' });
  groups.forEach((g) => {
    need(70);
    pg.rect(40, y + 2, 5, 18, g.color);
    pg.text(g.title.toUpperCase(), 54, y + 17, { size: 14, font: 'ital', color: g.color });
    y += 32;
    g.rows.forEach((r) => {
      need(36);
      const wa = (r.a || 0) >= (r.b || 0) && r.a > 0, wb = (r.b || 0) >= (r.a || 0) && r.b > 0;
      pg.text(fmt(r.a), 42, y + 12, { size: wa ? 14 : 11.5, font: 'bold', color: wa ? A : SOFT });
      pg.text(r.label.toUpperCase(), W / 2, y + 11, { size: 8, font: 'bold', color: SOFT, align: 'center', cs: 1 });
      pg.text(fmt(r.b), W - 42, y + 12, { size: wb ? 14 : 11.5, font: 'bold', color: wb ? B : SOFT, align: 'right' });
      pg.rrect(42, y + 19, 248, 7, 3.5, { fill: TRACK });
      pg.rrect(W - 290, y + 19, 248, 7, 3.5, { fill: TRACK });
      if (r.pa > 0) { const w = Math.max(7, (248 * r.pa) / 100); pg.rrect(290 - w, y + 19, w, 7, 3.5, { fill: A }); }
      if (r.pb > 0) { const w = Math.max(7, (248 * r.pb) / 100); pg.rrect(W - 290, y + 19, w, 7, 3.5, { fill: B }); }
      y += 36;
    });
    y += 8;
  });
  return pdf.build();
}

export { parseJpeg };
