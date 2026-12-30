// Example stations for the preview. All values are simulated.
const MIN = 60e3, HOUR = 3600e3, DAY = 24 * HOUR;
const query = new URLSearchParams(location.search), lang = query.get("lang") || "de", de = lang === "de", imperial = query.get("units") === "us", LAT = 53.55, LON = 9.99;
const say = (a, b) => (de ? a : b);

const hash = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const wave = (t, period, seed) => { const x = t / period, i = Math.floor(x), f = x - i, s = f * f * (3 - 2 * f); return (hash(i + seed) * (1 - s) + hash(i + 1 + seed) * s) * 2 - 1; };
const sunAt = (t) => { const d = t / DAY - 10957.5, r = Math.PI / 180, dec = -23.44 * Math.cos(((d + 10.5) / 365.25) * 2 * Math.PI) * r, h = ((((t / HOUR) % 24) - 12) * 15 + LON) * r; return Math.sin(LAT * r) * Math.sin(dec) + Math.cos(LAT * r) * Math.cos(dec) * Math.cos(h); };
/** Invented weather for any point in time. */
function sky(t, s) {
  const year = Math.cos((((t / DAY - 10957.5) - 200) / 365.25) * 2 * Math.PI), front = wave(t, 2.6 * DAY, s.seed), sun = sunAt(t), cloud = Math.min(1, Math.max(0, 0.42 + 0.62 * front + 0.25 * wave(t, 3 * HOUR, s.seed + 9)));
  const temp = s.base + 8.6 * year + 6.5 * wave(t, 5 * DAY, s.seed + 3) + (3 + 2.4 * year) * (1 - cloud * 0.6) * Math.sin((((t / HOUR) % 24) - 8) / 24 * 2 * Math.PI) + 0.25 * wave(t, 20 * MIN, s.seed + 5);
  const hum = Math.min(99, Math.max(28, 76 - 13 * year + 22 * (cloud - 0.5) - 12 * Math.sin((((t / HOUR) % 24) - 8) / 24 * 2 * Math.PI) + 3 * wave(t, HOUR, s.seed + 6)));
  const rate = Math.max(0, wave(t, 0.7 * DAY, s.seed + 21) - 0.25) * Math.max(0, (cloud - 0.75) * 24 * (0.6 + wave(t, 50 * MIN, s.seed + 7))), wind = Math.max(0, s.wind * (0.65 + 0.8 * cloud + 0.7 * wave(t, 9 * HOUR, s.seed + 8) + 0.3 * wave(t, 12 * MIN, s.seed + 2)));
  return { temp, hum, dew: dewOf(temp, hum), press: 1014 - 13 * front + 2 * wave(t, 8 * HOUR, s.seed + 1), rate, wind, gust: wind * (1.45 + 0.25 * wave(t, 7 * MIN, s.seed + 4)) + (wind > 0.5 ? 2 : 0), dir: (((220 + 150 * wave(t, 1.8 * DAY, s.seed + 12) + 18 * wave(t, 40 * MIN, s.seed + 13)) % 360) + 360) % 360, solar: sun > 0.01 ? 1098 * sun * Math.exp(-0.057 / sun) * (1 - 0.78 * cloud) : 0 };
}
const dewOf = (t, h) => { const x = Math.log(h / 100) + (17.62 * t) / (243.12 + t); return (243.12 * x) / (17.62 - x); };
const round = (v, d = 1) => Number(v.toFixed(d));

const U = imperial ? { t: ["°F", (c) => round(c * 1.8 + 32)], s: ["mph", (v) => round(v / 1.609344)], r: ["in", (v) => round(v / 25.4, 2)], i: ["in/h", (v) => round(v / 25.4, 2)], p: ["inHg", (v) => round(v / 33.86389, 2)], d: ["mi", (v) => Math.round(v / 1.609344)] }
  : { t: ["°C", (c) => round(c)], s: ["km/h", (v) => round(v)], r: ["mm", (v) => round(v)], i: ["mm/h", (v) => round(v)], p: ["hPa", (v) => round(v)], d: ["km", (v) => Math.round(v)] };

export function createDemo(card, dark) {
  const now = Date.now(), states = {}, registry = [], entities = {}, devices = {}, raw = {}, hourly = {}, daily = {}, iso = (t) => new Date(t).toISOString();
  const stations = [{ k: "garten", seed: Number(query.get("seed")) || 4, base: 10.4, wind: 11, name: say("Garten", "Garden"), model: "GW2000A_V3.2.4", full: true }, { k: "ferienhaus", seed: (Number(query.get("seed")) || 4) + 2, base: 9.6, wind: 19, name: say("Ferienhaus", "Holiday home"), model: "HP2551CA_V1.9.5" }].slice(0, query.get("stations") === "1" ? 1 : 2);
  const midnight = (t) => new Date(t).setHours(0, 0, 0, 0);

  for (const s of stations) {
    devices[s.k] = { id: s.k, name: s.model, name_by_user: s.name, model: s.model };
    const add = (key, state, unit, cls, name, extra = {}, at = now - 40e3, domain = "sensor") => { const id = `${domain}.${s.k}_${key}`; states[id] = { entity_id: id, state: String(state), attributes: { unit_of_measurement: unit, device_class: cls, friendly_name: `${s.name} ${name || key}`, ...extra.attr }, last_changed: iso(at), last_updated: iso(at) }; registry.push({ entity_id: id, unique_id: `${s.k.toUpperCase()}-${key}`, platform: "ecowitt", device_id: s.k, original_name: name || key, name: extra.name || null, disabled_by: null }); entities[id] = { entity_id: id, platform: "ecowitt", device_id: s.k }; return id; };
    const w = sky(now, s), c = imperial ? "f" : "c", v = imperial ? "mph" : "kmh", m = imperial ? "in" : "mm";
    // rain is a counter that starts at zero every day
    let sum = 0, prev = midnight(now - 2 * DAY); const counter = new Map();
    for (let t = prev; t <= now; t += 5 * MIN) { if (midnight(t) !== midnight(prev)) sum = 0; prev = t; sum += sky(t, s).rate / 12; counter.set(t, sum); }
    const rainDay = [...counter.values()].at(-1), rainOf = (a, b, step) => { let x = 0; for (let t = a; t < b; t += step) x += (sky(t + step / 2, s).rate * step) / HOUR; return x; };
    const jan = new Date(now); jan.setMonth(0, 1); jan.setHours(0, 0, 0, 0); const first = new Date(now); first.setDate(1); first.setHours(0, 0, 0, 0);
    const ids = {
      temp: add(`temp${c}`, U.t[1](w.temp), U.t[0], "temperature", "Outdoor Temperature"), dew: add(`dewpoint${c}`, U.t[1](w.dew), U.t[0], "temperature", "Dewpoint"), hum: add("humidity", Math.round(w.hum), "%", "humidity", "Humidity"), press: add(imperial ? "baromrelin" : "baromrelhpa", U.p[1](w.press), U.p[0], "pressure", "Relative Pressure"),
      wind: add(`windspeed${v}`, U.s[1](w.wind), U.s[0], "wind_speed", "Wind Speed"), gust: add(`windgust${v}`, U.s[1](w.gust), U.s[0], "wind_speed", "Wind Gust"), dir: add("winddir", Math.round(w.dir), "°", "wind_direction", "Wind Direction", { attr: { state_class: "measurement_angle" } }), rain: add(`dailyrain${m}`, U.r[1](rainDay), U.r[0], "precipitation", "Daily Rain"), solar: add("solarradiation", round(w.solar), "W/m²", "irradiance", "Solar Radiation"),
    };
    const kind = { temp: U.t[1], dew: U.t[1], hum: Math.round, press: U.p[1], wind: U.s[1], gust: U.s[1], dir: Math.round, solar: round };
    add(`tempfeels${c}`, U.t[1](w.temp <= 10 && w.wind > 4.8 ? 13.12 + 0.6215 * w.temp + (0.3965 * w.temp - 11.37) * w.wind ** 0.16 : w.temp + (w.temp > 25 ? (w.hum - 40) * 0.06 : 0)), U.t[0], "temperature", "Feels like Temperature");
    let peak = 0; for (let t = midnight(now); t <= now; t += 5 * MIN) peak = Math.max(peak, sky(t, s).gust); add(imperial ? "maxdailygust" : "maxdailygustkmh", U.s[1](peak), U.s[0], "wind_speed", "Max Daily Gust");
    add(`rainrate${m}`, U.i[1](w.rate < 0.05 ? 0 : w.rate), U.i[0], "precipitation_intensity", "Rain Rate"); add(`hourlyrain${m}`, U.r[1](rainOf(now - HOUR, now, 5 * MIN)), U.r[0], "precipitation", "Hourly Rain");
    add(`weeklyrain${m}`, U.r[1](rainOf(midnight(now) - ((new Date(now).getDay() + 6) % 7) * DAY, now, HOUR)), U.r[0], "precipitation", "Weekly Rain"); add(`monthlyrain${m}`, U.r[1](rainOf(first.getTime(), now, HOUR)), U.r[0], "precipitation", "Monthly Rain"); add(`yearlyrain${m}`, U.r[1](rainOf(jan.getTime(), now, HOUR)), U.r[0], "precipitation", "Yearly Rain");
    add("uv", Math.round(w.solar / 110), "UV index", undefined, "UV Index");
    const tin = (t) => 21.4 + 0.9 * Math.sin((((t / HOUR) % 24) - 10) / 24 * 2 * Math.PI) + 0.2 * wave(t, 2 * HOUR, 77); ids.tin = add(`tempin${c}`, U.t[1](tin(now)), U.t[0], "temperature", "Indoor Temperature"); kind.tin = U.t[1]; add("humidityin", s.full ? 54 : 47, "%", "humidity", "Indoor Humidity");
    add(s.full ? "wh90batt" : "wh65batt", s.full ? 3.12 : "off", s.full ? "V" : undefined, s.full ? "voltage" : "battery", s.full ? "WH90 Battery" : "WH65 Battery", {}, now - DAY, s.full ? "sensor" : "binary_sensor");
    if (s.full) {
      add("lightning_num", 3, "strikes", undefined, "Lightning strikes"); add("lightning_time", iso(now - 5.3 * HOUR), undefined, "timestamp", "Last Lightning strike"); add(imperial ? "lightning_mi" : "lightning", U.d[1](18), U.d[0], "distance", "Lightning strike distance"); add("wh57batt", 80, "%", "battery", "WH57 Battery");
      add(`temp1${c}`, U.t[1](w.temp + 4.2), U.t[0], "temperature", "Temperature 1", { name: say("Gewächshaus Temperatur", "Greenhouse temperature") }); add("humidity1", 71, "%", "humidity", "Humidity 1"); add("batt1", "off", undefined, "battery", "Battery 1", {}, now - DAY, "binary_sensor");
      add(`temp2${c}`, U.t[1](4.6), U.t[0], "temperature", "Temperature 2", { name: say("Kühlschrank Temperatur", "Fridge temperature") }); add("humidity2", 48, "%", "humidity", "Humidity 2"); add("batt2", "on", undefined, "battery", say("Batterie Kühlschrank", "Fridge battery"), {}, now - DAY, "binary_sensor");
      add("soilmoisture1", 38, "%", "moisture", "Soil Moisture 1", { name: say("Rosenbeet", "Rose bed") }); add("soilbatt1", 1.5, "V", "voltage", "Soil Battery 1"); add("soilmoisture2", 17, "%", "moisture", "Soil Moisture 2", { name: say("Hochbeet", "Raised bed") }); add("soilbatt2", 1.4, "V", "voltage", "Soil Battery 2");
      add("pm25_ch1", 6, "µg/m³", "pm25", "PM2.5 1", { name: say("Terrasse PM2.5", "Patio PM2.5") }); add("pm25_avg_24h_ch1", 7.4, "µg/m³", "pm25", "PM2.5 24h Average 1"); add("pm25batt1", 100, "%", "battery", "PM2.5 1 Battery"); add("leak_ch1", "off", undefined, "moisture", "Leak Detection 1", { name: say("Waschküche", "Laundry room") }, now - DAY, "binary_sensor");
    }
    const start = now - DAY;
    for (const [k, id] of Object.entries(ids)) {
      const f = k === "tin" ? tin : (t) => sky(t, s)[k], conv = kind[k] || U.r[1], l = (raw[id] = []);
      for (let t = start; t <= now; t += 5 * MIN) { const x = conv(k === "rain" ? [...counter].findLast(([a]) => a <= t)[1] : f(t)); if (l.at(-1)?.s !== String(x)) l.push({ s: String(x), lu: t / 1000 }); }
      if (k === "tin") continue;
      const row = (t, step, n) => { if (k === "rain") return { start: t, end: t + step, change: U.r[1](rainOf(t, Math.min(now, t + step), step / n)) }; const x = Array.from({ length: n }, (_, i) => t + ((i + 0.5) * step) / n).filter((y) => y <= now).map(f); return { start: t, end: t + step, mean: conv(x.reduce((a, b) => a + b, 0) / x.length), ...(k === "dir" ? {} : { min: conv(Math.min(...x)), max: conv(Math.max(...x)) }) }; };
      hourly[id] = []; for (let t = Math.floor(now / HOUR) * HOUR - 31 * DAY; t < now - 30 * MIN; t += HOUR) hourly[id].push(row(t, HOUR, 6));
      daily[id] = []; for (const d = new Date(midnight(now - 366 * DAY)); d < now; d.setDate(d.getDate() + 1)) daily[id].push(row(d.getTime(), DAY, now - d < 32 * DAY ? 144 : 24));
    }
  }
  const text = de ? { on: "An", off: "Aus" } : { on: "On", off: "Off" };
  const make = () => ({
    states: { ...states }, entities, devices, areas: {}, language: lang, locale: { language: lang }, config: { latitude: LAT, longitude: LON }, themes: { darkMode: dark() },
    formatEntityState: (s) => (Number.isFinite(Number(s.state)) ? `${new Intl.NumberFormat(lang).format(Number(s.state))} ${s.attributes.unit_of_measurement || ""}` : text[s.state] || s.state),
    callWS: async (q) => {
      await new Promise((r) => setTimeout(r, 80));
      if (q.type === "config/entity_registry/list") return registry;
      const from = Date.parse(q.start_time);
      if (q.type === "history/history_during_period") return Object.fromEntries(q.entity_ids.map((id) => [id, raw[id] || []]));
      return Object.fromEntries(q.statistic_ids.map((id) => [id, ((q.period === "day" ? daily : hourly)[id] || []).filter((r) => r.start >= from)]));
    },
  });
  card.hass = make(); return () => { card.hass = make(); };
}
