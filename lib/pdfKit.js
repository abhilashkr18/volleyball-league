// Tiny dependency-free PDF writer: A4 pages, vector shapes, built-in Helvetica fonts, JPEG photos.
// Coordinates use a top-left origin in points (A4 = 595 x 842).
export const W = 595;
export const H = 842;

const W_REG = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
const W_BOLD = [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584];
const FONTS = { reg: ['F1', 'Helvetica', W_REG], bold: ['F2', 'Helvetica-Bold', W_BOLD], ital: ['F3', 'Helvetica-BoldOblique', W_BOLD] };

const num = (n) => Number(n.toFixed(2));
const rgb = (hex) => {
  const h = hex.replace('#', '');
  return [0, 2, 4].map((i) => num(parseInt(h.slice(i, i + 2), 16) / 255)).join(' ');
};
const clean = (s) => String(s ?? '').replace(/[^\x20-\x7E\xA0-\xFF]/g, '').replace(/[\\()]/g, (c) => '\\' + c);

export function textWidth(str, size, font = 'reg', charSpace = 0) {
  const table = FONTS[font][2];
  const s = String(str ?? '').replace(/[^\x20-\x7E]/g, '?');
  let w = 0;
  for (const ch of s) w += table[ch.charCodeAt(0) - 32] ?? 556;
  return (w / 1000) * size + charSpace * s.length;
}

export function fitText(str, size, font, maxW) {
  let s = String(str ?? '');
  if (textWidth(s, size, font) <= maxW) return s;
  while (s.length > 1 && textWidth(s + '...', size, font) > maxW) s = s.slice(0, -1);
  return s + '...';
}

// Reads width, height and colour space of a baseline or progressive JPEG.
export function parseJpeg(buf) {
  if (!buf || buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let i = 2;
  while (i + 9 < buf.length) {
    if (buf[i] !== 0xff) { i++; continue; }
    const m = buf[i + 1];
    if (m === 0xd8 || m === 0x01 || (m >= 0xd0 && m <= 0xd7)) { i += 2; continue; }
    const len = buf.readUInt16BE(i + 2);
    if ([0xc0, 0xc1, 0xc2].includes(m)) {
      const comps = buf[i + 9];
      if (![1, 3].includes(comps)) return null;
      return { data: buf, h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7), comps };
    }
    i += 2 + len;
  }
  return null;
}

export class Pdf {
  constructor() { this.pages = []; this.images = []; }
  addImage(jpeg) { this.images.push(jpeg); return this.images.length - 1; }
  addPage() { const p = new Page(this); this.pages.push(p); return p; }

  build() {
    const objs = [];
    const add = (b) => { objs.push(Buffer.isBuffer(b) ? b : Buffer.from(b, 'latin1')); return objs.length; };
    const cat = add(''), pagesId = add('');
    const fontIds = {};
    Object.values(FONTS).forEach(([key, base]) => {
      fontIds[key] = add(`<< /Type /Font /Subtype /Type1 /BaseFont /${base} /Encoding /WinAnsiEncoding >>`);
    });
    const imgIds = this.images.map((im) => add(Buffer.concat([
      Buffer.from(`<< /Type /XObject /Subtype /Image /Width ${im.w} /Height ${im.h} /ColorSpace /${im.comps === 1 ? 'DeviceGray' : 'DeviceRGB'} /BitsPerComponent 8 /Filter /DCTDecode /Length ${im.data.length} >>\nstream\n`, 'latin1'),
      im.data, Buffer.from('\nendstream', 'latin1'),
    ])));
    const pageIds = this.pages.map((pg) => {
      const body = Buffer.from(pg.ops.join('\n'), 'latin1');
      const cid = add(Buffer.concat([Buffer.from(`<< /Length ${body.length} >>\nstream\n`, 'latin1'), body, Buffer.from('\nendstream', 'latin1')]));
      const gs = [...pg.alphas].map((a) => `/G${Math.round(a * 100)} << /ca ${a} /CA ${a} >>`).join(' ');
      const xo = [...pg.imgs].map((i) => `/Im${i} ${imgIds[i]} 0 R`).join(' ');
      const fonts = Object.values(FONTS).map(([key]) => `/${key} ${fontIds[key]} 0 R`).join(' ');
      return add(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${W} ${H}] /Contents ${cid} 0 R /Resources << /Font << ${fonts} >> /ExtGState << ${gs} >> /XObject << ${xo} >> >> >>`);
    });
    objs[cat - 1] = Buffer.from(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`, 'latin1');
    objs[pagesId - 1] = Buffer.from(`<< /Type /Pages /Kids [${pageIds.map((i) => `${i} 0 R`).join(' ')}] /Count ${pageIds.length} >>`, 'latin1');
    const parts = [Buffer.from('%PDF-1.4\n', 'latin1')];
    const offsets = [];
    let pos = parts[0].length;
    objs.forEach((o, i) => {
      offsets.push(pos);
      const chunk = Buffer.concat([Buffer.from(`${i + 1} 0 obj\n`, 'latin1'), o, Buffer.from('\nendobj\n', 'latin1')]);
      parts.push(chunk);
      pos += chunk.length;
    });
    const xref = `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('');
    parts.push(Buffer.from(`${xref}trailer\n<< /Size ${objs.length + 1} /Root ${cat} 0 R >>\nstartxref\n${pos}\n%%EOF`, 'latin1'));
    return Buffer.concat(parts);
  }
}

class Page {
  constructor(pdf) { this.pdf = pdf; this.ops = []; this.alphas = new Set(); this.imgs = new Set(); }
  y(v) { return num(H - v); }
  alpha(a) { if (a == null || a >= 1) return false; this.alphas.add(a); this.ops.push(`/G${Math.round(a * 100)} gs`); return true; }
  wrap(a, fn) { this.ops.push('q'); this.alpha(a); fn(); this.ops.push('Q'); }
  rect(x, y, w, h, fill, a) { this.wrap(a, () => this.ops.push(`${rgb(fill)} rg ${num(x)} ${this.y(y + h)} ${num(w)} ${num(h)} re f`)); }
  path(points) { return points.map(([px, py], i) => `${num(px)} ${this.y(py)} ${i ? 'l' : 'm'}`).join(' ') + ' h'; }
  poly(points, { fill, stroke, lw = 1, a } = {}) {
    const op = fill && stroke ? 'B' : fill ? 'f' : 'S';
    this.wrap(a, () => this.ops.push(`${fill ? rgb(fill) + ' rg ' : ''}${stroke ? rgb(stroke) + ' RG ' : ''}${lw} w 1 j ${this.path(points)} ${op}`));
  }
  line(x1, y1, x2, y2, stroke, lw = 1, a, dash) {
    this.wrap(a, () => this.ops.push(`${rgb(stroke)} RG ${lw} w ${dash ? `[${dash}] 0 d ` : ''}${num(x1)} ${this.y(y1)} m ${num(x2)} ${this.y(y2)} l S`));
  }
  roundPath(x, y, w, h, r) {
    const k = 0.5523 * r, X = (v) => num(v), Y = (v) => this.y(v);
    return `${X(x + r)} ${Y(y)} m ${X(x + w - r)} ${Y(y)} l ${X(x + w - r + k)} ${Y(y)} ${X(x + w)} ${Y(y + r - k)} ${X(x + w)} ${Y(y + r)} c ${X(x + w)} ${Y(y + h - r)} l ${X(x + w)} ${Y(y + h - r + k)} ${X(x + w - r + k)} ${Y(y + h)} ${X(x + w - r)} ${Y(y + h)} c ${X(x + r)} ${Y(y + h)} l ${X(x + r - k)} ${Y(y + h)} ${X(x)} ${Y(y + h - r + k)} ${X(x)} ${Y(y + h - r)} c ${X(x)} ${Y(y + r)} l ${X(x)} ${Y(y + r - k)} ${X(x + r - k)} ${Y(y)} ${X(x + r)} ${Y(y)} c h`;
  }
  rrect(x, y, w, h, r, { fill, stroke, lw = 1, a } = {}) {
    const op = fill && stroke ? 'B' : fill ? 'f' : 'S';
    this.wrap(a, () => this.ops.push(`${fill ? rgb(fill) + ' rg ' : ''}${stroke ? rgb(stroke) + ' RG ' : ''}${lw} w ${this.roundPath(x, y, w, h, r)} ${op}`));
  }
  circlePath(cx, cy, r) { return this.roundPath(cx - r, cy - r, r * 2, r * 2, r); }
  circle(cx, cy, r, { fill, stroke, lw = 1, a } = {}) {
    const op = fill && stroke ? 'B' : fill ? 'f' : 'S';
    this.wrap(a, () => this.ops.push(`${fill ? rgb(fill) + ' rg ' : ''}${stroke ? rgb(stroke) + ' RG ' : ''}${lw} w ${this.circlePath(cx, cy, r)} ${op}`));
  }
  // Photo cropped to a circle, top-aligned like the website.
  photo(idx, cx, cy, r) {
    const im = this.pdf.images[idx];
    this.imgs.add(idx);
    const d = r * 2;
    let w = d, h = (d * im.h) / im.w, x = cx - r, y = cy - r;
    if (h < d) { h = d; w = (d * im.w) / im.h; x = cx - w / 2; }
    this.ops.push('q', `${this.circlePath(cx, cy, r)} W n`, `${num(w)} 0 0 ${num(h)} ${num(x)} ${this.y(y + h)} cm /Im${idx} Do`, 'Q');
  }
  text(str, x, y, { size = 12, font = 'reg', color = '#E0F2FE', align = 'left', cs = 0, a } = {}) {
    const s = String(str ?? '');
    const w = textWidth(s, size, font, cs);
    const px = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
    this.wrap(a, () => this.ops.push(`BT /${FONTS[font][0]} ${size} Tf ${cs} Tc ${rgb(color)} rg ${num(px)} ${this.y(y)} Td (${clean(s)}) Tj ET`));
  }
}
