// Draws a shareable Instagram card for an event on a <canvas> (no packages, runs in the browser).
export const THEMES = [
  { n: 'Neon Cyan', a: '#22D3EE', b: '#EC4899', c: '#7C3AED', bg: '#050B1A' },
  { n: 'Gold Fire', a: '#FFC83D', b: '#F97316', c: '#EC4899', bg: '#0C0603' },
  { n: 'Green Pulse', a: '#22FF88', b: '#06B6D4', c: '#A3E635', bg: '#030A06' },
  { n: 'Purple Haze', a: '#A855F7', b: '#F472B6', c: '#38BDF8', bg: '#09041A' },
  { n: 'Red Blaze', a: '#FB3B5C', b: '#FFB020', c: '#F472B6', bg: '#10040A' },
];

import { qrMatrix } from './qr.js';

const W = 1080;
const IST = 'Asia/Kolkata';

function fams() {
  let head = 'Impact', body = 'system-ui';
  try {
    const cs = getComputedStyle(document.documentElement);
    const h = cs.getPropertyValue('--font-head').trim();
    const b = cs.getPropertyValue('--font-body').trim();
    if (h) head = h + ', Impact';
    if (b) body = b + ', system-ui';
  } catch (e) {}
  return { head: head + ', sans-serif', body: body + ', sans-serif' };
}
function loadImg(src) {
  return new Promise((res) => {
    const i = new Image();
    if (!/^data:/.test(src)) i.crossOrigin = 'anonymous';
    i.onload = () => res(i);
    i.onerror = () => res(null);
    i.src = src;
  });
}
function parts(iso) {
  const d = new Date(iso);
  const f = (o) => new Intl.DateTimeFormat('en-IN', { timeZone: IST, ...o }).format(d);
  return { day: f({ day: 'numeric' }), mon: f({ month: 'short' }).toUpperCase(), wk: f({ weekday: 'long' }).toUpperCase(), year: f({ year: 'numeric' }), time: f({ hour: 'numeric', minute: '2-digit', hour12: true }).toUpperCase() };
}
function whenLabel(iso) {
  const ist = (x) => new Date(new Date(x).toLocaleString('en-US', { timeZone: IST })).setHours(0, 0, 0, 0);
  const d = Math.round((ist(iso) - ist(Date.now())) / 86400000);
  return d < 0 ? '' : d === 0 ? 'TODAY' : d === 1 ? 'TOMORROW' : `IN ${d} DAYS`;
}
function wrap(ctx, text, maxW) {
  const words = String(text || '').split(/\s+/).filter(Boolean), lines = [];
  let cur = '';
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w;
    if (ctx.measureText(t).width <= maxW || !cur) cur = t; else { lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines;
}
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function skewBox(ctx, x, y, w, h, fill, sk = -0.18, glow) {
  ctx.save();
  ctx.translate(x, y + h); ctx.transform(1, 0, sk, 1, 0, 0); ctx.translate(0, -h);
  if (glow) { ctx.shadowColor = glow; ctx.shadowBlur = 28; }
  ctx.fillStyle = fill; ctx.fillRect(0, 0, w, h);
  ctx.restore();
}
function clipText(ctx, s, maxW) {
  if (ctx.measureText(s).width <= maxW) return s;
  while (s.length > 1 && ctx.measureText(s + '…').width > maxW) s = s.slice(0, -1);
  return s.trim() + '…';
}

export async function drawEventCard(canvas, ev, opt = {}) {
  const T = opt.theme || THEMES[0];
  const story = opt.format === 'story';
  const H = story ? 1920 : 1350;
  const tok = (canvas.__tok = (canvas.__tok || 0) + 1);
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const F = fams();
  try { await Promise.all([document.fonts.load(`400 80px ${F.head}`), document.fonts.load(`700 30px ${F.body}`)]); } catch (e) {}
  const img = ev.image_url ? await loadImg(ev.image_url) : null;
  const logo = await loadImg('/logo.jpg');
  if (canvas.__tok !== tok) return { aborted: true };

  const p = parts(ev.starts_at);
  const up = new Date(ev.starts_at).getTime() >= Date.now() - 3 * 3600e3;
  const Y = story
    ? { heroT: 230, heroBL: 1000, heroBR: 900, title: 1060, titleMax: 370, info: 1480, qr: 1466, cta: 1772 }
    : { heroT: 170, heroBL: 640, heroBR: 550, title: 672, titleMax: 240, info: 985, qr: 928, cta: 1218 };

  // ---- background
  ctx.fillStyle = T.bg; ctx.fillRect(0, 0, W, H);
  let g = ctx.createRadialGradient(W, 0, 20, W, 0, 900); g.addColorStop(0, T.b + '88'); g.addColorStop(1, 'transparent'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  g = ctx.createRadialGradient(0, H, 20, 0, H, 900); g.addColorStop(0, T.a + '66'); g.addColorStop(1, 'transparent'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = 0.06; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
  for (let x = 0; x < W + H; x += 54) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x - H, H); ctx.stroke(); }
  ctx.restore();

  // ---- hero (photo or art) with angled bottom
  ctx.save();
  ctx.beginPath(); ctx.moveTo(0, Y.heroT); ctx.lineTo(W, Y.heroT); ctx.lineTo(W, Y.heroBR); ctx.lineTo(0, Y.heroBL); ctx.closePath(); ctx.clip();
  const hh = Y.heroBL - Y.heroT;
  if (img) {
    const s = Math.max(W / img.width, hh / img.height);
    ctx.drawImage(img, (W - img.width * s) / 2, Y.heroT + (hh - img.height * s) / 2, img.width * s, img.height * s);
    g = ctx.createLinearGradient(0, Y.heroT, 0, Y.heroBL); g.addColorStop(0, T.bg + '55'); g.addColorStop(0.6, 'transparent'); g.addColorStop(1, T.bg + 'CC'); ctx.fillStyle = g; ctx.fillRect(0, Y.heroT, W, hh);
    ctx.globalCompositeOperation = 'overlay'; g = ctx.createLinearGradient(0, 0, W, 0); g.addColorStop(0, T.a + '99'); g.addColorStop(1, T.b + '99'); ctx.fillStyle = g; ctx.fillRect(0, Y.heroT, W, hh); ctx.globalCompositeOperation = 'source-over';
  } else {
    g = ctx.createLinearGradient(0, Y.heroT, W, Y.heroBL); g.addColorStop(0, T.c); g.addColorStop(0.55, T.b); g.addColorStop(1, T.a); ctx.fillStyle = g; ctx.fillRect(0, Y.heroT, W, hh);
    ctx.globalAlpha = 0.16; ctx.fillStyle = '#000'; for (let x = -200; x < W + 200; x += 120) { ctx.beginPath(); ctx.moveTo(x, Y.heroT); ctx.lineTo(x + 60, Y.heroT); ctx.lineTo(x - 140, Y.heroBL); ctx.lineTo(x - 200, Y.heroBL); ctx.fill(); }
    ctx.globalAlpha = 0.3; ctx.font = `${story ? 760 : 620}px ${F.head}`; ctx.textAlign = 'center'; ctx.lineWidth = 6; ctx.strokeStyle = '#fff';
    ctx.strokeText(p.day, W / 2 + 40, Y.heroT + hh * 0.86);
    ctx.globalAlpha = 1; ctx.textAlign = 'left';
  }
  ctx.restore();
  // neon edge under the hero
  ctx.save(); ctx.shadowColor = T.a; ctx.shadowBlur = 30; ctx.strokeStyle = T.a; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, Y.heroBL); ctx.lineTo(W, Y.heroBR); ctx.stroke(); ctx.restore();

  // ---- top bar: logo + site name
  if (logo) { ctx.save(); rr(ctx, 56, 52, 92, 92, 18); ctx.clip(); ctx.drawImage(logo, 56, 52, 92, 92); ctx.restore(); ctx.save(); ctx.strokeStyle = T.a; ctx.lineWidth = 4; ctx.shadowColor = T.a; ctx.shadowBlur = 16; rr(ctx, 56, 52, 92, 92, 18); ctx.stroke(); ctx.restore(); }
  const lx = logo ? 170 : 60;
  ctx.fillStyle = '#fff'; ctx.font = `44px ${F.head}`; ctx.shadowColor = T.a; ctx.shadowBlur = 18; ctx.fillText('GROUND ZERO MURI', lx, 100); ctx.shadowBlur = 0;
  ctx.fillStyle = T.a; ctx.font = `700 24px ${F.body}`; ctx.fillText('KASIGODA  ·  MURI  ·  JHARKHAND', lx, 136);

  // ---- tag + countdown chips on the hero
  const tag = (up ? 'UPCOMING EVENT' : 'PAST EVENT') + (ev.kind ? '  ·  ' + String(ev.kind).toUpperCase() : '');
  ctx.font = `800 30px ${F.body}`;
  const tw = ctx.measureText(tag).width + 60;
  skewBox(ctx, 52, Y.heroT + 34, tw, 64, T.a, -0.2, T.a);
  ctx.fillStyle = '#031018'; ctx.fillText(tag, 52 + 30 - 8, Y.heroT + 78);
  const wl = up ? whenLabel(ev.starts_at) : '';
  if (wl) {
    ctx.font = `46px ${F.head}`; const ww = ctx.measureText(wl).width + 56;
    skewBox(ctx, W - ww - 50, Y.heroT + 30, ww, 74, T.b, -0.2, T.b);
    ctx.fillStyle = '#fff'; ctx.fillText(wl, W - ww - 50 + 24, Y.heroT + 83);
  }

  // ---- title (big 3D italic)
  const maxW = W - 130;
  let size = story ? 170 : 150, lines;
  for (; size >= 62; size -= 4) {
    ctx.font = `${size}px ${F.head}`;
    lines = wrap(ctx, String(ev.title || '').toUpperCase(), maxW);
    const fits = lines.length <= 3 && lines.every((l) => ctx.measureText(l).width <= maxW) && lines.length * size * 1.0 <= Y.titleMax;
    if (fits) break;
  }
  ctx.save();
  ctx.translate(60, Y.title); ctx.transform(1, 0, -0.16, 1, 0, 0);
  ctx.font = `${size}px ${F.head}`; ctx.textBaseline = 'top';
  lines.forEach((ln, i) => {
    const y = i * size * 1.0;
    for (let k = 10; k >= 1; k--) { ctx.fillStyle = k > 5 ? '#1b0b3a' : T.c; ctx.fillText(ln, k * 1.6, y + k * 2.2); }
    ctx.shadowColor = T.a; ctx.shadowBlur = 36;
    const tg = ctx.createLinearGradient(0, y, 0, y + size); tg.addColorStop(0, '#FFFFFF'); tg.addColorStop(1, '#BFEFFF'); ctx.fillStyle = tg; ctx.fillText(ln, 0, y); ctx.shadowBlur = 0;
  });
  ctx.restore();

  // ---- info row: date box + details
  const iy = Y.info;
  skewBox(ctx, 56, iy, 230, 170, T.b, -0.12, T.b);
  g = ctx.createLinearGradient(0, iy, 0, iy + 170); g.addColorStop(0, T.a); g.addColorStop(1, T.b);
  skewBox(ctx, 56, iy, 230, 170, g, -0.12, T.a);
  ctx.textAlign = 'center'; ctx.fillStyle = '#031018';
  ctx.font = `110px ${F.head}`; ctx.fillText(p.day, 56 + 112, iy + 118);
  ctx.font = `46px ${F.head}`; ctx.fillText(p.mon, 56 + 112, iy + 160);
  ctx.textAlign = 'left';
  const dx = 330, dw = opt.url ? 420 : W - dx - 50;
  ctx.fillStyle = T.a; ctx.font = `800 30px ${F.body}`; ctx.fillText(`${p.wk}  ·  ${p.year}`, dx, iy + 38);
  ctx.fillStyle = '#fff'; ctx.font = `64px ${F.head}`; ctx.fillText(p.time, dx, iy + 106);
  const vline = [ev.sport || 'All sports', ev.venue].filter(Boolean).join('  ·  ');
  ctx.font = `700 31px ${F.body}`; ctx.fillStyle = '#E6F1FF'; ctx.fillText(clipText(ctx, vline, dw), dx, iy + 156);

  // ---- QR code: scan karke seedha isi event par
  if (opt.url) {
    const m = qrMatrix(opt.url), n = m.length;
    const box = 250, qx = W - box - 56, qy = Y.qr;
    ctx.save(); ctx.shadowColor = T.a; ctx.shadowBlur = 40; ctx.fillStyle = '#fff'; rr(ctx, qx, qy, box, box, 20); ctx.fill(); ctx.restore();
    ctx.save(); g = ctx.createLinearGradient(qx, qy, qx + box, qy + box); g.addColorStop(0, T.a); g.addColorStop(1, T.b);
    ctx.strokeStyle = g; ctx.lineWidth = 8; rr(ctx, qx - 4, qy - 4, box + 8, box + 8, 24); ctx.stroke(); ctx.restore();
    const cell = Math.floor(box / (n + 6)), off = Math.floor((box - cell * n) / 2);
    ctx.fillStyle = '#000';
    m.forEach((row, r) => row.forEach((on, c) => { if (on) ctx.fillRect(qx + off + c * cell, qy + off + r * cell, cell, cell); }));
    ctx.textAlign = 'center'; ctx.fillStyle = T.a; ctx.font = `800 23px ${F.body}`;
    ctx.fillText('SCAN KARO · EVENT DEKHO', qx + box / 2, qy + box + 32, box + 40);
    ctx.textAlign = 'left';
  }

  // ---- CTA bar
  const cy = Y.cta;
  g = ctx.createLinearGradient(0, 0, W, 0); g.addColorStop(0, T.c); g.addColorStop(0.5, T.b); g.addColorStop(1, T.a);
  skewBox(ctx, 40, cy, W - 40, 78, g, -0.1, T.b);
  ctx.fillStyle = '#fff'; ctx.font = `44px ${F.head}`;
  ctx.fillText('FULL DETAILS  →', 76, cy + 56);
  ctx.font = `800 30px ${F.body}`; ctx.textAlign = 'right';
  ctx.fillText(opt.host || 'groundzero-muri', W - 70, cy + 51);
  ctx.textAlign = 'left';
  ctx.font = `700 24px ${F.body}`; ctx.fillStyle = '#9FB4D0';
  ctx.fillText('Instagram  @ground_zero_muri   ·   One ground. Many sports.', 60, cy + 78 + 32);

  // ---- neon frame
  ctx.save(); g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, T.a); g.addColorStop(0.5, T.b); g.addColorStop(1, T.c);
  ctx.strokeStyle = g; ctx.lineWidth = 7; ctx.shadowColor = T.a; ctx.shadowBlur = 26; rr(ctx, 14, 14, W - 28, H - 28, 34); ctx.stroke(); ctx.restore();
  return { imageOk: !ev.image_url || !!img };
}
