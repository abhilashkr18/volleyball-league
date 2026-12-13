// Hero-style spoken introduction of a player, built only from facts on the profile.
// makeIntroFacts() collects the facts, buildIntro() turns them into sentences (Hindi or Bhojpuri).

const W = ['शून्य', 'एक', 'दो', 'तीन', 'चार', 'पाँच', 'छह', 'सात', 'आठ', 'नौ', 'दस', 'ग्यारह', 'बारह', 'तेरह', 'चौदह', 'पंद्रह', 'सोलह', 'सत्रह', 'अठारह', 'उन्नीस',
  'बीस', 'इक्कीस', 'बाईस', 'तेईस', 'चौबीस', 'पच्चीस', 'छब्बीस', 'सत्ताईस', 'अट्ठाईस', 'उनतीस', 'तीस', 'इकतीस', 'बत्तीस', 'तैंतीस', 'चौंतीस', 'पैंतीस', 'छत्तीस', 'सैंतीस', 'अड़तीस', 'उनतालीस',
  'चालीस', 'इकतालीस', 'बयालीस', 'तैंतालीस', 'चौवालीस', 'पैंतालीस', 'छियालीस', 'सैंतालीस', 'अड़तालीस', 'उनचास', 'पचास', 'इक्यावन', 'बावन', 'तिरपन', 'चौवन', 'पचपन', 'छप्पन', 'सत्तावन', 'अट्ठावन', 'उनसठ',
  'साठ', 'इकसठ', 'बासठ', 'तिरसठ', 'चौंसठ', 'पैंसठ', 'छियासठ', 'सड़सठ', 'अड़सठ', 'उनहत्तर', 'सत्तर', 'इकहत्तर', 'बहत्तर', 'तिहत्तर', 'चौहत्तर', 'पचहत्तर', 'छिहत्तर', 'सतहत्तर', 'अठहत्तर', 'उनासी',
  'अस्सी', 'इक्यासी', 'बयासी', 'तिरासी', 'चौरासी', 'पचासी', 'छियासी', 'सत्तासी', 'अट्ठासी', 'नवासी', 'नब्बे', 'इक्यानवे', 'बानवे', 'तिरानवे', 'चौरानवे', 'पंचानवे', 'छियानवे', 'सत्तानवे', 'अट्ठानवे', 'निन्यानवे'];

// 465267 -> "चार लाख पैंसठ हज़ार दो सौ सड़सठ" (so the voice reads numbers properly)
export function hindiNum(n) {
  n = Math.round(Number(n));
  if (!Number.isFinite(n) || n < 0) return '';
  if (n < 100) return W[n];
  const parts = [];
  const crore = Math.floor(n / 1e7), lakh = Math.floor((n % 1e7) / 1e5), th = Math.floor((n % 1e5) / 1000), sau = Math.floor((n % 1000) / 100), rest = n % 100;
  if (crore) parts.push(`${hindiNum(crore)} करोड़`);
  if (lakh) parts.push(`${W[lakh]} लाख`);
  if (th) parts.push(`${W[th]} हज़ार`);
  if (sau) parts.push(`${W[sau]} सौ`);
  if (rest) parts.push(W[rest]);
  return parts.join(' ');
}

const SPORT = { Cricket: 'क्रिकेट', Volleyball: 'वॉलीबॉल', Football: 'फ़ुटबॉल', Badminton: 'बैडमिंटन', Kabaddi: 'कबड्डी', KPL: 'केपीएल' };
const POS = { 'All-rounder': 'ऑल राउंडर', Batter: 'बल्लेबाज़', Batsman: 'बल्लेबाज़', Bowler: 'गेंदबाज़', 'Wicket-keeper': 'विकेटकीपर', Wicketkeeper: 'विकेटकीपर', Opener: 'ओपनर', Spiker: 'स्पाइकर', Setter: 'सेटर', Libero: 'लिबेरो', Blocker: 'ब्लॉकर' };
const sp = (s) => SPORT[s] || s;
const ps = (s) => POS[s] || s;
const num = (v) => { const n = Number(String(v ?? '').replace(/,/g, '')); return Number.isFinite(n) ? n : null; };
const join = (arr) => (arr.length <= 1 ? arr.join('') : `${arr.slice(0, -1).join(', ')} और ${arr[arr.length - 1]}`);
const joinBho = (arr) => (arr.length <= 1 ? arr.join('') : `${arr.slice(0, -1).join(', ')} आ ${arr[arr.length - 1]}`);

// Collect the facts from the profile data (same data the profile page already loads).
export function makeIntroFacts({ p, career, auc, kpl, year = new Date().getFullYear() }) {
  const st = career?.stats || {};
  const a = career?.archive || null;
  const useStats = num(st.Matches) > 0;
  const cricket = useStats
    ? { matches: num(st.Matches), runs: num(st.Runs), highest: num(st['Highest score']), wickets: num(st.Wickets), catches: num(st.Catches), fours: num(st.Fours), sixes: num(st.Sixes) }
    : a ? { matches: num(a.matches), runs: num(a.runs), highest: num(a.highest), wickets: num(a.wkts), fours: num(a.fours), sixes: num(a.sixes) } : null;
  const years = a?.years ? Object.keys(a.years).map(Number).filter((y) => y > 1980 && y <= year) : [];
  const best = a?.best && /^\d+\/\d+$/.test(String(a.best)) ? String(a.best).split('/').map(Number) : null;
  const lot = (auc || [])[0];
  return {
    name: p.full_name,
    village: p.village || null,
    hand: p.dominant_hand || null,
    height: p.height_cm || null,
    sports: [...new Set((p.player_sports || []).map((x) => x.sports?.name).filter(Boolean))],
    roles: (p.player_sports || []).filter((x) => x.position).map((x) => ({ sport: x.sports?.name, position: x.position, jersey: x.preferred_jersey })),
    cricket: cricket && cricket.matches ? { ...cricket, potm: num(a?.potm) || 0, bestW: best ? best[0] : null, bestR: best ? best[1] : null, estimate: !!career?.is_estimate } : null,
    since: years.length ? Math.min(...years) : null,
    year,
    auction: lot ? { price: num(lot.sold_price), team: lot.sold_team?.name || null, comp: lot.auctions?.competitions?.name || null } : null,
    kpl: kpl && kpl.length ? { seasons: kpl.length, titles: kpl.filter((k) => k.champion).length } : null,
  };
}

// Sentences to speak. lang: 'hi' (professional Hindi) or 'bho' (Bhojpuri).
export function buildIntro(f, lang = 'hi') {
  const B = lang === 'bho';
  const L = [];
  const add = (s) => { if (s) L.push(s.replace(/\s+/g, ' ').trim()); };
  const place = f.village || 'ग्राउंड ज़ीरो मुरी';

  add(B ? `ए भाई लोग, ताली बजाईं! मिलीं ${f.name} से!` : `दोस्तों, तालियाँ बजाइए! पेश है... ${f.name}!`);
  add(f.village ? (B ? `${f.village} के माटी से निकलल एगो चमकत सितारा।` : `${f.village} की मिट्टी से निकला एक चमकता सितारा।`) : (B ? 'ग्राउंड ज़ीरो मुरी के मैदान के शान।' : 'ग्राउंड ज़ीरो मुरी के मैदान की शान।'));

  const names = f.sports.map(sp);
  if (names.length) add(B ? `ई ${joinBho(names)} के मैदान में आपन जलवा देखावेलन।` : `ये ${join(names)} के मैदान में अपना जलवा दिखाते हैं।`);
  const r = f.roles.slice(0, 2).map((x) => `${x.sport ? `${sp(x.sport)} में ` : ''}${ps(x.position)}${x.jersey ? `${B ? ', जर्सी नंबर ' : ', जर्सी नंबर '}${hindiNum(x.jersey)}` : ''}`);
  if (r.length) add(B ? `इनकर भूमिका: ${r.join(' आ ')}।` : `इनकी भूमिका: ${r.join(' और ')}।`);

  if (f.since) {
    const yrs = f.year - f.since;
    add(B ? `साल ${hindiNum(f.since)} से मैदान पर डटल बाड़न${yrs > 0 ? `, मतलब पूरा ${hindiNum(yrs)} बरिस से` : ''}।` : `साल ${hindiNum(f.since)} से ये मैदान पर डटे हुए हैं${yrs > 0 ? `, यानी पूरे ${hindiNum(yrs)} साल से` : ''}।`);
  }

  const c = f.cricket;
  if (c) {
    const est = c.estimate ? (B ? 'अनुमानित आँकड़ा के हिसाब से, ' : 'अनुमानित आँकड़ों के अनुसार, ') : '';
    const bits = [];
    if (c.matches) bits.push(`${hindiNum(c.matches)} मैच`);
    if (c.runs) bits.push(`${hindiNum(c.runs)} रन`);
    if (bits.length) add(B ? `${est}नाम पर दर्ज बा ${bits.join(', ')}।` : `${est}इनके नाम दर्ज हैं ${bits.join(' और ')}।`);
    if (c.highest) add(B ? `सबसे बड़का पारी, ${hindiNum(c.highest)} रन के।` : `सर्वोच्च स्कोर, ${hindiNum(c.highest)} रन।`);
    if (c.wickets) add(B ? `गेंद से ${hindiNum(c.wickets)} विकेट झटकले बाड़न।` : `गेंद से ${hindiNum(c.wickets)} विकेट झटके हैं।`);
    if (c.bestW && c.bestR != null) add(B ? `सबसे बढ़िया गेंदबाजी, ${hindiNum(c.bestR)} रन देके ${hindiNum(c.bestW)} विकेट।` : `सर्वश्रेष्ठ गेंदबाज़ी, ${hindiNum(c.bestR)} रन देकर ${hindiNum(c.bestW)} विकेट।`);
    const bd = [];
    if (c.sixes) bd.push(`${hindiNum(c.sixes)} ${B ? 'छक्का' : 'छक्के'}`);
    if (c.fours) bd.push(`${hindiNum(c.fours)} ${B ? 'चउका' : 'चौके'}`);
    if (bd.length) add(B ? `बल्ला से ${bd.join(' आ ')} ठोकले बाड़न।` : `बल्ले से ${bd.join(' और ')} जड़े हैं।`);
    if (c.catches) add(B ? `मैदान में ${hindiNum(c.catches)} कैच पकड़ले बाड़न।` : `मैदान में ${hindiNum(c.catches)} कैच पकड़े हैं।`);
    if (c.potm) add(B ? `${hindiNum(c.potm)} बेर मैन ऑफ द मैच बनल बाड़न।` : `${hindiNum(c.potm)} बार मैन ऑफ़ द मैच का ख़िताब जीता है।`);
  }

  const au = f.auction;
  if (au && au.price) add(B ? `नीलामी में ${au.team || 'एगो टीम'} ${hindiNum(au.price)} रुपिया में अपना संग जोड़लस।` : `नीलामी में ${au.team ? `${au.team} ने` : 'एक टीम ने'} इन्हें ${hindiNum(au.price)} रुपये में अपने साथ जोड़ा।`);
  if (f.kpl) add(B ? `केपीएल के ${hindiNum(f.kpl.seasons)} सीज़न में उतरल${f.kpl.titles ? `, आ ${hindiNum(f.kpl.titles)} बेर चैंपियन भी बनल` : ''}।` : `केपीएल के ${hindiNum(f.kpl.seasons)} सीज़न में उतरे${f.kpl.titles ? `, और ${hindiNum(f.kpl.titles)} बार चैंपियन भी बने` : ''}।`);

  const body = [];
  if (f.height) body.push(B ? `क़द ${hindiNum(f.height)} सेंटीमीटर` : `क़द ${hindiNum(f.height)} सेंटीमीटर`);
  if (f.hand) { const h = /left/i.test(f.hand) ? 'बाएँ' : /right/i.test(f.hand) ? 'दाएँ' : null; if (h) body.push(B ? `${h} हाथ से खेलेलन` : `${h} हाथ से खेलते हैं`); }
  if (body.length) add(`${body.join(B ? ', आ ' : ', और ')}।`);

  add(B ? `ई बाड़न ${f.name}, ${place} के आन, बान आ शान! एक बेर फेर ताली!` : `ये हैं ${f.name}, ${place} की आन, बान और शान! एक बार फिर, तालियाँ!`);
  return L;
}
