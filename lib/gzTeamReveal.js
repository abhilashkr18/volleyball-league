// Draws a "Squad Reveal" poster for one auction team on a <canvas> (browser only, no packages). Includes a QR code.
import { qrMatrix } from '@/lib/qrMatch';

export const THEMES = [
  { n: 'Neon Cyan', a: '#22D3EE', b: '#EC4899', c: '#7C3AED', bg: '#050B1A' },
  { n: 'Gold Fire', a: '#FFC83D', b: '#F97316', c: '#EC4899', bg: '#0C0603' },
  { n: 'Green Pulse', a: '#22FF88', b: '#06B6D4', c: '#A3E635', bg: '#030A06' },
  { n: 'Purple Haze', a: '#A855F7', b: '#F472B6', c: '#38BDF8', bg: '#09041A' },
  { n: 'Red Blaze', a: '#FB3B5C', b: '#FFB020', c: '#F472B6', bg: '#10040A' },
];
const W = 1080;

function fams() {
  let head = 'Impact', body = 'system-ui';
  try {
    const cs = getComputedStyle(document.documentElement);
    const h = cs.getPropertyValue('--font-head').trim(), b = cs.getPropertyValue('--font-body').trim();
    if (h) head = h + ', Impact';
    if (b) body = b + ', system-ui';
  } catch (e) {}
  return { head: head + ', sans-serif', body: body + ', sans-serif' };
}
const loadImg = (src, cors) => new Promise((res) => {
  if (!src) return res(null);
  const i = new Image();
  if (cors) i.crossOrigin = 'anonymous';
  i.onload = () => res(i); i.onerror = () => res(null); i.src = src;
});
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function skewBox(ctx, x, y, w, h, fill, sk = -0.18, glow) {
  ctx.save(); ctx.translate(x, y + h); ctx.transform(1, 0, sk, 1, 0, 0); ctx.translate(0, -h);
  if (glow) { ctx.shadowColor = glow; ctx.shadowBlur = 26; }
  ctx.fillStyle = fill; ctx.fillRect(0, 0, w, h); ctx.restore();
}
function clip(ctx, s, maxW) {
  s = String(s || '');
  if (ctx.measureText(s).width <= maxW) return s;
  while (s.length > 1 && ctx.measureText(s + '…').width > maxW) s = s.slice(0, -1);
  return s.trim() + '…';
}
function wrap(ctx, text, maxW) {
  const words = String(text || '').split(/\s+/).filter(Boolean), lines = [];
  let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width <= maxW || !cur) cur = t; else { lines.push(cur); cur = w; } }
  if (cur) lines.push(cur);
  return lines;
}
const inr = (v) => `₹${Number(v || 0).toLocaleString('en-IN')}`;
const ini = (n) => String(n || '?').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';

function drawQr(ctx, text, x, y, size, dark) {
  const m = qrMatrix(text);
  if (!m) return false;
  const n = m.length, q = 2, cell = Math.floor(size / (n + q * 2)), total = cell * (n + q * 2);
  const ox = x + Math.floor((size - total) / 2), oy = y + Math.floor((size - total) / 2);
  ctx.fillStyle = '#fff'; ctx.fillRect(x, y, size, size); ctx.fillStyle = dark;
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (m[r][c]) ctx.fillRect(ox + (c + q) * cell, oy + (r + q) * cell, cell, cell);
  return true;
}

// team: { name, owner, logo, comp, purse, players: [{ name, skill, price, photo, foreign }], url }
export async function drawTeamReveal(canvas, team, opt = {}) {
  const T = opt.theme || THEMES[0];
  const story = opt.format === 'story';
  const H = story ? 1920 : 1350;
  const tok = (canvas.__tok = (canvas.__tok || 0) + 1);
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const F = fams();
  try { await Promise.all([document.fonts.load(`400 80px ${F.head}`), document.fonts.load(`700 30px ${F.body}`)]); } catch (e) {}
  const players = [...(team.players || [])].sort((a, b) => (b.price || 0) - (a.price || 0));
  const cap = story ? 18 : 14;
  const shown = players.slice(0, cap);
  const [gz, logo, ...photos] = await Promise.all([loadImg('/logo.jpg'), loadImg(team.logo, true), ...shown.map((p) => loadImg(p.photo, true))]);
  if (canvas.__tok !== tok) return { aborted: true };

  // background
  ctx.fillStyle = T.bg; ctx.fillRect(0, 0, W, H);
  let g = ctx.createRadialGradient(W * 0.15, 220, 40, W * 0.15, 220, 760); g.addColorStop(0, T.a + '66'); g.addColorStop(1, 'transparent'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  g = ctx.createRadialGradient(W * 0.95, H * 0.9, 40, W * 0.95, H * 0.9, 760); g.addColorStop(0, T.b + '55'); g.addColorStop(1, 'transparent'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = 0.06; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
  for (let x = 0; x < W + H; x += 54) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x - H, H); ctx.stroke(); }
  ctx.restore();

  // header: GZ logo + name, QR at the right
  const qs = 120;
  if (gz) { ctx.save(); rr(ctx, 56, 48, 92, 92, 18); ctx.clip(); ctx.drawImage(gz, 56, 48, 92, 92); ctx.restore(); }
  const lx = gz ? 170 : 60;
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#fff'; ctx.font = `42px ${F.head}`; ctx.shadowColor = T.a; ctx.shadowBlur = 16; ctx.fillText('GROUND ZERO MURI', lx, 96); ctx.shadowBlur = 0;
  ctx.fillStyle = T.a; ctx.font = `700 22px ${F.body}`; ctx.fillText('KASIGODA  ·  MURI  ·  JHARKHAND', lx, 130);
  const qx = W - 56 - qs;
  ctx.save(); ctx.shadowColor = T.a; ctx.shadowBlur = 22; rr(ctx, qx - 8, 40, qs + 16, qs + 16, 14); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore();
  const okQ = drawQr(ctx, team.url || '', qx, 48, qs, '#050B1A');

  // chip
  const chip = `${team.comp ? team.comp.toUpperCase() + '  ·  ' : ''}SQUAD REVEAL`;
  ctx.font = `38px ${F.head}`; const cw = ctx.measureText(chip).width + 64;
  skewBox(ctx, 52, 186, Math.min(cw, W - 110), 64, T.a, -0.2, T.a);
  ctx.fillStyle = '#031018'; ctx.fillText(clip(ctx, chip, W - 200), 52 + 28, 186 + 46);

  // crest + team name
  const cy = 360, R = 100, cx = 176;
  ctx.save(); ctx.shadowColor = T.b; ctx.shadowBlur = 44;
  g = ctx.createRadialGradient(cx - 30, cy - 40, 10, cx, cy, R); g.addColorStop(0, '#fff'); g.addColorStop(0.3, T.b); g.addColorStop(1, '#0b0b1a');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  if (logo) { ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R - 6, 0, Math.PI * 2); ctx.clip(); ctx.fillStyle = '#fff'; ctx.fillRect(cx - R, cy - R, R * 2, R * 2); ctx.drawImage(logo, cx - R + 6, cy - R + 6, (R - 6) * 2, (R - 6) * 2); ctx.restore(); }
  else { ctx.fillStyle = '#05060c'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `${R}px ${F.head}`; ctx.fillText(ini(team.name), cx, cy + 6); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; }
  ctx.lineWidth = 6; ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy, R - 3, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 3; ctx.strokeStyle = T.a; ctx.beginPath(); ctx.arc(cx, cy, R + 12, 0, Math.PI * 2); ctx.stroke();

  const nx = 320, nw = W - nx - 56;
  let size = 112, lines;
  for (; size >= 52; size -= 4) { ctx.font = `${size}px ${F.head}`; lines = wrap(ctx, String(team.name || 'TEAM').toUpperCase(), nw); if (lines.length <= 2 && lines.every((l) => ctx.measureText(l).width <= nw)) break; }
  ctx.font = `${size}px ${F.head}`;
  const blockH = lines.length * size * 1.0;
  let ty = cy - blockH / 2 - 10 + size * 0.9;
  lines.forEach((ln, i) => {
    const yy = ty + i * size;
    for (let k = 7; k >= 1; k--) { ctx.fillStyle = '#12082a'; ctx.fillText(ln, nx + k * 1.3, yy + k * 1.8); }
    ctx.shadowColor = T.a; ctx.shadowBlur = 26; ctx.fillStyle = '#fff'; ctx.fillText(ln, nx, yy); ctx.shadowBlur = 0;
  });
  if (team.owner) {
    ctx.font = `800 30px ${F.body}`; ctx.fillStyle = T.a;
    ctx.fillText(clip(ctx, `👑 OWNER: ${String(team.owner).toUpperCase()}`, nw), nx, ty + (lines.length - 1) * size + 52);
  }

  // squad grid
  const top = 520, bottom = story ? 1560 : 1110;
  const n = shown.length;
  const cols = 2, rows = Math.max(1, Math.ceil(n / cols));
  const gap = 12, rh = Math.min(story ? 128 : 84, Math.floor((bottom - top - gap * (rows - 1)) / rows));
  const cwid = (W - 112 - 16) / 2;
  const topBuy = shown[0] ? shown[0].price : null;
  if (!n) { ctx.fillStyle = '#9FB4D0'; ctx.textAlign = 'center'; ctx.font = `700 34px ${F.body}`; ctx.fillText('Squad abhi khali hai', W / 2, top + 80); ctx.textAlign = 'left'; }
  shown.forEach((p, i) => {
    const col = Math.floor(i / rows), row = i % rows; // fill the left column first (highest price on top)
    const x = 56 + col * (cwid + 16), y = top + row * (rh + gap);
    const star = i === 0 && n > 1;
    ctx.save();
    if (star) { ctx.shadowColor = '#FFC83D'; ctx.shadowBlur = 20; }
    rr(ctx, x, y, cwid, rh, 16); ctx.fillStyle = star ? 'rgba(255,200,61,.16)' : 'rgba(255,255,255,.07)'; ctx.fill();
    ctx.lineWidth = star ? 3 : 1.5; ctx.strokeStyle = star ? '#FFC83D' : 'rgba(255,255,255,.22)'; ctx.stroke(); ctx.restore();
    const ar = rh / 2 - 8, ax = x + 10 + ar, ay = y + rh / 2;
    ctx.save(); ctx.beginPath(); ctx.arc(ax, ay, ar, 0, Math.PI * 2); ctx.clip();
    const ph = photos[i];
    if (ph) { const s = Math.max((ar * 2) / ph.width, (ar * 2) / ph.height); ctx.drawImage(ph, ax - (ph.width * s) / 2, ay - (ph.height * s) / 2, ph.width * s, ph.height * s); }
    else { ctx.fillStyle = T.c; ctx.fillRect(ax - ar, ay - ar, ar * 2, ar * 2); }
    ctx.restore();
    if (!ph) { ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `${Math.round(ar * 0.95)}px ${F.head}`; ctx.fillText(ini(p.name), ax, ay + 2); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; }
    ctx.lineWidth = 3; ctx.strokeStyle = star ? '#FFC83D' : T.a; ctx.beginPath(); ctx.arc(ax, ay, ar, 0, Math.PI * 2); ctx.stroke();
    const tx = ax + ar + 14;
    ctx.font = `${Math.round(rh * 0.28)}px ${F.head}`; const price = inr(p.price); const pw = ctx.measureText(price).width;
    ctx.fillStyle = star ? '#FFC83D' : T.a; ctx.fillText(price, x + cwid - 14 - pw, y + rh / 2 + rh * 0.1);
    const nmW = cwid - (tx - x) - pw - 28;
    ctx.fillStyle = '#fff'; ctx.font = `800 ${Math.round(rh * 0.3)}px ${F.body}`; ctx.fillText(clip(ctx, (star ? '★ ' : '') + p.name, nmW), tx, y + rh * 0.45);
    ctx.fillStyle = '#9FB4D0'; ctx.font = `700 ${Math.round(rh * 0.22)}px ${F.body}`;
    ctx.fillText(clip(ctx, [p.skill, p.foreign ? 'Guest' : ''].filter(Boolean).join(' · ') || ' ', nmW), tx, y + rh * 0.75);
  });
  if (players.length > cap) { ctx.fillStyle = '#9FB4D0'; ctx.font = `700 24px ${F.body}`; ctx.textAlign = 'right'; ctx.fillText(`+${players.length - cap} aur players`, W - 56, bottom + 28); ctx.textAlign = 'left'; }

  // stats panel
  const sy = story ? 1640 : 1135, sh = 100;
  const spent = players.reduce((s, p) => s + (Number(p.price) || 0), 0);
  const boxes = [['PLAYERS', String(players.length)], ['TOTAL SPENT', inr(spent)], ['PURSE LEFT', team.purse != null ? inr(Math.max(0, Number(team.purse) - spent)) : '—']];
  const bw = (W - 112 - 24) / 3;
  boxes.forEach(([lb, v], i) => {
    const x = 56 + i * (bw + 12);
    skewBox(ctx, x, sy, bw, sh, i === 1 ? T.b : 'rgba(255,255,255,.1)', -0.08, i === 1 ? T.b : null);
    ctx.textAlign = 'center'; ctx.fillStyle = i === 1 ? '#fff' : T.a; ctx.font = `800 20px ${F.body}`; ctx.fillText(lb, x + bw / 2, sy + 30);
    ctx.fillStyle = '#fff'; let fs = 46; ctx.font = `${fs}px ${F.head}`; while (ctx.measureText(v).width > bw - 24 && fs > 24) { fs -= 2; ctx.font = `${fs}px ${F.head}`; }
    ctx.fillText(v, x + bw / 2, sy + 78); ctx.textAlign = 'left';
  });

  // footer
  ctx.fillStyle = '#C7D4E6'; ctx.font = `700 24px ${F.body}`; ctx.textAlign = 'center';
  ctx.fillText(`Scan karo: poori squad aur live auction  ·  ${opt.host || ''}`, W / 2, sy + sh + 38);
  ctx.fillStyle = '#7E96BD'; ctx.font = `700 22px ${F.body}`; ctx.fillText('Instagram  @ground_zero_muri   ·   One ground. Many sports.', W / 2, sy + sh + 72);
  ctx.textAlign = 'left';

  ctx.save(); g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, T.a); g.addColorStop(0.5, T.b); g.addColorStop(1, T.c);
  ctx.strokeStyle = g; ctx.lineWidth = 7; ctx.shadowColor = T.a; ctx.shadowBlur = 24; rr(ctx, 14, 14, W - 28, H - 28, 34); ctx.stroke(); ctx.restore();
  return { qrOk: okQ };
}
