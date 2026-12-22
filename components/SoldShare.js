'use client';
import { useState } from 'react';
import { qrMatrix } from '@/lib/qr';
import { rupee } from '@/lib/auction';

const loadImg = (src) => new Promise((res) => {
  if (!src) return res(null);
  const i = new Image();
  i.crossOrigin = 'anonymous';
  i.onload = () => res(i);
  i.onerror = () => res(null);
  i.src = src;
});

export async function drawSold({ name, photo, team, logo, price, comp, url }) {
  const W = 1080, H = 1350;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  const css = getComputedStyle(document.documentElement);
  const head = `${css.getPropertyValue('--font-head').trim() || 'Impact'}, sans-serif`;
  try { await document.fonts.load(`80px ${head}`); } catch (e) {}
  const [face, mark] = await Promise.all([loadImg(photo), loadImg(logo)]);
  const text = (s, y, size, color, x = W / 2, max = W - 100) => { c.font = `${size}px ${head}`; c.fillStyle = color; c.textAlign = 'center'; c.fillText(s, x, y, max); };
  const circle = (img, x, y, r, letter) => {
    c.save(); c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = '#1c1c2e'; c.fill(); c.clip();
    if (img) { const k = Math.max((2 * r) / img.width, (2 * r) / img.height); c.drawImage(img, x - (img.width * k) / 2, y - (img.height * k) / 2, img.width * k, img.height * k); }
    else text(letter, y + r * 0.35, r, '#fff', x);
    c.restore();
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.lineWidth = 10; c.strokeStyle = '#FFC83D'; c.stroke();
  };

  c.fillStyle = '#0C0603'; c.fillRect(0, 0, W, H);
  const g = c.createRadialGradient(W / 2, 430, 50, W / 2, 430, 800);
  g.addColorStop(0, '#F97316AA'); g.addColorStop(1, 'transparent');
  c.fillStyle = g; c.fillRect(0, 0, W, H);

  text(String(comp).toUpperCase() + ' AUCTION', 90, 48, '#FFC83D');
  text('SOLD!', 270, 190, '#fff');
  circle(face, W / 2, 550, 240, name[0]);
  text(name.toUpperCase(), 895, 80, '#fff');
  text(rupee(price), 1020, 120, '#FFC83D');
  circle(mark, 140, 1180, 80, team[0]);
  text(team.toUpperCase(), 1195, 52, '#fff', 500, 500);

  const m = qrMatrix(url), box = 230, qx = W - box - 45, qy = 1070;
  const cell = Math.floor(box / (m.length + 6)), off = Math.floor((box - cell * m.length) / 2);
  c.fillStyle = '#fff'; c.fillRect(qx, qy, box, box);
  c.fillStyle = '#000';
  m.forEach((row, r) => row.forEach((on, i) => { if (on) c.fillRect(qx + off + i * cell, qy + off + r * cell, cell, cell); }));
  text('SCAN · LIVE AUCTION', 1332, 24, '#FFC83D', qx + box / 2, box);
  return cv;
}

export default function SoldShare({ compId, ...props }) {
  const [busy, setBusy] = useState(false);
  async function share() {
    setBusy(true);
    try {
      const cv = await drawSold({ ...props, url: `${location.origin}/auction/${compId}` });
      const blob = await new Promise((res) => cv.toBlob(res, 'image/png'));
      const file = new File([blob], `SOLD-${props.name.replace(/[^a-z0-9]+/gi, '-')}.png`, { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file] });
      else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click(); }
    } catch (e) {
      if (e.name !== 'AbortError') alert('Card nahi ban paya, dobara try karo.');
    }
    setBusy(false);
  }
  return <button type="button" onClick={share} disabled={busy} aria-label="SOLD card share karo">{busy ? '…' : '📤'}</button>;
}
