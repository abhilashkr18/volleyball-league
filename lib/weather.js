// Weather for the ground (Muri, Jharkhand) from Open-Meteo: free, no key, refreshed every 10 minutes.
const LAT = 23.36;
const LON = 85.88;
const API = `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}`
  + '&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m'
  + '&hourly=temperature_2m,precipitation_probability,precipitation,weather_code,wind_speed_10m'
  + '&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum'
  + '&timezone=Asia%2FKolkata&forecast_days=3&wind_speed_unit=kmh';

// If the number is still a few degrees off from your phone's weather app, change this (e.g. -2 or -3). 0 = no change.
const TEMP_ADJUST = 0;

// Current temperature from several weather models (median), so one warm-biased model cannot throw it off.
const API_MODELS = `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}`
  + '&current=temperature_2m&models=gfs_seamless,icon_seamless,ecmwf_ifs025,gem_seamless&timezone=Asia%2FKolkata';
const API_AQI = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${LAT}&longitude=${LON}`
  + '&current=us_aqi,pm2_5,pm10&timezone=Asia%2FKolkata';

const getJson = async (url, ms) => {
  try {
    const r = await fetch(url, { next: { revalidate: 600 }, signal: AbortSignal.timeout(ms) });
    return r.ok ? await r.json() : null;
  } catch {
    return null;
  }
};

export async function loadWeather() {
  const [raw, models, air] = await Promise.all([getJson(API, 4000), getJson(API_MODELS, 4000), getJson(API_AQI, 4000)]);
  if (!raw) return null;
  try {
    const vals = Object.entries((models && models.current) || {})
      .filter(([k, v]) => k.startsWith('temperature_2m') && Number.isFinite(Number(v)) && v !== null)
      .map(([, v]) => Number(v)).sort((a, b) => a - b);
    if (vals.length) {
      const mid = Math.floor(vals.length / 2);
      raw.__temp = vals.length % 2 ? vals[mid] : (vals[mid - 1] + vals[mid]) / 2;
    }
    const a = air && air.current;
    if (a && Number.isFinite(Number(a.us_aqi))) raw.__aqi = { v: Math.round(Number(a.us_aqi)), pm25: Math.round(Number(a.pm2_5) || 0) };
  } catch { /* keep the plain reading */ }
  return raw;
}

// AQI band (US scale)
export function aqiBand(v) {
  if (v <= 50) return { c: '#34D399', en: 'Good', hi: 'अच्छी' };
  if (v <= 100) return { c: '#FACC15', en: 'Moderate', hi: 'ठीक-ठाक' };
  if (v <= 150) return { c: '#FB923C', en: 'Unhealthy for some', hi: 'कुछ के लिए खराब' };
  if (v <= 200) return { c: '#F87171', en: 'Unhealthy', hi: 'खराब' };
  if (v <= 300) return { c: '#C084FC', en: 'Very unhealthy', hi: 'बहुत खराब' };
  return { c: '#E11D48', en: 'Hazardous', hi: 'खतरनाक' };
}

const CODES = [
  [[0], '☀️', 'Clear sky', 'साफ़ आसमान'],
  [[1, 2], '🌤️', 'Partly cloudy', 'हल्के बादल'],
  [[3], '☁️', 'Cloudy', 'बादल छाए हैं'],
  [[45, 48], '🌫️', 'Foggy', 'कोहरा'],
  [[51, 53, 55, 56, 57], '🌦️', 'Drizzle', 'बूँदाबाँदी'],
  [[61, 63, 65, 66, 67], '🌧️', 'Rain', 'बारिश'],
  [[71, 73, 75, 77, 85, 86], '❄️', 'Snow', 'बर्फ़'],
  [[80, 81, 82], '🌧️', 'Rain showers', 'बौछारें'],
  [[95, 96, 99], '⛈️', 'Thunderstorm', 'आँधी-तूफ़ान और बिजली'],
];
export function wx(code, hour) {
  const c = Number(code);
  const hit = CODES.find((x) => x[0].includes(c));
  if (!hit) return { icon: '🌡️', en: 'Weather', hi: 'मौसम' };
  const night = hour != null && (hour < 6 || hour >= 19);
  return { icon: night && c <= 1 ? '🌙' : hit[1], en: hit[2], hi: hit[3] };
}

const ms = (t) => Date.parse(`${t}:00+05:30`);
const istHour = (m) => Number(new Date(m).toLocaleString('en-GB', { hour: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' })) % 24;
const clock = (m) => new Date(m).toLocaleTimeString('en-IN', { hour: 'numeric', hour12: true, timeZone: 'Asia/Kolkata' }).toUpperCase();
const HOUR = 3600e3;
const OFFSET = 5.5 * HOUR;
const floorH = (m) => Math.floor((m + OFFSET) / HOUR) * HOUR - OFFSET; // start of the Indian-time hour
const rainy = (h) => h.pp >= 60 || h.mm >= 0.5;

// Turns the raw forecast into what the home page needs. `matches` = [{ id, at (ms), a, b, live }].
export function analyse(raw, { now = Date.now(), matches = [] } = {}) {
  try {
    const hr = raw.hourly;
    const cur = raw.current;
    if (!hr || !Array.isArray(hr.time) || !cur) return null;
    const all = hr.time.map((t, i) => ({
      ms: ms(t), temp: Number(hr.temperature_2m[i]), pp: Number(hr.precipitation_probability ? hr.precipitation_probability[i] : 0) || 0,
      mm: Number(hr.precipitation ? hr.precipitation[i] : 0) || 0, code: Number(hr.weather_code[i]), wind: Number(hr.wind_speed_10m ? hr.wind_speed_10m[i] : 0) || 0,
    })).filter((h) => !Number.isNaN(h.ms));
    const start = floorH(now);
    const fut = all.filter((h) => h.ms >= start);
    if (!fut.length) return null;
    const win = (n) => fut.filter((h) => h.ms < start + n * HOUR);
    const w6 = win(6), w3 = win(3), w12 = win(12);
    const baseT = Number.isFinite(raw.__temp) ? raw.__temp : Number(cur.temperature_2m);
    const temp = Math.round(baseT + TEMP_ADJUST);
    const c = wx(cur.weather_code, istHour(now));
    const raining = Number(cur.precipitation) >= 0.2;
    const alerts = [];

    const storm = w6.find((h) => h.code >= 95);
    const heavy = w6.find((h) => h.mm >= 4);
    const firstRain = w6.find(rainy);
    if (storm) alerts.push({ level: 'red', icon: '⛈️', en: `Thunderstorm possible around ${clock(storm.ms)}. Keep players off the open ground.`, hi: `${clock(storm.ms)} के आसपास आँधी-बिजली का खतरा। खिलाड़ी खुले मैदान से दूर रहें।` });
    else if (heavy) alerts.push({ level: 'red', icon: '🌧️', en: `Heavy rain expected around ${clock(heavy.ms)}. The ground will get wet.`, hi: `${clock(heavy.ms)} के आसपास तेज़ बारिश का अनुमान। मैदान गीला हो जाएगा।` });
    else if (raining) alerts.push({ level: 'amber', icon: '🌧️', en: 'It is raining at the ground right now.', hi: 'मैदान पर अभी बारिश हो रही है।' });
    else if (firstRain) alerts.push({ level: 'amber', icon: '🌦️', en: `Rain likely around ${clock(firstRain.ms)} (${Math.round(firstRain.pp)}% chance). The ground may get wet.`, hi: `${clock(firstRain.ms)} के आसपास बारिश की संभावना (${Math.round(firstRain.pp)}%)। मैदान गीला हो सकता है।` });

    const hot = Math.max(temp, ...win(9).map((h) => h.temp));
    if (hot >= 38) alerts.push({ level: 'amber', icon: '🥵', en: `Very hot today (${Math.round(hot)}°C). Play early morning or evening and drink plenty of water.`, hi: `आज बहुत गर्मी (${Math.round(hot)}°C)। सुबह या शाम को खेलें और खूब पानी पिएँ।` });
    const cold = Math.min(temp, ...w12.map((h) => h.temp));
    if (cold <= 8) alerts.push({ level: 'blue', icon: '🥶', en: `Cold (${Math.round(cold)}°C). Warm up well before playing.`, hi: `ठंड (${Math.round(cold)}°C)। खेलने से पहले अच्छी तरह वार्म-अप करें।` });
    const wind = Math.max(Number(cur.wind_speed_10m) || 0, ...w6.map((h) => h.wind));
    if (wind >= 35) alerts.push({ level: 'amber', icon: '💨', en: `Strong wind (${Math.round(wind)} km/h). It can affect cricket and volleyball.`, hi: `तेज़ हवा (${Math.round(wind)} किमी/घंटा)। क्रिकेट और वॉलीबॉल पर असर पड़ सकता है।` });
    if (w3.some((h) => h.code === 45 || h.code === 48) || cur.weather_code === 45 || cur.weather_code === 48) alerts.push({ level: 'amber', icon: '🌫️', en: 'Fog. Visibility is low, so be careful.', hi: 'कोहरा। दिखाई कम देगा, सावधानी रखें।' });

    // risk at the time of a match
    for (const m of matches) {
      if (!m || !m.at || m.at < now - 3 * HOUR || m.at > now + 48 * HOUR) continue;
      const from = m.live ? start : floorH(m.at - HOUR);
      const slots = all.filter((h) => h.ms >= from && h.ms <= (m.live ? start + 2 * HOUR : m.at + 3 * HOUR));
      if (!slots.length) continue;
      const pp = Math.max(...slots.map((h) => h.pp));
      const mm = Math.max(...slots.map((h) => h.mm));
      const stormy = slots.some((h) => h.code >= 95);
      if (!(pp >= 50 || mm >= 0.5 || stormy)) continue;
      const nm = `${m.a} vs ${m.b}`;
      const at = clock(m.at);
      alerts.unshift({
        level: stormy || mm >= 4 ? 'red' : 'amber', icon: stormy ? '⛈️' : '☔', href: `/matches/${m.id}`,
        en: m.live ? `Weather watch on the live match ${nm}: rain chance ${Math.round(pp)}%.` : `Match alert: ${nm} at ${at}. Rain chance ${Math.round(pp)}%, the ground may get wet.`,
        hi: m.live ? `लाइव मैच ${nm} पर मौसम की नज़र: बारिश की संभावना ${Math.round(pp)}%।` : `मैच अलर्ट: ${nm}, ${at} बजे। बारिश की संभावना ${Math.round(pp)}%, मैदान गीला हो सकता है।`,
      });
      break;
    }

    let verdict;
    if (raining) verdict = { state: 'wet', en: 'Raining now. The ground is likely wet.', hi: 'अभी बारिश हो रही है। मैदान गीला होगा।' };
    else if (w3.some((h) => h.code >= 95 || h.mm >= 4)) verdict = { state: 'avoid', en: 'Storm or heavy rain soon. Do not play.', hi: 'जल्द तूफ़ान या तेज़ बारिश। खेलना ठीक नहीं।' };
    else if (w3.some((h) => h.pp >= 50 || h.mm >= 0.5)) verdict = { state: 'maybe', en: 'Showers possible in the next 3 hours.', hi: 'अगले 3 घंटे में बौछारें हो सकती हैं।' };
    else verdict = { state: 'good', en: 'Good weather for playing.', hi: 'खेलने के लिए मौसम अच्छा है।' };

    const slots = [0, 2, 4, 6, 8, 10].map((k) => fut.find((h) => h.ms === start + k * HOUR)).filter(Boolean)
      .map((h) => ({ label: clock(h.ms), pp: Math.round(h.pp), temp: Math.round(h.temp), icon: wx(h.code, istHour(h.ms)).icon }));
    const d = raw.daily || {};
    const day = (i) => (d.time && d.time[i] ? { hi: Math.round(d.temperature_2m_max[i]), lo: Math.round(d.temperature_2m_min[i]), rain: Math.round(d.precipitation_probability_max ? d.precipitation_probability_max[i] : 0) || 0 } : null);
    return {
      temp, icon: c.icon, en: c.en, hi: c.hi, humidity: Math.round(Number(cur.relative_humidity_2m)), wind: Math.round(Number(cur.wind_speed_10m) || 0),
      today: day(0), tomorrow: day(1), slots, alerts, verdict,
      aqi: raw.__aqi ? { ...raw.__aqi, ...aqiBand(raw.__aqi.v) } : null,
    };
  } catch {
    return null;
  }
}
