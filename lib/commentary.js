// Auction commentary text (Hindi). Pure functions, safe anywhere.
const ONES = ['शून्य','एक','दो','तीन','चार','पाँच','छह','सात','आठ','नौ','दस','ग्यारह','बारह','तेरह','चौदह','पंद्रह','सोलह','सत्रह','अठारह','उन्नीस','बीस','इक्कीस','बाईस','तेईस','चौबीस','पच्चीस','छब्बीस','सत्ताईस','अट्ठाईस','उनतीस','तीस','इकतीस','बत्तीस','तैंतीस','चौंतीस','पैंतीस','छत्तीस','सैंतीस','अड़तीस','उनतालीस','चालीस','इकतालीस','बयालीस','तैंतालीस','चवालीस','पैंतालीस','छियालीस','सैंतालीस','अड़तालीस','उनचास','पचास','इक्यावन','बावन','तिरेपन','चौवन','पचपन','छप्पन','सत्तावन','अट्ठावन','उनसठ','साठ','इकसठ','बासठ','तिरसठ','चौंसठ','पैंसठ','छियासठ','सड़सठ','अड़सठ','उनहत्तर','सत्तर','इकहत्तर','बहत्तर','तिहत्तर','चौहत्तर','पचहत्तर','छिहत्तर','सतहत्तर','अठहत्तर','उन्यासी','अस्सी','इक्यासी','बयासी','तिरासी','चौरासी','पचासी','छियासी','सत्तासी','अट्ठासी','नवासी','नब्बे','इक्यानवे','बानवे','तिरानवे','चौरानवे','पंचानवे','छियानवे','सत्तानवे','अट्ठानवे','निन्यानवे'];

export function words(x) {
  let n = Math.round(Number(x) || 0);
  if (n <= 0) return ONES[0];
  const lakh = Math.floor(n / 100000); n %= 100000;
  if (lakh > 99) return String(x);
  const th = Math.floor(n / 1000); n %= 1000;
  const h = Math.floor(n / 100); n %= 100;
  const p = [];
  if (lakh) p.push(`${ONES[lakh]} लाख`);
  if (th) p.push(`${ONES[th]} हज़ार`);
  if (h) p.push(`${ONES[h]} सौ`);
  if (n) p.push(ONES[n]);
  return p.join(' ');
}
export const rs = (n) => `${words(n)} रुपये`;

const ADJ = ['शानदार', 'दमदार', 'धाकड़', 'बेहतरीन', 'ज़बरदस्त'];
const ROLE = { batsman: 'बल्लेबाज़', bowler: 'गेंदबाज़', 'all-rounder': 'ऑलराउंडर', 'wicket-keeper': 'विकेटकीपर' };

const batPhrase = (s) => (!s ? null : /left/i.test(s) ? 'बाएँ हाथ के बल्लेबाज़' : 'दाएँ हाथ के बल्लेबाज़');
function bowlPhrase(s) {
  if (!s || /don'?t/i.test(s)) return null;
  const hand = /^left/i.test(s) ? 'बाएँ हाथ के' : 'दाएँ हाथ के';
  const kind = /fast/i.test(s) ? 'तेज़ गेंदबाज़' : /medium/i.test(s) ? 'मध्यम गति के गेंदबाज़' : 'स्पिनर';
  return `${hand} ${kind}`;
}
function expPhrase(s) {
  if (!s) return null;
  if (/beginner/i.test(s)) return 'ये खेल में अभी नए हैं';
  if (/^3/.test(s)) return 'इनके पास तीन से पाँच साल का अनुभव है';
  if (/^6/.test(s)) return 'इनके पास छह से दस साल का अनुभव है';
  if (/^10/.test(s)) return 'इनके पास दस साल से ज़्यादा का अनुभव है';
  return null;
}
function kplPhrase(s) {
  if (!s) return null;
  if (s === 'none') return 'केपीएल में ये पहली बार उतरने जा रहे हैं';
  const n = s.split(',').map((x) => ONES[Number(x)]).filter(Boolean);
  if (!n.length) return null;
  const list = n.length > 1 ? `${n.slice(0, -1).join(', ')} और ${n[n.length - 1]}` : n[0];
  return `केपीएल के सीज़न ${list} खेल चुके हैं`;
}

// l = lot name info, d = reg_commentary result ({} if none), base = base price
export function playerLines(name, d, base, skill, seed = 0) {
  const out = [];
  const nm = (d && (d.nick || d.name)) || name;
  out.push(`अगले खिलाड़ी हैं ${nm}।`);
  if (d && d.role) {
    const r = ROLE[String(d.role).toLowerCase()] || d.role;
    out.push(`ये एक ${ADJ[seed % ADJ.length]} ${r} हैं${d.place ? ` और ${d.place} से आते हैं` : ''}।`);
  } else if (skill) out.push(`ये ${skill} हैं।`);
  if (d && d.role) {
    const bat = batPhrase(d.bat), bowl = bowlPhrase(d.bowl);
    if (bat || bowl) out.push(`ये ${[bat, bowl].filter(Boolean).join(' और ')} हैं।`);
    if (d.keeper && /^yes/i.test(d.keeper)) out.push('ये विकेट के पीछे भी भरोसेमंद हैं।');
    else if (d.keeper && /can/i.test(d.keeper)) out.push('ज़रूरत पड़ने पर ये विकेटकीपिंग भी कर सकते हैं।');
    const e = expPhrase(d.exp); if (e) out.push(`${e}।`);
    const k = kplPhrase(d.kpl); if (k) out.push(`${k}।`);
    if (d.outside) out.push('ये हमारे मेहमान खिलाड़ी हैं।');
    if (d.about) out.push(`खिलाड़ी के बारे में: ${d.about}।`);
  }
  const h = d && d.hist;
  if (h) {
    const last = h.prices[h.prices.length - 1];
    if (last) out.push(`पिछली बार ${last.comp} में ये ${rs(last.price)} में बिके थे।`);
    if (h.stats && h.stats.matches) out.push(`के पी एल के ${h.stats.matches} मैच में इनके नाम ${h.stats.runs} रन और ${h.stats.wickets} विकेट हैं।`);
    if (h.rank) out.push(`रैंकिंग में ये ${h.rank} नंबर पर हैं।`);
    if (h.value) out.push(`स्टॉक मार्केट में आज इनका भाव ${rs(h.value)} है${last && h.value > last.price * 1.15 ? ', यानी भाव आसमान पर!' : '।'}`);
  }
  out.push(`इनका बेस प्राइस है ${rs(base)}।`);
  return out;
}

export function introLines({ compName, sportName, teams, maxSquad, lots, extra }) {
  const names = teams.map((t) => t.teams?.name).filter(Boolean);
  const owners = teams.filter((t) => t.owner_name && t.teams?.name).map((t) => {
    const [boss, mate] = String(t.owner_name).split(' & ');
    return mate
      ? `${t.teams.name} की कमान संभाल रहे हैं, दमदार ${boss}! और उनके साथ कंधे से कंधा मिलाकर, धाकड़ ${mate}`
      : `${t.teams.name} के सरताज, एक अकेले सब पर भारी, ${boss}`;
  });
  const out = [
    'नमस्कार दोस्तों! ग्राउंड ज़ीरो मुरी में आप सभी का हार्दिक स्वागत है।',
    `आज हो रही है ${compName} की नीलामी${sportName ? `, खेल है ${sportName}` : ''}।`,
  ];
  if (names.length) out.push(`कुल ${words(names.length)} टीमें मैदान में हैं: ${names.join(', ')}।`);
  if (owners.length) out.push('अब स्वागत कीजिए मैदान के असली बादशाहों का!', ...owners.map((o) => `${o}!`));
  out.push('इन टीमों के बीच कांटे की टक्कर होगी, और जो टीम सबसे दमदार साबित होगी, उसे मिलेगी शानदार ट्रॉफी।');
  if (extra) out.push(`${String(extra).trim().replace(/[।.]$/, '')}।`);
  if (maxSquad) out.push(`हर टीम अपनी टोली में अधिकतम ${words(maxSquad)} खिलाड़ी रख सकती है।`);
  if (lots) out.push(`कुल ${words(lots)} खिलाड़ी नीलामी के लिए आएंगे।`);
  out.push('तो दिल थाम कर बैठिए, शुरू करते हैं नीलामी!');
  return out;
}

export const bidLine = (team, amt) => `${team} की बोली, ${rs(amt)}!`;
export const finalLine = (team, amt) => `${rs(amt)} एक बार... ${rs(amt)} दो बार... ${team} की बोली सबसे ऊपर!`;
export const soldLine = (name, team, price) => `बिक गया! ${name}, ${team} की टीम में, ${rs(price)} में!`;
export const unsoldLine = (name) => `${name} को कोई खरीदार नहीं मिला। अनसोल्ड।`;
