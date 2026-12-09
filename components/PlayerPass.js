'use client';
import { useEffect, useRef, useState } from 'react';
import { qrMatrix } from '@/lib/qr';

const W = 1000, H = 1620, GOLD = '#F5B820', GREEN = '#22E58B';
let HEAD = 'Impact, sans-serif';
let BODY = 'Arial, sans-serif';

function loadImage(src) {
  return new Promise((resolve) => {
    if (!src) return resolve(null);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}
function rbox(x, X, Y, w, h, r) {
  x.beginPath();
  x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r);
  x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath();
}
function spaced(x, px) { try { x.letterSpacing = px + 'px'; } catch {} }
function fit(x, text, size, family, max, weight = '') {
  do { x.font = `${weight} ${size}px ${family}`.trim(); size -= 2; } while (x.measureText(text).width > max && size > 14);
}

function draw(x, pass, img, url) {
  const bg = x.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#13261e'); bg.addColorStop(0.45, '#08100c'); bg.addColorStop(1, '#000');
  x.fillStyle = bg; x.fillRect(0, 0, W, H);
  // diagonal light streaks
  [['rgba(34,229,139,.16)', 600, 760], ['rgba(245,184,32,.5)', 830, 870], ['rgba(34,229,139,.7)', 900, 912]].forEach(([c, a, b]) => {
    x.fillStyle = c; x.beginPath(); x.moveTo(a, 0); x.lineTo(b, 0); x.lineTo(b - 520, 760); x.lineTo(a - 520, 760); x.closePath(); x.fill();
  });
  // lanyard slot
  rbox(x, W / 2 - 80, 34, 160, 26, 13); x.fillStyle = '#000'; x.fill(); x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 3; x.stroke();

  x.textAlign = 'center';
  x.fillStyle = '#fff'; x.font = `64px ${HEAD}`; x.fillText('GROUND ZERO', W / 2, 150);
  x.fillStyle = GOLD; x.font = `700 28px ${BODY}`; spaced(x, 14); x.fillText('MURI  •  MEMBER PASS', W / 2, 196); spaced(x, 0);

  // photo ring
  const cx = W / 2, cy = 420, R = 170;
  const ring = x.createConicGradient ? x.createConicGradient(0, cx, cy) : x.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
  ring.addColorStop(0, GOLD); ring.addColorStop(0.35, GREEN); ring.addColorStop(0.7, '#38BDF8'); ring.addColorStop(1, GOLD);
  x.beginPath(); x.arc(cx, cy, R + 14, 0, Math.PI * 2); x.fillStyle = ring; x.shadowColor = 'rgba(34,229,139,.6)'; x.shadowBlur = 40; x.fill(); x.shadowBlur = 0;
  x.save(); x.beginPath(); x.arc(cx, cy, R, 0, Math.PI * 2); x.clip();
  if (img) { const s = Math.max((R * 2) / img.width, (R * 2) / img.height); x.drawImage(img, cx - (img.width * s) / 2, cy - (img.height * s) / 2, img.width * s, img.height * s); }
  else { x.fillStyle = '#111'; x.fillRect(cx - R, cy - R, R * 2, R * 2); x.fillStyle = GOLD; x.font = `220px ${HEAD}`; x.fillText(pass.name[0], cx, cy + 75); }
  x.restore();

  // name + id
  fit(x, pass.name.toUpperCase(), 92, HEAD, W - 120);
  x.fillStyle = '#fff'; x.shadowColor = 'rgba(34,229,139,.7)'; x.shadowBlur = 22; x.fillText(pass.name.toUpperCase(), W / 2, 700); x.shadowBlur = 0;
  x.fillStyle = GREEN; x.fillRect(W / 2 - 200, 726, 400, 4);
  x.fillStyle = GOLD; x.font = `700 40px ${BODY}`; spaced(x, 8); x.fillText(pass.code, W / 2, 790); spaced(x, 0);

  // chips: sports + since
  const sp = (pass.sports || []).slice(0, 4);
  if (sp.length) { x.fillStyle = '#fff'; spaced(x, 5); fit(x, sp.join('  •  ').toUpperCase(), 26, BODY, W - 140, '700'); x.fillText(sp.join('  •  ').toUpperCase(), W / 2, 850); spaced(x, 0); }
  if (pass.since) { x.fillStyle = '#9fe9c6'; x.font = `700 22px ${BODY}`; spaced(x, 6); x.fillText(`MEMBER SINCE ${pass.since}`, W / 2, 892); spaced(x, 0); }

  // QR panel
  let m = null;
  try { m = qrMatrix(url); } catch {}
  const px = 520, box = 560, bx = (W - box) / 2, by = 940;
  rbox(x, bx, by, box, box, 34); x.fillStyle = '#fff'; x.shadowColor = 'rgba(0,0,0,.7)'; x.shadowBlur = 30; x.fill(); x.shadowBlur = 0;
  if (m) {
    const n = m.length, quiet = 3, cell = Math.floor((px - 24) / (n + quiet * 2)), size = cell * (n + quiet * 2);
    const ox = bx + (box - size) / 2 + quiet * cell, oy = by + (box - size) / 2 + quiet * cell - 14;
    x.fillStyle = '#05110b';
    m.forEach((row, r) => row.forEach((on, c) => { if (on) x.fillRect(ox + c * cell, oy + r * cell, cell, cell); }));
  }
  x.fillStyle = '#05110b'; x.font = `700 26px ${BODY}`; spaced(x, 6); x.fillText('SCAN TO OPEN PROFILE', W / 2, by + box - 28); spaced(x, 0);

  x.fillStyle = '#7c8a83'; x.font = `22px ${BODY}`; x.fillText('Official Ground Zero Muri member pass', W / 2, H - 52);
  x.strokeStyle = GREEN; x.lineWidth = 8; x.strokeRect(24, 24, W - 48, H - 48);
  x.strokeStyle = GOLD; x.lineWidth = 2; x.strokeRect(40, 40, W - 80, H - 80);
}

export default function PlayerPass({ pass }) {
  const ref = useRef(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let live = true;
    (async () => {
      const img = await loadImage(pass.photo);
      if (!live || !ref.current) return;
      const css = getComputedStyle(ref.current);
      HEAD = `${css.getPropertyValue('--font-head') || 'Anton'}, Impact, sans-serif`;
      BODY = `${css.getPropertyValue('--font-body') || 'Barlow'}, Arial, sans-serif`;
      try { await Promise.all([document.fonts.load(`80px ${HEAD}`), document.fonts.load(`700 30px ${BODY}`)]); } catch {}
      if (!live || !ref.current) return;
      draw(ref.current.getContext('2d'), pass, img, `${window.location.origin}/players/${pass.code}`);
      setReady(true);
    })();
    return () => { live = false; };
  }, [pass]);

  function download() {
    ref.current.toBlob((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `${pass.code}-pass.png`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, 'image/png');
  }
  return (
    <div style={{ textAlign: 'center' }}>
      <canvas ref={ref} width={W} height={H} style={{ width: '100%', maxWidth: 400, borderRadius: 18 }} />
      <p><button type="button" onClick={download} disabled={!ready}>⬇ Download pass</button></p>
    </div>
  );
}
