// Tiny dependency-free PDF writer for the Player Stock Market table (A4, standard fonts, ASCII text only).
const W = 595, H = 842, M = 36;
const esc = (s) => String(s ?? '').normalize('NFKD').replace(/[^\x20-\x7E]/g, '').replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
const f2 = (n) => (Math.round(n * 100) / 100).toString();
const inr = (n) => 'Rs ' + Math.round(n).toLocaleString('en-IN');
const ROLE = { bat: 'Batter', bowl: 'Bowler', ar: 'All-rounder', fld: 'Fielder', any: 'Player' };

export function buildMarketPdf({ rows, title, subtitle, date }) {
  const pages = []; // each: array of ops
  let ops = null, y = 0;
  const rect = (x, yy, w, h, rgb) => ops.push(`${rgb} rg ${f2(x)} ${f2(yy)} ${f2(w)} ${f2(h)} re f`);
  const text = (font, size, x, yy, s, rgb = '0 0 0') => ops.push(`BT /${font} ${size} Tf ${rgb} rg ${f2(x)} ${f2(yy)} Td (${esc(s)}) Tj ET`);
  const pad = (s, n, right) => { s = String(s); if (s.length > n) s = s.slice(0, n - 1) + '.'; return right ? s.padStart(n) : s.padEnd(n); };

  const FS = 9.5, CW = 0.6 * FS, RH = 16;
  const cols = [['#', 4, true], ['PLAYER', 24, false], ['ROLE', 11, false], ['OVR', 4, true], ['VALUE', 11, true], ['MOVE', 7, true], ['LAST BID', 11, true]];
  const tableX = M;
  const tableW = cols.reduce((a, c) => a + c[1] + 1, -1) * CW + 12;
  const line = (cells) => cells.map((c, i) => pad(c, cols[i][1], cols[i][2])).join(' ');

  function newPage(first) {
    ops = []; pages.push(ops);
    if (first) {
      rect(0, H - 110, W, 110, '0.02 0.09 0.05');
      rect(0, H - 114, W, 4, '0.13 1 0.53');
      text('F1', 26, M, H - 52, title, '0.53 1 0.75');
      text('F4', 10.5, M, H - 72, subtitle, '0.72 0.9 0.8');
      text('F4', 9, M, H - 92, 'Updated ' + date + '  |  Ground Zero Muri, Kasigoda', '0.55 0.75 0.65');
      y = H - 140;
    } else {
      rect(0, H - 40, W, 40, '0.02 0.09 0.05');
      text('F1', 12, M, H - 25, title, '0.53 1 0.75');
      y = H - 66;
    }
    rect(tableX - 6, y - 5, tableW, RH, '0.04 0.17 0.1');
    text('F3', FS, tableX, y, line(cols.map((c) => c[0])), '0.53 1 0.75');
    y -= RH;
  }

  newPage(true);
  rows.forEach((r, i) => {
    if (y < M + 40) newPage(false);
    if (i % 2 === 0) rect(tableX - 6, y - 5, tableW, RH, '0.93 0.97 0.94');
    const mv = Math.round(r.move);
    const cells = [i + 1, r.p.full_name + (r.owner ? ' *' : ''), ROLE[r.role[1]] || 'Player', r.rating, inr(r.fair), (mv >= 0 ? '+' : '') + mv + '%', r.last ? inr(r.last.price) : '-'];
    // draw cell by cell so the move column can be coloured
    let x = tableX;
    cols.forEach((c, k) => {
      const s = pad(cells[k], c[1], c[2]);
      const rgb = k === 5 ? (mv >= 0 ? '0.02 0.5 0.22' : '0.8 0.1 0.2') : '0.05 0.1 0.08';
      text(k === 1 || k === 4 ? 'F3' : 'F2', FS, x, y, s, rgb);
      x += (c[1] + 1) * CW;
    });
    y -= RH;
  });

  // footnote on the last page
  if (y < M + 70) newPage(false);
  y -= 8;
  const note = [
    '* = owner (no auction bid). VALUE comes from career stats (XP) on the scale of past KPL and auction bids.',
    'MOVE = change vs last 7 days (or 1 day / last bid when history is short). OVR = rank of the player on a 1-99 scale.',
    'This is a fun feature of the Ground Zero Muri website. It is not real money or an official price.',
  ];
  note.forEach((n) => { text('F4', 8, M, y, n, '0.35 0.45 0.4'); y -= 11; });

  // footer + assemble
  const total = pages.length;
  pages.forEach((p, i) => p.push(`BT /F4 8 Tf 0.45 0.55 0.5 rg ${M} 20 Td (${esc(`Ground Zero Muri - Player Stock Market  |  Page ${i + 1} of ${total}`)}) Tj ET`));

  const objs = [];
  const add = (s) => { objs.push(s); return objs.length; };
  add('<< /Type /Catalog /Pages 2 0 R >>');
  add(''); // pages placeholder
  add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>'); // F1 = 3
  add('<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>');         // F2 = 4
  add('<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold >>');    // F3 = 5
  add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');       // F4 = 6
  const kids = [];
  pages.forEach((p) => {
    const body = p.join('\n');
    const c = add(`<< /Length ${body.length} >>\nstream\n${body}\nendstream`);
    const pg = add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R /F4 6 0 R >> >> /Contents ${c} 0 R >>`);
    kids.push(`${pg} 0 R`);
  });
  objs[1] = `<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${kids.length} >>`;

  let out = '%PDF-1.4\n';
  const offs = [];
  objs.forEach((o, i) => { offs.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const xref = out.length;
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + offs.map((o) => String(o).padStart(10, '0') + ' 00000 n \n').join('');
  out += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return Buffer.from(out, 'latin1');
}
