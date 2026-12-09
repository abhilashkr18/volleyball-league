// Tiny QR code generator (byte mode, error level M, versions 1-9). No dependencies.
// qrMatrix('text') -> array of rows, each row an array of booleans (true = dark module)
const EXP = new Array(512), LOG = new Array(256);
(() => { let x = 1; for (let i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; } for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255]; })();
const mul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);

function rsGen(n) { let g = [1]; for (let i = 0; i < n; i++) { const ng = new Array(g.length + 1).fill(0); g.forEach((c, j) => { ng[j] ^= c; ng[j + 1] ^= mul(c, EXP[i]); }); g = ng; } return g; }
function rsEc(data, n) { const g = rsGen(n); const r = new Array(n).fill(0); for (const d of data) { const f = d ^ r.shift(); r.push(0); if (f) g.slice(1).forEach((c, i) => { r[i] ^= mul(c, f); }); } return r; }

// [ecPerBlock, [[blocks, dataPerBlock], ...]] for level M
const SPEC = { 1: [10, [[1, 16]]], 2: [16, [[1, 28]]], 3: [26, [[1, 44]]], 4: [18, [[2, 32]]], 5: [24, [[2, 43]]], 6: [16, [[4, 27]]], 7: [18, [[4, 31]]], 8: [22, [[2, 38], [2, 39]]], 9: [22, [[3, 36], [2, 37]]], 10: [26, [[4, 43], [1, 44]]] };
const ALIGN = { 1: [], 2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30], 6: [6, 34], 7: [6, 22, 38], 8: [6, 24, 42], 9: [6, 26, 46], 10: [6, 28, 50] };

const bch = (v, poly, bits) => { let r = v << bits; const hb = (x) => 31 - Math.clz32(x); while (hb(r) >= hb(poly)) r ^= poly << (hb(r) - hb(poly)); return (v << bits) | r; };

export function qrMatrix(text) {
  const bytes = Array.from(new TextEncoder().encode(text));
  let ver = 0;
  for (let v = 1; v <= 9; v++) { const cap = SPEC[v][1].reduce((a, [b, d]) => a + b * d, 0); if (bytes.length + (v < 10 ? 2 : 3) <= cap) { ver = v; break; } }
  if (!ver) throw new Error('QR text too long');
  const [ecLen, groups] = SPEC[ver];
  const dataCap = groups.reduce((a, [b, d]) => a + b * d, 0);
  // bit stream
  const bits = [];
  const put = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push((val >> i) & 1); };
  put(4, 4); put(bytes.length, ver < 10 ? 8 : 16); bytes.forEach((b) => put(b, 8));
  for (let i = 0; i < 4 && bits.length < dataCap * 8; i++) bits.push(0);
  while (bits.length % 8) bits.push(0);
  const cw = []; for (let i = 0; i < bits.length; i += 8) cw.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  for (let p = 0; cw.length < dataCap; p++) cw.push(p % 2 ? 0x11 : 0xec);
  // blocks
  const blocks = []; let pos = 0;
  groups.forEach(([n, d]) => { for (let i = 0; i < n; i++) { const dat = cw.slice(pos, pos + d); pos += d; blocks.push({ dat, ec: rsEc(dat, ecLen) }); } });
  const final = [];
  const maxD = Math.max(...blocks.map((b) => b.dat.length));
  for (let i = 0; i < maxD; i++) blocks.forEach((b) => { if (i < b.dat.length) final.push(b.dat[i]); });
  for (let i = 0; i < ecLen; i++) blocks.forEach((b) => final.push(b.ec[i]));
  const fbits = []; final.forEach((c) => { for (let i = 7; i >= 0; i--) fbits.push((c >> i) & 1); });

  const N = ver * 4 + 17;
  const M = Array.from({ length: N }, () => new Array(N).fill(null));
  const setF = (r, c, v) => { if (r >= 0 && r < N && c >= 0 && c < N) M[r][c] = v; };
  const finder = (r0, c0) => { for (let r = -1; r <= 7; r++) for (let c = -1; c <= 7; c++) { const on = r >= 0 && r <= 6 && c >= 0 && c <= 6 && (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4)); setF(r0 + r, c0 + c, on); } };
  finder(0, 0); finder(0, N - 7); finder(N - 7, 0);
  const al = ALIGN[ver];
  al.forEach((r) => al.forEach((c) => { if (M[r][c] !== null) return; for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) setF(r + dr, c + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1); }));
  for (let i = 8; i < N - 8; i++) { setF(6, i, i % 2 === 0); setF(i, 6, i % 2 === 0); }
  setF(N - 8, 8, true); // dark module
  const reserved = M.map((row) => row.map((v) => v !== null));
  for (let i = 0; i < 9; i++) { reserved[8][i] = true; reserved[i][8] = true; }
  for (let i = 0; i < 8; i++) { reserved[8][N - 1 - i] = true; reserved[N - 1 - i][8] = true; }
  if (ver >= 7) for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { reserved[i][N - 11 + j] = true; reserved[N - 11 + j][i] = true; }

  const build = (mask) => {
    const G = M.map((r) => r.slice());
    // data placement
    let bi = 0, up = true;
    for (let c = N - 1; c > 0; c -= 2) {
      if (c === 6) c = 5;
      for (let k = 0; k < N; k++) {
        const r = up ? N - 1 - k : k;
        for (let dc = 0; dc < 2; dc++) {
          const cc = c - dc;
          if (reserved[r][cc]) continue;
          let v = bi < fbits.length ? fbits[bi] === 1 : false; bi++;
          const m = [(r + cc) % 2 === 0, r % 2 === 0, cc % 3 === 0, (r + cc) % 3 === 0, (Math.floor(r / 2) + Math.floor(cc / 3)) % 2 === 0, ((r * cc) % 2) + ((r * cc) % 3) === 0, (((r * cc) % 2) + ((r * cc) % 3)) % 2 === 0, (((r + cc) % 2) + ((r * cc) % 3)) % 2 === 0][mask];
          G[r][cc] = m ? !v : v;
        }
      }
      up = !up;
    }
    // format info (level M = 00)
    const fmt = bch((0 << 3) | mask, 0x537, 10) ^ 0x5412;
    for (let i = 0; i < 15; i++) {
      const v = ((fmt >> i) & 1) === 1;
      if (i < 6) G[i][8] = v; else if (i < 8) G[i + 1][8] = v; else G[N - 15 + i][8] = v;
      if (i < 8) G[8][N - 1 - i] = v; else if (i < 9) G[8][15 - i] = v; else G[8][15 - i - 1] = v;
    }
    G[N - 8][8] = true;
    if (ver >= 7) { const vi = bch(ver, 0x1f25, 12); for (let i = 0; i < 18; i++) { const v = ((vi >> i) & 1) === 1; G[Math.floor(i / 3)][N - 11 + (i % 3)] = v; G[N - 11 + (i % 3)][Math.floor(i / 3)] = v; } }
    return G;
  };
  const penalty = (G) => {
    let p = 0;
    for (let pass = 0; pass < 2; pass++) for (let a = 0; a < N; a++) {
      let run = 1;
      for (let b = 1; b < N; b++) { const cur = pass ? G[b][a] : G[a][b], prev = pass ? G[b - 1][a] : G[a][b - 1]; if (cur === prev) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; }
    }
    for (let r = 0; r < N - 1; r++) for (let c = 0; c < N - 1; c++) if (G[r][c] === G[r + 1][c] && G[r][c] === G[r][c + 1] && G[r][c] === G[r + 1][c + 1]) p += 3;
    const pat = [true, false, true, true, true, false, true, false, false, false, false], pat2 = pat.slice().reverse();
    for (let pass = 0; pass < 2; pass++) for (let a = 0; a < N; a++) for (let b = 0; b <= N - 11; b++) {
      let m1 = true, m2 = true;
      for (let k = 0; k < 11; k++) { const v = pass ? G[b + k][a] : G[a][b + k]; if (v !== pat[k]) m1 = false; if (v !== pat2[k]) m2 = false; }
      if (m1) p += 40; if (m2) p += 40;
    }
    let dark = 0; G.forEach((r) => r.forEach((v) => { if (v) dark++; }));
    p += Math.floor(Math.abs((dark * 100) / (N * N) - 50) / 5) * 10;
    return p;
  };
  let best = null, bp = Infinity;
  for (let m = 0; m < 8; m++) { const G = build(m); const p = penalty(G); if (p < bp) { bp = p; best = G; } }
  return best.map((r) => r.map((v) => v === true));
}
