// Tiny QR code generator (byte mode, error correction M, versions 1-10). No packages.
// qrMatrix('https://...') -> array of rows, each row an array of 0/1 (1 = dark), or null if the text is too long.
const EC = [null,
  [10, [[1, 16]]], [16, [[1, 28]]], [26, [[1, 44]]], [18, [[2, 32]]], [24, [[2, 43]]],
  [16, [[4, 27]]], [18, [[4, 31]]], [22, [[2, 38], [2, 39]]], [22, [[3, 36], [2, 37]]], [26, [[4, 43], [1, 44]]],
];
const ALIGN = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];

const EXP = new Array(512), LOG = new Array(256);
(() => { let x = 1; for (let i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; } for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255]; })();
const mul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);

function rsGen(n) {
  let g = [1];
  for (let i = 0; i < n; i++) { const ng = new Array(g.length + 1).fill(0); for (let j = 0; j < g.length; j++) { ng[j] ^= g[j]; ng[j + 1] ^= mul(g[j], EXP[i]); } g = ng; }
  return g;
}
function rsRem(data, n) {
  const g = rsGen(n); const r = new Array(n).fill(0);
  for (const d of data) { const f = d ^ r.shift(); r.push(0); if (f) for (let i = 0; i < n; i++) r[i] ^= mul(g[i + 1], f); }
  return r;
}

function toBytes(str) {
  const out = [];
  for (const ch of unescape(encodeURIComponent(str))) out.push(ch.charCodeAt(0));
  return out;
}

function bch(v, poly, bits) { let d = v << bits; const hi = (x) => 31 - Math.clz32(x); while (hi(d) >= hi(poly)) d ^= poly << (hi(d) - hi(poly)); return (v << bits) | d; }

export function qrMatrix(text) {
  const bytes = toBytes(String(text));
  let ver = 0;
  for (let v = 1; v <= 10; v++) {
    const cap = EC[v][1].reduce((s, [n, k]) => s + n * k, 0);
    if (bytes.length + (v < 10 ? 2 : 3) <= cap) { ver = v; break; }
  }
  if (!ver) return null;
  const [eccLen, groups] = EC[ver];
  const dataCw = groups.reduce((s, [n, k]) => s + n * k, 0);

  // bit stream
  const bits = [];
  const put = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1); };
  put(4, 4); put(bytes.length, ver < 10 ? 8 : 16); bytes.forEach((b) => put(b, 8));
  put(0, Math.min(4, dataCw * 8 - bits.length));
  while (bits.length % 8) bits.push(0);
  const cw = []; for (let i = 0; i < bits.length; i += 8) cw.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  for (let p = 0; cw.length < dataCw; p++) cw.push(p % 2 ? 0x11 : 0xec);

  // blocks + ecc, interleave
  const blocks = []; let pos = 0;
  for (const [n, k] of groups) for (let i = 0; i < n; i++) { const d = cw.slice(pos, pos + k); pos += k; blocks.push({ d, e: rsRem(d, eccLen) }); }
  const final = [];
  const maxD = Math.max(...blocks.map((b) => b.d.length));
  for (let i = 0; i < maxD; i++) blocks.forEach((b) => { if (i < b.d.length) final.push(b.d[i]); });
  for (let i = 0; i < eccLen; i++) blocks.forEach((b) => final.push(b.e[i]));
  const fbits = []; final.forEach((c) => { for (let i = 7; i >= 0; i--) fbits.push((c >> i) & 1); });

  const N = ver * 4 + 17;
  const M = Array.from({ length: N }, () => new Array(N).fill(0));
  const F = Array.from({ length: N }, () => new Array(N).fill(false)); // function modules
  const set = (r, c, v) => { if (r >= 0 && r < N && c >= 0 && c < N) { M[r][c] = v ? 1 : 0; F[r][c] = true; } };

  const finder = (r, c) => { for (let i = -1; i <= 7; i++) for (let j = -1; j <= 7; j++) { const on = i >= 0 && i <= 6 && j >= 0 && j <= 6 && (i === 0 || i === 6 || j === 0 || j === 6 || (i >= 2 && i <= 4 && j >= 2 && j <= 4)); set(r + i, c + j, on); } };
  finder(0, 0); finder(0, N - 7); finder(N - 7, 0);
  for (let i = 8; i < N - 8; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  const al = ALIGN[ver];
  for (const r of al) for (const c of al) {
    if ((r === 6 && c === 6) || (r === 6 && c === al[al.length - 1]) || (r === al[al.length - 1] && c === 6)) continue;
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) set(r + i, c + j, Math.max(Math.abs(i), Math.abs(j)) !== 1);
  }
  set(N - 8, 8, 1); // dark module
  // reserve format + version areas
  const resv = (r, c) => { F[r][c] = true; };
  for (let i = 0; i < 9; i++) { resv(8, i); resv(i, 8); }
  for (let i = 0; i < 8; i++) { resv(8, N - 1 - i); resv(N - 1 - i, 8); }
  set(N - 8, 8, 1);
  if (ver >= 7) {
    const vi = bch(ver, 0x1f25, 12);
    for (let i = 0; i < 18; i++) { const b = (vi >> i) & 1; set(Math.floor(i / 3), N - 11 + (i % 3), b); set(N - 11 + (i % 3), Math.floor(i / 3), b); }
  }

  // place data (zigzag)
  const cells = [];
  let up = true;
  for (let c = N - 1; c > 0; c -= 2) {
    if (c === 6) c--;
    for (let k = 0; k < N; k++) { const r = up ? N - 1 - k : k; for (const cc of [c, c - 1]) if (!F[r][cc]) cells.push([r, cc]); }
    up = !up;
  }
  const masks = [(r, c) => (r + c) % 2 === 0, (r) => r % 2 === 0, (r, c) => c % 3 === 0, (r, c) => (r + c) % 3 === 0,
    (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0, (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
    (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0, (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0];

  const build = (m) => {
    const B = M.map((row) => row.slice());
    cells.forEach(([r, c], i) => { const bit = i < fbits.length ? fbits[i] : 0; B[r][c] = bit ^ (masks[m](r, c) ? 1 : 0); });
    const fmt = bch(m, 0x537, 10) ^ 0x5412; // ECC level M = 00
    const fb = (i) => (fmt >> i) & 1;
    for (let i = 0; i <= 5; i++) B[i][8] = fb(i);
    B[7][8] = fb(6); B[8][8] = fb(7); B[8][7] = fb(8);
    for (let i = 9; i < 15; i++) B[8][14 - i] = fb(i);
    for (let i = 0; i < 8; i++) B[8][N - 1 - i] = fb(i);
    for (let i = 8; i < 15; i++) B[N - 15 + i][8] = fb(i);
    B[N - 8][8] = 1;
    return B;
  };
  const penalty = (B) => {
    let p = 0;
    for (let t = 0; t < 2; t++) for (let i = 0; i < N; i++) {
      let run = 1;
      for (let j = 1; j < N; j++) {
        const a = t ? B[j][i] : B[i][j], b = t ? B[j - 1][i] : B[i][j - 1];
        if (a === b) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1;
      }
    }
    for (let r = 0; r < N - 1; r++) for (let c = 0; c < N - 1; c++) { const v = B[r][c]; if (v === B[r][c + 1] && v === B[r + 1][c] && v === B[r + 1][c + 1]) p += 3; }
    const pat = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0], rev = pat.slice().reverse();
    for (let t = 0; t < 2; t++) for (let i = 0; i < N; i++) for (let j = 0; j <= N - 11; j++) {
      let a = true, b = true;
      for (let k = 0; k < 11; k++) { const v = t ? B[j + k][i] : B[i][j + k]; if (v !== pat[k]) a = false; if (v !== rev[k]) b = false; }
      if (a) p += 40; if (b) p += 40;
    }
    let dark = 0; B.forEach((row) => row.forEach((v) => { dark += v; }));
    p += Math.floor(Math.abs((dark * 100) / (N * N) - 50) / 5) * 10;
    return p;
  };
  let best = null, bp = Infinity;
  for (let m = 0; m < 8; m++) { const B = build(m); const p = penalty(B); if (p < bp) { bp = p; best = B; } }
  return best;
}
