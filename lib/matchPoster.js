// Draws a "Match Day" poster for a match on a <canvas> (no packages, runs in the browser). Includes a scannable QR code.
import { qrMatrix } from '@/lib/qrMatch';

export const THEMES = [
  { n: 'Neon Cyan', a: '#22D3EE', b: '#EC4899', c: '#7C3AED', bg: '#050B1A' },
  { n: 'Gold Fire', a: '#FFC83D', b: '#F97316', c: '#EC4899', bg: '#0C0603' },
  { n: 'Green Pulse', a: '#22FF88', b: '#06B6D4', c: '#A3E635', bg: '#030A06' },
  { n: 'Purple Haze', a: '#A855F7', b: '#F472B6', c: '#38BDF8', bg: '#09041A' },
  { n: 'Red Blaze', a: '#FB3B5C', b: '#FFB020', c: '#F472B6', bg: '#10040A' },
];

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
  return new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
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
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width <= maxW || !cur) cur = t; else { lines.push(cur); cur = w; } }
  if (cur) lines.push(cur);
  return lines;
}
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function skewBox(ctx, x, y, w, h, fill, sk = -0.18, glow) {
  ctx.save(); ctx.translate(x, y + h); ctx.transform(1, 0, sk, 1, 0, 0); ctx.translate(0, -h);
  if (glow) { ctx.shadowColor = glow; ctx.shadowBlur = 28; }
  ctx.fillStyle = fill; ctx.fillRect(0, 0, w, h); ctx.restore();
}
function clipText(ctx, s, maxW) {
  if (ctx.measureText(s).width <= maxW) return s;
  while (s.length > 1 && ctx.measureText(s + '…').width > maxW) s = s.slice(0, -1);
  return s.trim() + '…';
}
const initials = (n) => String(n || '?').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';

function drawQr(ctx, text, x, y, size, dark) {
  const m = qrMatrix(text);
  if (!m) return false;
  const n = m.length, q = 2; // quiet zone in modules (inside the white plate)
  const cell = Math.floor(size / (n + q * 2));
  const total = cell * (n + q * 2);
  const ox = x + Math.floor((size - total) / 2), oy = y + Math.floor((size - total) / 2);
  ctx.fillStyle = '#fff'; ctx.fillRect(x, y, size, size);
  ctx.fillStyle = dark;
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (m[r][c]) ctx.fillRect(ox + (c + q) * cell, oy + (r + q) * cell, cell, cell);
  return true;
}

function crest(ctx, cx, cy, R, name, col, F) {
  ctx.save();
  ctx.shadowColor = col; ctx.shadowBlur = 50;
  let g = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.4, R * 0.1, cx, cy, R);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.25, col); g.addColorStop(1, '#0b0b1a');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0; ctx.lineWidth = 8; ctx.strokeStyle = '#fff'; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.arc(cx, cy, R - 4, 0, Math.PI * 2); ctx.stroke();
  ctx.globalAlpha = 1; ctx.lineWidth = 3; ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(cx, cy, R + 14, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#05060c'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `${Math.round(R * 1.05)}px ${F.head}`;
  ctx.fillText(initials(name), cx, cy + R * 0.06);
  ctx.restore();
}

function teamName(ctx, name, cx, y, maxW, F, col, maxSize, maxH) {
  let size = maxSize, lines;
  for (; size >= 40; size -= 4) {
    ctx.font = `${size}px ${F.head}`;
    lines = wrap(ctx, String(name || '').toUpperCase(), maxW);
    if (lines.length <= 3 && lines.every((l) => ctx.measureText(l).width <= maxW) && lines.length * size * 1.02 <= maxH) break;
  }
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.font = `${size}px ${F.head}`;
  lines.forEach((ln, i) => {
    const yy = y + i * size * 1.02;
    for (let k = 7; k >= 1; k--) { ctx.fillStyle = '#12082a'; ctx.fillText(ln, cx + k * 1.3, yy + k * 1.8); }
    ctx.shadowColor = col; ctx.shadowBlur = 30; ctx.fillStyle = '#fff'; ctx.fillText(ln, cx, yy); ctx.shadowBlur = 0;
  });
  ctx.restore();
}

// m: { id, a, b, comp, round, sport, icon, at (ISO), venue, wx: {icon, temp, rain} | null }
export async function drawMatchPoster(canvas, m, opt = {}) {
  const T = opt.theme || THEMES[0];
  const story = opt.format === 'story';
  const H = story ? 1920 : 1350;
  const tok = (canvas.__tok = (canvas.__tok || 0) + 1);
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const F = fams();
  try { await Promise.all([document.fonts.load(`400 80px ${F.head}`), document.fonts.load(`700 30px ${F.body}`)]); } catch (e) {}
  const logo = await loadImg('/logo.jpg');
  if (canvas.__tok !== tok) return { aborted: true };

  const p = parts(m.at);
  const up = new Date(m.at).getTime() >= Date.now() - 3 * 3600e3;
  const S = story ? 1.42 : 1; // vertical stretch for story
  const y = (v) => Math.round(v * S);
  const url = `${opt.origin || ''}/matches/${m.id}`;

  // background: split into two team colours with an angled slash
  ctx.fillStyle = T.bg; ctx.fillRect(0, 0, W, H);
  let g = ctx.createLinearGradient(0, 0, W / 2, H); g.addColorStop(0, T.a + '55'); g.addColorStop(1, 'transparent');
  ctx.save(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W / 2 + 90, 0); ctx.lineTo(W / 2 - 90, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fillStyle = g; ctx.fill(); ctx.restore();
  g = ctx.createLinearGradient(W, 0, W / 2, H); g.addColorStop(0, T.b + '66'); g.addColorStop(1, 'transparent');
  ctx.save(); ctx.beginPath(); ctx.moveTo(W / 2 + 90, 0); ctx.lineTo(W, 0); ctx.lineTo(W, H); ctx.lineTo(W / 2 - 90, H); ctx.closePath(); ctx.fillStyle = g; ctx.fill(); ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.07; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
  for (let x = 0; x < W + H; x += 54) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x - H, H); ctx.stroke(); }
  ctx.restore();
  // neon slash
  ctx.save(); ctx.shadowColor = '#fff'; ctx.shadowBlur = 30; ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(W / 2 + 90, 0); ctx.lineTo(W / 2 - 90, H); ctx.stroke(); ctx.restore();

  // header
  if (logo) { ctx.save(); rr(ctx, 56, 52, 92, 92, 18); ctx.clip(); ctx.drawImage(logo, 56, 52, 92, 92); ctx.restore(); ctx.save(); ctx.strokeStyle = T.a; ctx.lineWidth = 4; ctx.shadowColor = T.a; ctx.shadowBlur = 16; rr(ctx, 56, 52, 92, 92, 18); ctx.stroke(); ctx.restore(); }
  const lx = logo ? 170 : 60;
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#fff'; ctx.font = `44px ${F.head}`; ctx.shadowColor = T.a; ctx.shadowBlur = 18; ctx.fillText('GROUND ZERO MURI', lx, 100); ctx.shadowBlur = 0;
  ctx.fillStyle = T.a; ctx.font = `700 24px ${F.body}`; ctx.fillText('KASIGODA  ·  MURI  ·  JHARKHAND', lx, 136);

  // MATCH DAY chip + countdown
  const wl = up ? whenLabel(m.at) : '';
  const tag = up ? 'MATCH DAY' : 'FULL TIME';
  ctx.font = `46px ${F.head}`; const tw = ctx.measureText(tag).width + 70;
  skewBox(ctx, 52, y(190), tw, 76, T.a, -0.2, T.a);
  ctx.fillStyle = '#031018'; ctx.fillText(tag, 52 + 30, y(190) + 56);
  if (wl) {
    ctx.font = `46px ${F.head}`; const ww = ctx.measureText(wl).width + 60;
    skewBox(ctx, W - ww - 50, y(190), ww, 76, T.b, -0.2, T.b);
    ctx.fillStyle = '#fff'; ctx.fillText(wl, W - ww - 50 + 26, y(190) + 56);
  }
  // competition line
  const comp = [m.icon, [m.comp, m.round].filter(Boolean).join('  ·  ')].filter(Boolean).join('  ');
  if (comp) {
    ctx.textAlign = 'center'; ctx.font = `800 34px ${F.body}`; ctx.fillStyle = '#E6F1FF'; ctx.shadowColor = T.a; ctx.shadowBlur = 14;
    ctx.fillText(clipText(ctx, comp.toUpperCase(), W - 120), W / 2, y(302)); ctx.shadowBlur = 0;
  }

  // teams
  const R = story ? 128 : 112, cyT = story ? 660 : 448;
  crest(ctx, 270, cyT, R, m.a, T.a, F);
  crest(ctx, 810, cyT, R, m.b, T.b, F);
  const nameY = cyT + R + (story ? 44 : 34);
  teamName(ctx, m.a, 270, nameY, 440, F, T.a, story ? 100 : 84, story ? 310 : 235);
  teamName(ctx, m.b, 810, nameY, 440, F, T.b, story ? 100 : 84, story ? 310 : 235);
  // VS
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `${story ? 200 : 170}px ${F.head}`;
  ctx.transform(1, 0, -0.16, 1, 0, 0);
  const vx = W / 2 + (cyT * 0.16), vy = cyT;
  for (let k = 12; k >= 1; k--) { ctx.fillStyle = k > 6 ? '#1b0b3a' : T.c; ctx.fillText('VS', vx + k * 1.5, vy + k * 2.2); }
  ctx.shadowColor = '#fff'; ctx.shadowBlur = 40; const vg = ctx.createLinearGradient(0, vy - 90, 0, vy + 90); vg.addColorStop(0, '#fff'); vg.addColorStop(1, '#FFE08A'); ctx.fillStyle = vg; ctx.fillText('VS', vx, vy);
  ctx.restore();

  // info strip: date box + time + weather
  const iy = story ? 1300 : 842;
  skewBox(ctx, 56, iy, 220, 160, T.b, -0.12, T.b);
  g = ctx.createLinearGradient(0, iy, 0, iy + 160); g.addColorStop(0, T.a); g.addColorStop(1, T.b);
  skewBox(ctx, 56, iy, 220, 160, g, -0.12, T.a);
  ctx.textAlign = 'center'; ctx.fillStyle = '#031018'; ctx.font = `104px ${F.head}`; ctx.fillText(p.day, 56 + 108, iy + 112);
  ctx.font = `44px ${F.head}`; ctx.fillText(p.mon, 56 + 108, iy + 152);
  ctx.textAlign = 'left';
  const dx = 316;
  ctx.fillStyle = T.a; ctx.font = `800 30px ${F.body}`; ctx.fillText(`${p.wk}  ·  ${p.year}`, dx, iy + 36);
  ctx.fillStyle = '#fff'; ctx.font = `76px ${F.head}`; ctx.fillText(p.time, dx, iy + 112);
  ctx.font = `700 29px ${F.body}`; ctx.fillStyle = '#E6F1FF'; ctx.fillText(clipText(ctx, '📍 ' + (m.venue || 'Ground Zero Muri'), W - dx - 50), dx, iy + 152);
  if (m.wx && up) {
    const txt = `${m.wx.icon}  ${m.wx.temp}°C   ☔ ${m.wx.rain}%`;
    ctx.font = `800 30px ${F.body}`; const bw = ctx.measureText(txt).width + 40;
    ctx.save(); rr(ctx, W - bw - 50, iy - 6, bw, 52, 26); ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.fill(); ctx.strokeStyle = T.a; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
    ctx.fillStyle = '#fff'; ctx.fillText(txt, W - bw - 50 + 20, iy + 30);
  }

  // bottom: QR plate + call to action
  const qs = story ? 270 : 200, qx = 60, qy = story ? 1560 : 1056;
  ctx.save(); ctx.shadowColor = T.a; ctx.shadowBlur = 36; rr(ctx, qx - 16, qy - 16, qs + 32, qs + 32 + 40, 26); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore();
  const okQ = drawQr(ctx, url, qx, qy, qs, '#050B1A');
  ctx.fillStyle = '#050B1A'; ctx.textAlign = 'center'; ctx.font = `30px ${F.head}`; ctx.fillText('SCAN KARO', qx + qs / 2, qy + qs + 34);
  const tx = qx + qs + 70;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff'; ctx.font = `${story ? 74 : 66}px ${F.head}`; ctx.shadowColor = T.b; ctx.shadowBlur = 24;
  ctx.fillText('LIVE SCORE', tx, qy + 60); ctx.fillText('& DETAILS', tx, qy + 60 + (story ? 80 : 72)); ctx.shadowBlur = 0;
  ctx.fillStyle = T.a; ctx.font = `800 28px ${F.body}`;
  ctx.fillText(clipText(ctx, (opt.host || 'groundzero-muri'), W - tx - 50), tx, qy + 60 + (story ? 80 : 72) + 52);
  ctx.fillStyle = '#9FB4D0'; ctx.font = `700 25px ${F.body}`;
  ctx.fillText('Instagram  @ground_zero_muri', tx, qy + 60 + (story ? 80 : 72) + 94);
  ctx.fillText('One ground. Many sports.', tx, qy + 60 + (story ? 80 : 72) + 130);

  // frame
  ctx.save(); g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, T.a); g.addColorStop(0.5, T.b); g.addColorStop(1, T.c);
  ctx.strokeStyle = g; ctx.lineWidth = 7; ctx.shadowColor = T.a; ctx.shadowBlur = 26; rr(ctx, 14, 14, W - 28, H - 28, 34); ctx.stroke(); ctx.restore();
  return { qrOk: okQ };
}
