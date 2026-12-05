'use client';
import { useEffect, useRef, useState } from 'react';

const W = 1080, H = 1620, GOLD = '#F5B820';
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

function poly(x, points, fill) {
  x.beginPath();
  points.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
  x.closePath();
  x.fillStyle = fill;
  x.fill();
}

function fit(x, text, size, family, max) {
  do { x.font = `${size}px ${family}`; size -= 4; } while (x.measureText(text).width > max && size > 24);
}

function draw(x, card, img) {
  const bg = x.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#26262E'); bg.addColorStop(0.5, '#0B0B0E'); bg.addColorStop(1, '#000');
  x.fillStyle = bg; x.fillRect(0, 0, W, H);
  poly(x, [[700, 0], [880, 0], [360, 1100], [180, 1100]], 'rgba(245,184,32,.20)');
  poly(x, [[920, 0], [975, 0], [455, 1100], [400, 1100]], 'rgba(245,184,32,.55)');
  poly(x, [[1010, 0], [1030, 0], [510, 1100], [490, 1100]], 'rgba(255,106,0,.7)');

  if (img) {
    const s = Math.max(W / img.width, 1040 / img.height);
    x.save(); x.beginPath(); x.rect(0, 80, W, 1040); x.clip();
    x.drawImage(img, (W - img.width * s) / 2, 80, img.width * s, img.height * s);
    x.restore();
  } else {
    x.textAlign = 'center'; x.fillStyle = GOLD; x.font = `520px ${HEAD}`;
    x.fillText(card.name[0], W / 2, 760);
  }
  const fade = x.createLinearGradient(0, 700, 0, 1120);
  fade.addColorStop(0, 'rgba(5,5,7,0)'); fade.addColorStop(1, '#050507');
  x.fillStyle = fade; x.fillRect(0, 700, W, 422);
  x.fillStyle = '#050507'; x.fillRect(0, 1120, W, H - 1120);

  const top = x.createLinearGradient(0, 0, 0, 220);
  top.addColorStop(0, 'rgba(0,0,0,.85)'); top.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = top; x.fillRect(0, 0, W, 220);
  x.textAlign = 'left'; x.fillStyle = '#fff'; x.font = `60px ${HEAD}`;
  x.fillText('GROUND ZERO', 60, 110);
  x.fillStyle = GOLD; x.font = `700 30px ${BODY}`; x.fillText('MURI', 62, 150);
  x.textAlign = 'right'; x.font = `700 34px ${BODY}`; x.fillText(card.code, W - 60, 110);

  x.textAlign = 'center';
  if (card.title) {
    fit(x, card.title.toUpperCase(), 40, HEAD, 760);
    const w = x.measureText(card.title.toUpperCase()).width + 80;
    poly(x, [[W / 2 - w / 2 + 20, 920], [W / 2 + w / 2 + 20, 920], [W / 2 + w / 2 - 20, 988], [W / 2 - w / 2 - 20, 988]], GOLD);
    x.fillStyle = '#111'; x.fillText(card.title.toUpperCase(), W / 2, 970);
  }
  fit(x, card.name.toUpperCase(), 140, HEAD, W - 100);
  x.fillStyle = '#fff'; x.shadowColor = GOLD; x.shadowBlur = 30;
  x.fillText(card.name.toUpperCase(), W / 2, 1135);
  x.shadowBlur = 0;
  x.fillStyle = GOLD; x.fillRect(240, 1168, 600, 5);

  card.stats.slice(0, 6).forEach(([label, value], i) => {
    const cx = 220 + (i % 3) * 320, cy = 1275 + Math.floor(i / 3) * 140;
    x.fillStyle = GOLD; fit(x, value, 76, HEAD, 290); x.fillText(value, cx, cy);
    x.fillStyle = '#B9B9C2'; x.font = `700 28px ${BODY}`; x.fillText(label.toUpperCase(), cx, cy + 40);
  });

  if (card.tagline) { x.fillStyle = '#fff'; fit(x, `“${card.tagline}”`, 36, BODY, W - 160); x.fillText(`“${card.tagline}”`, W / 2, 1515); }
  if (card.estimate) { x.fillStyle = '#8A8A93'; x.font = `24px ${BODY}`; x.fillText('Estimated figures, not official records', W / 2, 1558); }
  x.strokeStyle = GOLD; x.lineWidth = 8; x.strokeRect(24, 24, W - 48, H - 48);
  x.lineWidth = 2; x.strokeRect(40, 40, W - 80, H - 80);
}

export default function PlayerCard({ card }) {
  const ref = useRef(null);
  const [ready, setReady] = useState(false);
  const [noPhoto, setNoPhoto] = useState(false);

  useEffect(() => {
    let live = true;
    (async () => {
      const img = await loadImage(card.photo);
      if (!live || !ref.current) return;
      const css = getComputedStyle(ref.current);
      HEAD = `${css.getPropertyValue('--font-head') || 'Anton'}, Impact, sans-serif`;
      BODY = `${css.getPropertyValue('--font-body') || 'Barlow'}, Arial, sans-serif`;
      try {
        await Promise.all([document.fonts.load(`80px ${HEAD}`), document.fonts.load(`700 30px ${BODY}`)]);
      } catch {}
      if (!live || !ref.current) return;
      draw(ref.current.getContext('2d'), card, img);
      setNoPhoto(Boolean(card.photo) && !img);
      setReady(true);
    })();
    return () => { live = false; };
  }, [card]);

  function download() {
    ref.current.toBlob((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `${card.code}-card.png`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, 'image/png');
  }

  return (
    <div style={{ textAlign: 'center' }}>
      <canvas ref={ref} width={W} height={H} style={{ width: '100%', maxWidth: 420, borderRadius: 18 }} />
      {noPhoto && <p className="err">Photo could not be loaded.</p>}
      <p><button type="button" onClick={download} disabled={!ready}>⬇ Download card</button></p>
    </div>
  );
}
