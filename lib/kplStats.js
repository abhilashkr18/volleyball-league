// KPL season statistics, computed from match scorecards (impact players are counted for their real player)
const balls = (o) => { const [a, b] = String(o || '0').split('.'); return Number(a) * 6 + Number(b || 0); };
const oversOf = (b) => `${Math.floor(b / 6)}.${b % 6}`;
const base = (n) => String(n || '').replace(/\s*Impact\s*$/i, '').replace(/\(C\)/, '').trim();

export function computeStats(matches, teamOf = {}) {
  const P = new Map();
  const get = (n, c, team) => {
    const key = c || n;
    if (!P.has(key)) P.set(key, { key, n, c: c || null, team: teamOf[n] || team, inns: 0, outs: 0, runs: 0, balls: 0, f: 0, s: 0, hs: 0, hsNo: false, fifties: 0, ducks: 0, bInns: 0, bBalls: 0, bRuns: 0, wk: 0, dots: 0, bestW: -1, bestR: 0, ct: 0, ro: 0, st: 0, m: new Set(), motm: 0 });
    return P.get(key);
  };
  const byName = new Map();
  for (const m of matches) for (const inn of m.innings || []) for (const r of [...inn.bat, ...inn.bowl]) if (r.c) byName.set(r.n.toLowerCase(), r.c);
  const code = (n) => byName.get(String(n).toLowerCase()) || null;
  for (const m of matches) {
    for (const inn of m.innings || []) {
      const opp = inn.team === m.team_a ? m.team_b : m.team_a;
      for (const r of inn.bat) {
        const p = get(r.n, r.c, inn.team); p.m.add(m.no);
        const faced = r.b > 0 || r.d !== 'did not bat';
        if (r.d === 'did not bat' || r.d === 'absent') continue;
        p.inns++; p.runs += r.r; p.balls += r.b; p.f += r.f; p.s += r.s;
        if (r.d !== 'not out') p.outs++;
        if (r.r > p.hs || (r.r === p.hs && r.d === 'not out')) { p.hs = r.r; p.hsNo = r.d === 'not out'; }
        if (r.r >= 50) p.fifties++;
        if (r.r === 0 && r.d !== 'not out') p.ducks++;
        // fielding
        const d = String(r.d || '').trim();
        let x;
        if ((x = d.match(/^c & b\s+(.+)$/i))) { const f = get(base(x[1]), code(base(x[1])), opp); f.ct++; }
        else if ((x = d.match(/^c\s+(.+?)\s+b\s+/i))) { const f = get(base(x[1]), code(base(x[1])), opp); f.ct++; }
        else if ((x = d.match(/^st\s+(.+?)\s+b\s+/i))) { const f = get(base(x[1]), code(base(x[1])), opp); f.st++; }
        else if ((x = d.match(/^run\s*out\s*\((.+?)\)/i))) { const f = get(base(x[1].split('/')[0]), code(base(x[1].split('/')[0])), opp); f.ro++; }
      }
      for (const r of inn.bowl) {
        const p = get(r.n, r.c, opp); p.m.add(m.no);
        const b = balls(r.o);
        p.bInns++; p.bBalls += b; p.bRuns += r.r; p.wk += r.w; p.dots += r.z;
        if (r.w > p.bestW || (r.w === p.bestW && r.r < p.bestR)) { p.bestW = r.w; p.bestR = r.r; }
      }
    }
    if (m.pom) { const p = get(base(m.pom), m.pom_code, ''); p.motm++; }
  }
  const list = [...P.values()].map((p) => ({
    ...p, matches: p.m.size, m: undefined,
    sr: p.balls ? (p.runs * 100) / p.balls : 0,
    avg: p.outs ? p.runs / p.outs : (p.inns ? p.runs : 0),
    econ: p.bBalls ? (p.bRuns * 6) / p.bBalls : 0,
    overs: oversOf(p.bBalls),
  }));
  const top = (arr, f, n = 5, flt = () => true, asc = false) =>
    arr.filter(flt).sort((a, b) => (asc ? f(a) - f(b) : f(b) - f(a))).slice(0, n);
  return {
    players: list,
    runs: top(list, (p) => p.runs, 6, (p) => p.runs > 0),
    wickets: top(list, (p) => p.wk * 1000 - p.bRuns, 6, (p) => p.wk > 0),
    sixes: top(list, (p) => p.s, 6, (p) => p.s > 0),
    fours: top(list, (p) => p.f, 6, (p) => p.f > 0),
    sr: top(list, (p) => p.sr, 6, (p) => p.balls >= 20),
    econ: top(list, (p) => p.econ, 6, (p) => p.bBalls >= 12, true),
    catches: top(list, (p) => p.ct, 6, (p) => p.ct > 0),
    dots: top(list, (p) => p.dots, 6, (p) => p.dots > 0),
    totals: {
      sixes: list.reduce((a, p) => a + p.s, 0), fours: list.reduce((a, p) => a + p.f, 0),
      runs: list.reduce((a, p) => a + p.runs, 0), wickets: list.reduce((a, p) => a + p.wk, 0),
    },
  };
}

export const f1 = (n) => (Number.isFinite(n) ? n.toFixed(1) : '-');
export const f2 = (n) => (Number.isFinite(n) ? n.toFixed(2) : '-');
