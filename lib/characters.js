// Character engine: stats -> iconic hero/villain characters. Text + emoji + colours only.
// Every profile gets 3 characters. assignAll() hands characters out so nobody shares one.
const n = (v) => { const x = Number(v); return Number.isFinite(x) ? x : 0; };
const f = (x, k) => (x <= 0 ? 0 : x / (x + k));
const hash = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h; };

// id|NAME|Universe|emoji|colour|TRAITS  (traits: P power B bat W bowl F field V veteran S star G bigscore D boundary K spike L goal; 1st strongest)
const ROSTER = `thor|THOR|Marvel|⚡|#38bdf8|PVG
ironman|IRON MAN|Marvel|🤖|#ef4444|BSG
hulk|HULK|Marvel|💚|#22c55e|PGV
cap|CAPTAIN AMERICA|Marvel|🛡️|#3b82f6|VFB
widow|BLACK WIDOW|Marvel|🕷️|#e11d48|FWS
hawkeye|HAWKEYE|Marvel|🏹|#a855f7|WFB
spiderman|SPIDER-MAN|Marvel|🕸️|#ef4444|FDW
strange|DOCTOR STRANGE|Marvel|🔮|#f97316|WSV
panther|BLACK PANTHER|Marvel|🐆|#8b5cf6|BWV
thanos|THANOS|Marvel|🟣|#a855f7|SPV
loki|LOKI|Marvel|🐍|#22c55e|WSD
deadpool|DEADPOOL|Marvel|💀|#dc2626|PSD
starlord|STAR-LORD|Marvel|🎧|#f59e0b|DSB
wanda|SCARLET WITCH|Marvel|🌀|#e11d48|SPG
vision|VISION|Marvel|👁️|#facc15|BVG
antman|ANT-MAN|Marvel|🐜|#ef4444|FDW
capmarvel|CAPTAIN MARVEL|Marvel|⭐|#fbbf24|PSG
wintersoldier|WINTER SOLDIER|Marvel|🦾|#94a3b8|WFV
falcon|FALCON|Marvel|🦅|#60a5fa|FDS
warmachine|WAR MACHINE|Marvel|🪖|#94a3b8|PBV
gamora|GAMORA|Marvel|🗡️|#10b981|FWB
moonknight|MOON KNIGHT|Marvel|🌙|#e5e7eb|SGW
doom|DOCTOR DOOM|Marvel|👑|#22c55e|SVG
namor|NAMOR|Marvel|🔱|#06b6d4|PVW
daredevil|DAREDEVIL|Marvel|👹|#dc2626|FWB
punisher|THE PUNISHER|Marvel|☠️|#e5e7eb|WGV
ghostrider|GHOST RIDER|Marvel|🔥|#f97316|PSG
venom|VENOM|Marvel|🖤|#a1a1aa|PFW
wolverine|WOLVERINE|X-Men|🐺|#facc15|VBF
magneto|MAGNETO|X-Men|🧲|#dc2626|SVP
storm|STORM|X-Men|⛈️|#e2e8f0|PDG
profx|PROFESSOR X|X-Men|🧠|#facc15|VSW
cyclops|CYCLOPS|X-Men|🔴|#ef4444|WGB
quicksilver|QUICKSILVER|X-Men|💨|#cbd5e1|FDW
beast|BEAST|X-Men|🦍|#3b82f6|FVB
rogue|ROGUE|X-Men|💚|#16a34a|SFP
jeangrey|JEAN GREY|X-Men|🔥|#f97316|PSG
gambit|GAMBIT|X-Men|🃏|#a855f7|DBW
nightcrawler|NIGHTCRAWLER|X-Men|🌀|#3b82f6|FWD
mystique|MYSTIQUE|X-Men|🎭|#38bdf8|SWF
mrfantastic|MR. FANTASTIC|Fantastic Four|🧪|#3b82f6|BWV
torch|HUMAN TORCH|Fantastic Four|🔥|#fb923c|DPB
thing|THE THING|Fantastic Four|🪨|#f97316|VFP
invisible|INVISIBLE WOMAN|Fantastic Four|🫥|#60a5fa|FWS
silversurfer|SILVER SURFER|Fantastic Four|🏄|#cbd5e1|DGS
galactus|GALACTUS|Fantastic Four|🌌|#a855f7|SVP
batman|BATMAN|DC|🦇|#facc15|FBV
joker|JOKER|DC|🃏|#a3e635|SPD
superman|SUPERMAN|DC|🦸|#3b82f6|PBG
wonderwoman|WONDER WOMAN|DC|🪢|#ef4444|SBF
flash|THE FLASH|DC|💨|#facc15|DFB
aquaman|AQUAMAN|DC|🔱|#06b6d4|PVW
greenlantern|GREEN LANTERN|DC|💍|#22c55e|WGS
harley|HARLEY QUINN|DC|🔨|#ec4899|DPS
darkseid|DARKSEID|DC|👁️|#a3a3a3|SVP
lex|LEX LUTHOR|DC|💼|#22c55e|SWV
catwoman|CATWOMAN|DC|🐈‍⬛|#a855f7|FDW
bane|BANE|DC|😷|#ef4444|PVG
jonsnow|JON SNOW|Game of Thrones|❄️|#e2e8f0|BVG
tyrion|TYRION LANNISTER|Game of Thrones|🍷|#b91c1c|SWV
daenerys|DAENERYS|Game of Thrones|🐉|#f97316|PSG
arya|ARYA STARK|Game of Thrones|🗡️|#94a3b8|FWD
hound|THE HOUND|Game of Thrones|🐕|#a8a29e|PFV
nightking|NIGHT KING|Game of Thrones|🧊|#67e8f9|SVP
cersei|CERSEI|Game of Thrones|🍷|#dc2626|SVW
jaime|JAIME LANNISTER|Game of Thrones|🦁|#facc15|BDF
brienne|BRIENNE|Game of Thrones|⚔️|#60a5fa|VFB
tywin|TYWIN LANNISTER|Game of Thrones|🏰|#b91c1c|VSG
drogo|KHAL DROGO|Game of Thrones|🐎|#f97316|PDG
sansa|SANSA STARK|Game of Thrones|👸|#93c5fd|SBV
tony|TONY SOPRANO|The Sopranos|🍝|#f59e0b|SVP
silvio|SILVIO DANTE|The Sopranos|🎰|#a3a3a3|VWF
paulie|PAULIE WALNUTS|The Sopranos|🧥|#d4d4d4|VFD
tommy|TOMMY SHELBY|Peaky Blinders|🎩|#d4d4d4|BSV
arthur|ARTHUR SHELBY|Peaky Blinders|🥃|#a8a29e|PDV
polly|POLLY GRAY|Peaky Blinders|🔮|#a78bfa|WSV
alfie|ALFIE SOLOMONS|Peaky Blinders|💰|#eab308|SVW
heisenberg|HEISENBERG|Breaking Bad|⚗️|#22c55e|SWG
jesse|JESSE PINKMAN|Breaking Bad|🧪|#38bdf8|DFP
gus|GUS FRING|Breaking Bad|🍗|#eab308|VSW
saul|SAUL GOODMAN|Breaking Bad|⚖️|#f59e0b|SDF
hank|HANK SCHRADER|Breaking Bad|🪨|#fb923c|VFB
mike|MIKE EHRMANTRAUT|Breaking Bad|🎯|#a3a3a3|WVF
jonas|JONAS KAHNWALD|Dark|⏳|#fde047|BGS
adam|ADAM|Dark|🌀|#fb923c|SPV
martha|MARTHA NIELSEN|Dark|🌫️|#e5e7eb|WFB
ulrich|ULRICH NIELSEN|Dark|🕯️|#a1a1aa|VWF
claudia|CLAUDIA TIEDEMANN|Dark|🕰️|#fbbf24|SVW
noah|NOAH|Dark|✝️|#94a3b8|SWG
harry|HARRY POTTER|Harry Potter|⚡|#f59e0b|SGF
hermione|HERMIONE GRANGER|Harry Potter|📚|#fbbf24|BWF
ron|RON WEASLEY|Harry Potter|♟️|#f97316|FVD
dumbledore|DUMBLEDORE|Harry Potter|🧙|#c084fc|VSW
snape|SEVERUS SNAPE|Harry Potter|🧪|#4ade80|WVS
draco|DRACO MALFOY|Harry Potter|🐍|#34d399|DBS
voldemort|VOLDEMORT|Harry Potter|☠️|#a3e635|PSG
sirius|SIRIUS BLACK|Harry Potter|🐕|#94a3b8|FPD
hagrid|HAGRID|Harry Potter|🦴|#a16207|PVF
mcgonagall|MCGONAGALL|Harry Potter|🐈|#22c55e|VBW
eleven|ELEVEN|Stranger Things|🧠|#ef4444|PGS
hopper|JIM HOPPER|Stranger Things|🚔|#fb923c|VFP
steve|STEVE HARRINGTON|Stranger Things|🏏|#f472b6|FDB
dustin|DUSTIN HENDERSON|Stranger Things|🧢|#38bdf8|WFS
vecna|VECNA|Stranger Things|🕷️|#dc2626|PWS
max|MAX MAYFIELD|Stranger Things|🛹|#f97316|DFB
mike2|MIKE WHEELER|Stranger Things|🎲|#60a5fa|BVS
lucas|LUCAS SINCLAIR|Stranger Things|🎯|#22c55e|WFD
onjo|NAM ON-JO|All of Us Are Dead|🧟|#22c55e|BFW
cheongsan|LEE CHEONG-SAN|All of Us Are Dead|💪|#84cc16|PVF
suhyeok|LEE SU-HYEOK|All of Us Are Dead|🥶|#67e8f9|WBS
namra|CHOI NAM-RA|All of Us Are Dead|🏃|#f472b6|FDB
gihun|SEONG GI-HUN|Squid Game|🦑|#f43f5e|VSB
saebyeok|KANG SAE-BYEOK|Squid Game|🗡️|#f43f5e|FWD
sangwoo|CHO SANG-WOO|Squid Game|♟️|#ec4899|BSG
frontman|THE FRONT MAN|Squid Game|🎭|#ec4899|SGV
ali|ABDUL ALI|Squid Game|🤝|#22c55e|VFB
junho|HWANG JUN-HO|Squid Game|🕵️|#38bdf8|WFV
ilnam|OH IL-NAM|Squid Game|🧓|#facc15|VSW
arisu|RYOHEI ARISU|Alice in Borderland|🃏|#f43f5e|BWG
usagi|YUZUHA USAGI|Alice in Borderland|🐇|#f472b6|FDW
chishiya|SHUNTARO CHISHIYA|Alice in Borderland|♠️|#a5b4fc|SWG
niragi|NIRAGI|Alice in Borderland|🔪|#ef4444|PDS
kuina|KUINA|Alice in Borderland|🥋|#fb923c|FBD
aguni|AGUNI|Alice in Borderland|🦍|#a8a29e|PVF
professor|THE PROFESSOR|Money Heist|🧩|#ef4444|WSV
berlin|BERLIN|Money Heist|💎|#f43f5e|SBP
tokyo|TOKYO|Money Heist|🔫|#ef4444|DPB
nairobi|NAIROBI|Money Heist|💰|#f59e0b|SDF
rio|RIO|Money Heist|💻|#60a5fa|BDF
denver|DENVER|Money Heist|😂|#facc15|PDV
helsinki|HELSINKI|Money Heist|🪓|#a3a3a3|PVF
raquel|RAQUEL MURILLO|Money Heist|🕵️|#fb7185|WBF
naruto|NARUTO UZUMAKI|Naruto|🍥|#fb923c|KPS
sasuke|SASUKE UCHIHA|Naruto|⚡|#6366f1|WGB
kakashi|KAKASHI HATAKE|Naruto|🕶️|#94a3b8|VWF
itachi|ITACHI UCHIHA|Naruto|🌑|#dc2626|SWG
madara|MADARA UCHIHA|Naruto|🔥|#ef4444|PSV
jiraiya|JIRAIYA|Naruto|🐸|#f87171|VPS
gaara|GAARA|Naruto|🏜️|#fbbf24|FWV
minato|MINATO NAMIKAZE|Naruto|💨|#facc15|FDW
goku|GOKU|Dragon Ball|🔶|#f97316|KPL
vegeta|VEGETA|Dragon Ball|👑|#3b82f6|PBG
gohan|GOHAN|Dragon Ball|🟣|#a855f7|LBK
piccolo|PICCOLO|Dragon Ball|🟢|#22c55e|WFV
frieza|FRIEZA|Dragon Ball|👾|#c084fc|SPG
trunks|TRUNKS|Dragon Ball|🗡️|#a78bfa|BDK
luffy|MONKEY D. LUFFY|One Piece|🏴‍☠️|#ef4444|PSL
zoro|RORONOA ZORO|One Piece|⚔️|#22c55e|BVG
sanji|SANJI|One Piece|🍳|#facc15|DFL
ace|PORTGAS D. ACE|One Piece|🔥|#f97316|PDS
shanks|SHANKS|One Piece|🍶|#dc2626|VSG
law|TRAFALGAR LAW|One Piece|⚕️|#eab308|WFS
eren|EREN YEAGER|Attack on Titan|🦶|#22c55e|PGS
levi|LEVI ACKERMAN|Attack on Titan|🗡️|#94a3b8|FBW
mikasa|MIKASA ACKERMAN|Attack on Titan|🧣|#ef4444|FBD
erwin|ERWIN SMITH|Attack on Titan|🪽|#3b82f6|VSW
light|LIGHT YAGAMI|Death Note|📓|#f59e0b|SWB
l|L LAWLIET|Death Note|🍰|#e5e7eb|SWV
aragorn|ARAGORN|Lord of the Rings|👑|#22c55e|BVF
gandalf|GANDALF|Lord of the Rings|🧙‍♂️|#e5e7eb|VSW
legolas|LEGOLAS|Lord of the Rings|🏹|#a3e635|WFD
gimli|GIMLI|Lord of the Rings|🪓|#f97316|PVF
frodo|FRODO BAGGINS|Lord of the Rings|💍|#fbbf24|VGS
sauron|SAURON|Lord of the Rings|👁️|#ef4444|PSV
vader|DARTH VADER|Star Wars|🖤|#ef4444|PSV
luke|LUKE SKYWALKER|Star Wars|🌟|#3b82f6|BWG
yoda|YODA|Star Wars|🐸|#84cc16|VSW
obiwan|OBI-WAN KENOBI|Star Wars|🌀|#38bdf8|VBF
hansolo|HAN SOLO|Star Wars|🚀|#f59e0b|DWF
leia|PRINCESS LEIA|Star Wars|👸|#e5e7eb|SBV
mando|THE MANDALORIAN|Star Wars|🪖|#94a3b8|WFV
rocky|ROCKY BHAI|KGF|💰|#facc15|PSV
pushpa|PUSHPA RAJ|Pushpa|🪓|#f97316|PDS
baahubali|BAAHUBALI|Baahubali|🗡️|#fbbf24|PGV
bhalla|BHALLALADEVA|Baahubali|🦬|#dc2626|PVG
bheem|KOMARAM BHEEM|RRR|🐅|#f97316|PFV
raju|ALLURI SITARAMA RAJU|RRR|🏹|#38bdf8|BWG
gabbar|GABBAR SINGH|Sholay|🔫|#dc2626|PSV
jai|JAI|Sholay|🪙|#fbbf24|BDW
veeru|VEERU|Sholay|🏍️|#f97316|DPF
mogambo|MOGAMBO|Mr. India|😈|#ef4444|SVP
munnabhai|MUNNA BHAI|Munna Bhai|🤗|#3b82f6|SDF
chulbul|CHULBUL PANDEY|Dabangg|🕶️|#facc15|DPS
johnwick|JOHN WICK|John Wick|🎯|#94a3b8|WBG
neo|NEO|The Matrix|🕶️|#22c55e|BFS
agentsmith|AGENT SMITH|The Matrix|🧑‍💼|#4ade80|VSP
jacksparrow|JACK SPARROW|Pirates of the Caribbean|🏴‍☠️|#f59e0b|DSF
maximus|MAXIMUS|Gladiator|⚔️|#a16207|BVG
ethanhunt|ETHAN HUNT|Mission Impossible|🧨|#ef4444|FBW
bond|JAMES BOND|007|🍸|#e5e7eb|WBS
dom|DOM TORETTO|Fast & Furious|🏎️|#f97316|PVD
terminator|THE TERMINATOR|Terminator|🤖|#ef4444|VPW
rambo|RAMBO|Rambo|🏹|#a3a3a3|PVF
rockybalboa|ROCKY BALBOA|Rocky|🥊|#ef4444|VPD
ragnar|RAGNAR LOTHBROK|Vikings|🪓|#a3a3a3|BVS
lagertha|LAGERTHA|Vikings|🛡️|#fb923c|FBV
floki|FLOKI|Vikings|🔨|#a16207|WDF
ivar|IVAR THE BONELESS|Vikings|🦴|#dc2626|SWP
geralt|GERALT OF RIVIA|The Witcher|🐺|#e5e7eb|WFG
yennefer|YENNEFER|The Witcher|🔮|#a855f7|SPW
kratos|KRATOS|God of War|🪓|#ef4444|PVG
masterchief|MASTER CHIEF|Halo|🪖|#22c55e|WBV
ezio|EZIO AUDITORE|Assassin's Creed|🦅|#e5e7eb|FDW
sherlock|SHERLOCK HOLMES|Sherlock|🔍|#60a5fa|WSB
lucifer|LUCIFER MORNINGSTAR|Lucifer|😈|#dc2626|SDP
scofield|MICHAEL SCOFIELD|Prison Break|🧠|#94a3b8|WSB
pablo|PABLO ESCOBAR|Narcos|💊|#f59e0b|SVP`;
const TR = { P: 'power', B: 'bat', W: 'bowl', F: 'field', V: 'vet', S: 'star', G: 'big', D: 'bound', K: 'spike', L: 'goal' };
const TOP = new Set(['thor', 'ironman', 'hulk', 'cap', 'thanos', 'batman', 'superman', 'joker', 'jonsnow', 'daenerys', 'tyrion', 'harry', 'eleven', 'heisenberg', 'goku', 'luffy', 'naruto', 'vader', 'professor', 'gihun', 'tommy', 'tony', 'jonas', 'neo', 'johnwick', 'rocky', 'baahubali', 'gabbar', 'voldemort', 'dumbledore', 'wolverine', 'magneto', 'spiderman', 'panther', 'strange', 'wanda']);
export const CHARS = ROSTER.trim().split('\n').map((line) => {
  const [id, name, uni, e, c1, t] = line.split('|');
  const w = {}; t.split('').forEach((ch, i) => { w[TR[ch]] = 3 - i; });
  return { id, name, uni, e, c1, w, top: TOP.has(id) };
});
const BY_ID = Object.fromEntries(CHARS.map((c) => [c.id, c]));
export const UNIVERSES = [...new Set(CHARS.map((c) => c.uni))];
export const charById = (id) => BY_ID[id];

export function factsOf(career) {
  const s = career?.stats || {}; const a = career?.archive || {};
  const vb = career?.other?.Volleyball || {}; const fb = career?.other?.Football || {};
  const M = Math.max(n(s.Matches), n(a.matches));
  const o = {
    M, runs: Math.max(n(s.Runs), n(a.runs)), wk: Math.max(n(s.Wickets), n(a.wkts)),
    sixes: Math.max(n(s.Sixes), n(a.sixes)), fours: Math.max(n(s.Fours), n(a.fours)),
    catches: n(s.Catches), ro: n(s['Run-outs']), hs: Math.max(n(s['Highest score']), n(a.highest)),
    potm: Math.max(n(a.potm), n(vb['Player of Match'])),
    vbM: n(vb.Matches), vbPow: n(vb['Smash points']) + n(vb['Service aces']) + n(vb.Blocks),
    fbM: n(fb.Matches), goals: n(fb.Goals), assists: n(fb.Assists),
  };
  o.has = M > 0 || o.vbM > 0 || o.fbM > 0;
  return o;
}
export function metricsOf(x) {
  return {
    power: f(x.sixes / (x.M + 8), 0.25), bat: f(x.runs / (x.M + 5), 14), bowl: f(x.wk / (x.M + 5), 0.7),
    field: f((x.catches + x.ro) / (x.M + 5), 0.35), vet: f(x.M, 120), star: f(x.potm, 12),
    big: f(x.hs, 70), bound: f(x.fours / (x.M + 8), 1), spike: f(x.vbPow / (x.vbM + 5), 3),
    goal: f((x.goals + x.assists) / (x.fbM + 3), 1),
  };
}
const WHY = {
  power: (x) => `${x.sixes} chhakke · power hitter`, bat: (x) => `${x.runs} run · batting machine`,
  bowl: (x) => `${x.wk} wicket · gend ka jaadugar`, field: (x) => `${x.catches + x.ro} catch/run-out · bijli si fielding`,
  vet: (x) => `${x.M} match · purana khiladi`, star: (x) => `${x.potm} baar Man of the Match`,
  big: (x) => `Best score ${x.hs}`, bound: (x) => `${x.fours} chauke`, spike: () => 'Volleyball smash & ace power',
  goal: (x) => `Football me ${x.goals + x.assists} goal+assist`,
};
const wsum = (c) => Object.values(c.w).reduce((a, b) => a + b, 0);
const strengthOf = (m, has) => (has ? (m.bat + m.bowl + m.power + m.field + m.vet + m.star) / 6 : 0);
function why(c, m, x, skip = new Set()) {
  if (!x.has) return 'Abhi stats aa rahe hain, tab tak mystery!';
  const ks = Object.keys(c.w).filter((k) => m[k] > 0).sort((a, b) => c.w[b] * m[b] - c.w[a] * m[a]);
  const best = ks.find((k) => !skip.has(k)) || ks[0];
  if (!best) return 'Abhi stats aa rahe hain, tab tak mystery!';
  skip.add(best);
  return WHY[best](x);
}
export function rarityOf(m, has) {
  if (!has) return { name: 'COMMON', c: '#94a3b8' };
  const o = strengthOf(m, true);
  if (o > 0.55) return { name: 'MYTHIC', c: '#f43f5e' };
  if (o > 0.42) return { name: 'LEGENDARY', c: '#facc15' };
  if (o > 0.3) return { name: 'EPIC', c: '#a855f7' };
  if (o > 0.18) return { name: 'RARE', c: '#38bdf8' };
  return { name: 'COMMON', c: '#94a3b8' };
}
// How well a character fits a player (dominant traits first), plus a stable per-player jitter.
function fit(code, x, m, c) {
  if (!x.has) return (hash(code + c.id) % 1000) / 1000;
  const m2 = { ...m, vet: m.vet * 0.6, bound: m.bound * 0.7 };
  const top = Math.max(0.0001, ...Object.values(m2));
  const val = (k) => 0.7 * (m2[k] / top) + 0.3 * m2[k];
  const s = Object.entries(c.w).reduce((t, [k, w]) => t + w * val(k), 0) / wsum(c);
  return s + (hash(code + c.id) % 100) / 100 * 0.18 + (c.top ? 0.25 * strengthOf(m, true) : 0);
}
export function autoPick(code, career) {
  const x = factsOf(career); const m = metricsOf(x);
  const scored = CHARS.map((c) => ({ c, s: fit(code, x, m, c) })).sort((a, b) => b.s - a.s);
  const out = []; const seen = new Set();
  for (const r of scored) { if (out.length < 3 && !seen.has(r.c.uni)) { out.push(r.c); seen.add(r.c.uni); } }
  return { picks: out, x, m };
}
// Final 3: admin picks (card.chars) > stored unique assignment > live auto.
export function resolveChars(code, career, assigned) {
  const { picks, x, m } = autoPick(code, career);
  const manual = Array.isArray(career?.card?.chars) ? career.card.chars : [];
  const stored = Array.isArray(assigned) ? assigned : [];
  const used = new Set(); const res = []; const skip = new Set();
  for (let i = 0; i < 3; i++) {
    const id = [manual[i], stored[i]].find((v) => v && BY_ID[v] && !used.has(v));
    if (id) { used.add(id); res.push({ ...BY_ID[id], manual: !!(manual[i] && manual[i] === id) }); } else res.push(null);
  }
  let k = 0;
  for (let i = 0; i < 3; i++) if (!res[i]) { while (k < picks.length && used.has(picks[k].id)) k++; const c = picks[k++] || CHARS[i]; used.add(c.id); res[i] = { ...c, manual: false }; }
  res.forEach((c) => { c.reason = why(c, m, x, skip); });
  return { chars: res, rarity: rarityOf(m, x.has), x, auto: picks };
}
// Give every player 3 characters, nobody sharing one for as long as the pool lasts.
// players: [{ code, career }] to assign. fixed: Map code -> [ids] already taken (kept, only reserved).
// Strongest players choose first, so the top heroes go to the top performers. Returns Map code -> [3 ids].
export function assignAll(players, fixed = new Map()) {
  const count = new Map(); const bump = (id) => count.set(id, (count.get(id) || 0) + 1);
  for (const ids of fixed.values()) (ids || []).forEach((id) => id && bump(id));
  const infos = players.map((p) => {
    const x = factsOf(p.career); const m = metricsOf(x);
    return { code: p.code, x, m, str: strengthOf(m, x.has), picks: [null, null, null], manual: Array.isArray(p.career?.card?.chars) ? p.career.card.chars : [] };
  });
  infos.forEach((i) => i.manual.forEach((id, k) => { if (k < 3 && BY_ID[id]) { i.picks[k] = id; bump(id); } }));
  infos.sort((a, b) => b.str - a.str || (a.code < b.code ? -1 : 1));
  for (let r = 0; r < 3; r++) {
    for (const i of infos) {
      if (i.picks[r]) continue;
      const have = i.picks.filter(Boolean).map((id) => BY_ID[id]);
      let best = null; let bs = -1e9;
      for (const c of CHARS) {
        if (have.some((h) => h.id === c.id)) continue;
        const used = count.get(c.id) || 0;
        const s = fit(i.code, i.x, i.m, c) - used * 10 - (have.some((h) => h.uni === c.uni) ? 0.15 : 0);
        if (s > bs) { bs = s; best = c; }
      }
      i.picks[r] = best.id; bump(best.id);
    }
  }
  return new Map(infos.map((i) => [i.code, i.picks]));
}

// Collectible rarity of a character (for card packs). Stable per character.
export const RARITIES = [
  { k: 'common', name: 'COMMON', c: '#94a3b8', w: 55 }, { k: 'rare', name: 'RARE', c: '#38bdf8', w: 28 },
  { k: 'epic', name: 'EPIC', c: '#a855f7', w: 12 }, { k: 'legendary', name: 'LEGENDARY', c: '#facc15', w: 4 },
  { k: 'mythic', name: 'MYTHIC', c: '#f43f5e', w: 1 },
];
export function tierOf(c) {
  if (c.top) return (hash('m' + c.id) % 100) < 30 ? 'mythic' : 'legendary';
  const r = hash('t' + c.id) % 100;
  return r < 8 ? 'legendary' : r < 28 ? 'epic' : r < 58 ? 'rare' : 'common';
}
