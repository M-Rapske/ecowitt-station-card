/*! Ecowitt Station Card | MIT | for https://www.home-assistant.io/integrations/ecowitt */
const VERSION = "0.2.0";
const CARD_TYPE = "ecowitt-station-card";
const DOMAIN = "ecowitt";
const HOUR = 3600e3, MIN = 60e3, DAY = 24 * HOUR;
/** The integration marks sensors as unavailable after 11 minutes. Older versions keep the last value, so the card checks as well. */
const STALE = 20 * MIN;

/** Sections that can be folded. The names are also the keys of their headings in TEXT. */
const SECTIONS = ["notes", "stations", "last24", "more", "batteries", "key", "history", "rose", "compare", "months", "records", "days"];
const STORE = `${CARD_TYPE}:folded`;

const ICON = {
  back: "M20 11H7.83l5.59-5.59L12 4l-8 8l8 8l1.41-1.41L7.83 13H20z",
  check: "M9 16.17L4.83 12l-1.42 1.41L9 19L21 7l-1.41-1.41z",
  chevron: "M8.59 16.58L13.17 12L8.59 7.41L10 6l6 6l-6 6z",
  full: "M16.67 4H15V2H9v2H7.33A1.33 1.33 0 0 0 6 5.33v15.34C6 21.4 6.6 22 7.33 22h9.34A1.33 1.33 0 0 0 18 20.67V5.33C18 4.6 17.4 4 16.67 4",
  battery: "M13 14h-2V8h2m0 10h-2v-2h2m3.67-12H15V2H9v2H7.33A1.33 1.33 0 0 0 6 5.33v15.34C6 21.4 6.6 22 7.33 22h9.34A1.33 1.33 0 0 0 18 20.67V5.33C18 4.6 17.4 4 16.67 4",
  offline: "M12 2a10 10 0 1 0 0 20a10 10 0 0 0 0-20m0 2c1.85 0 3.55.63 4.9 1.69L5.69 16.9A8 8 0 0 1 12 4m0 16a7.9 7.9 0 0 1-4.9-1.69L18.31 7.1A8 8 0 0 1 12 20",
  thermo: "M15 13V5a3 3 0 0 0-6 0v8a5 5 0 1 0 6 0m-3-9a1 1 0 0 1 1 1v3h-2V5a1 1 0 0 1 1-1",
  drop: "M12 20a6 6 0 0 1-6-6c0-4 6-10.75 6-10.75S18 10 18 14a6 6 0 0 1-6 6",
  rain: "M14.5 6.92 13 5.77V3.4c0-.26.22-.48.5-.48s.5.21.5.48V4h2v-.6C16 2.07 14.88 1 13.5 1S11 2.07 11 3.4v2.37L9.5 6.92 6 6.07l5.05 15.25c.15.45.55.68.95.68s.8-.23.95-.69L18 6.07zM13.28 8.5l.76.58.92-.23L13 14.8V8.29zm-3.32.59.76-.58.28-.22v6.51L9.03 8.86z",
  wind: "M4 10a1 1 0 0 1 0-2h8a2 2 0 1 0-1.41-3.41a1 1 0 0 1-1.42-1.42A4 4 0 1 1 12 10zm15 2a1 1 0 0 0 .71-1.71a1 1 0 0 0-1.42 0a1 1 0 0 1-1.41-1.41A3 3 0 1 1 19 14H5a1 1 0 0 1 0-2zm-1 6H4a1 1 0 0 1 0-2h14a3 3 0 1 1-2.12 5.12a1 1 0 0 1 1.41-1.41A1 1 0 1 0 18 18",
  sun: "m6.76 4.84-1.8-1.79-1.41 1.41 1.79 1.79zM4 10.5H1v2h3zm9-9.95h-2V3.5h2zm7.45 3.91-1.41-1.41-1.79 1.79 1.41 1.41zm-3.21 13.7 1.79 1.8 1.41-1.41-1.8-1.79zM20 10.5v2h3v-2zm-8-5c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6-2.69-6-6-6m-1 16.95h2V19.5h-2zm-7.45-3.91 1.41 1.41 1.79-1.8-1.41-1.41z",
  cloud: "M19.35 10.04A7.49 7.49 0 0 0 12 4C9.11 4 6.6 5.64 5.35 8.04A5.994 5.994 0 0 0 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96",
  moon: "M14 2c1.82 0 3.53.5 5 1.35-2.99 1.73-5 4.95-5 8.65s2.01 6.92 5 8.65A10 10 0 0 1 14 22C8.48 22 4 17.52 4 12S8.48 2 14 2",
  bolt: "M11 21h-1l1-7H7.5c-.58 0-.57-.32-.38-.66s.05-.08.07-.12C8.48 10.94 10.42 7.54 13 3h1l-1 7h3.5c.49 0 .56.33.47.51l-.07.15C12.96 17.55 11 21 11 21",
  gauge: "m20.38 8.57-1.23 1.85a8 8 0 0 1-.22 7.58H5.07A8 8 0 0 1 15.58 6.85l1.85-1.23A10 10 0 0 0 3.35 19a2 2 0 0 0 1.72 1h13.85a2 2 0 0 0 1.74-1 10 10 0 0 0-.27-10.44zm-9.79 6.84a2 2 0 0 0 2.83 0l5.66-8.49-8.49 5.66a2 2 0 0 0 0 2.83",
  home: "M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z",
  base: "M7.76 16.24C6.67 15.16 6 13.66 6 12s.67-3.16 1.76-4.24l1.42 1.42C8.45 9.9 8 10.9 8 12s.45 2.1 1.17 2.83zm8.48 0C17.33 15.16 18 13.66 18 12s-.67-3.16-1.76-4.24l-1.42 1.42C15.55 9.9 16 10.9 16 12s-.45 2.1-1.17 2.83zM12 10c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2m8 2c0 2.21-.9 4.21-2.35 5.65l1.42 1.42C20.88 17.26 22 14.76 22 12s-1.12-5.26-2.93-7.07l-1.42 1.42A7.94 7.94 0 0 1 20 12M6.35 6.35 4.93 4.93C3.12 6.74 2 9.24 2 12s1.12 5.26 2.93 7.07l1.42-1.42C4.9 16.21 4 14.21 4 12s.9-4.21 2.35-5.65",
  snow: "M22 11h-4.17l3.24-3.24-1.41-1.42L15 11h-2V9l4.66-4.66-1.42-1.41L13 6.17V2h-2v4.17L7.76 2.93 6.34 4.34 11 9v2H9L4.34 6.34 2.93 7.76 6.17 11H2v2h4.17l-3.24 3.24 1.41 1.42L9 13h2v2l-4.66 4.66 1.42 1.41L11 17.83V22h2v-4.17l3.24 3.24 1.42-1.41L13 15v-2h2l4.66 4.66 1.41-1.42L17.83 13H22z",
  soil: "M12 20H2v-2h5.75A8.03 8.03 0 0 0 2 12.26c.64-.16 1.31-.26 2-.26 4.42 0 8 3.58 8 8m10-7.74c-.64-.16-1.31-.26-2-.26-2.93 0-5.48 1.58-6.88 3.93a9.8 9.8 0 0 1 .87 4.07h8v-2h-5.75A8.06 8.06 0 0 1 22 12.26m-6.36-1.24a10.03 10.03 0 0 1 4.09-5C15.44 6.16 12 9.67 12 14v.02c.95-1.27 2.2-2.3 3.64-3m-4.22-2.17A8.53 8.53 0 0 0 6.7 4C8.14 5.86 9 8.18 9 10.71c0 .21-.03.41-.04.61.43.24.83.52 1.22.82a9.9 9.9 0 0 1 1.24-3.29",
  leaf: "M6.05 8.05a7 7 0 0 0-.02 9.88c1.47-3.4 4.09-6.24 7.36-7.93A15.95 15.95 0 0 0 8 19.32c2.6 1.23 5.8.78 7.95-1.37C19.43 14.47 20 4 20 4S9.53 4.57 6.05 8.05",
  depth: "M3 17h18v2H3zM11 4h2v7h3l-4 4-4-4h3z",
};

const TEXT = {
  de: {
    title: "Wetterstation", overview: "Übersicht", analysis: "Analyse", view: "Ansicht", stations: "Stationen", station: "Station", allStations: "Alle Stationen",
    loading: "Stationen werden geladen …", none: "Keine Ecowitt-Station gefunden",
    noneText: "Diese Karte braucht die Integration Ecowitt von Home Assistant mit mindestens einer Station.",
    failed: "Die Sensorliste konnte nicht geladen werden. Neuer Versuch in einer Minute.", notes: "Das fällt auf", fewer: "Weniger anzeigen",
    allFine: "Gerade fällt nichts auf", outside: "Außentemperatur", temperature: "Temperatur", feels: "Gefühlt", high: "Höchstwert", low: "Tiefstwert", today: "Heute",
    last24: "Letzte 24 Stunden", wind: "Wind", gust: "Böe", gustMax: "Stärkste Böe", calm: "Windstill", rain: "Regen", rainNow: "Regnet mit", dry: "Gerade trocken",
    event: "Ereignis", hour1: "Letzte Stunde", weekR: "Woche", monthR: "Monat", yearR: "Jahr", pressure: "Luftdruck", in3h: "in 3 Stunden", humidity: "Feuchte",
    dew: "Taupunkt", sun: "Sonne", solar: "Sonnenstrahlung", energy: "Sonnenenergie", uv: "UV-Index", light: "Blitze", strikes: "heute", lastStrike: "Zuletzt",
    inside: "Basisstation", airDry: "Lüften trocknet", airWet: "Lüften bringt Feuchte", airSame: "Lüften ändert kaum etwas an der Feuchte", more: "Weitere Sensoren",
    batteries: "Batterien", ok: "In Ordnung", lowB: "Schwach", mains: "Netzteil", channel: "Kanal", soil: "Bodenfeuchte", probe: "Temperaturfühler", leaf: "Blattnässe",
    pm: "Feinstaub", airq: "Luftqualität", avg24: "24-Stunden-Mittel", leak: "Wassermelder", leakOn: "Wasser erkannt", leakOff: "Trocken", depth: "Pegel",
    globe: "Hitzebelastung (WBGT)", range: "Zeitraum", d1: "24 Std.", d7: "7 Tage", d30: "30 Tage", key: "Auf einen Blick", history: "Verlauf",
    histLoad: "Verlauf wird geladen …", histNone: "Noch kein Verlauf aufgezeichnet.", histErr: "Der Verlauf konnte nicht geladen werden.", mean: "Mittel",
    band: "Spanne von Tief bis Hoch", rose: "Woher der Wind kommt",
    roseSub: "Je länger ein Strahl, desto öfter kam der Wind von dort. Kräftige Farbe steht für starken Wind.",
    rose24: "Diese Home-Assistant-Version kann Windrichtungen nicht richtig mitteln. Die Windrose zeigt deshalb nur die letzten 24 Stunden.", mainDir: "Meistens aus",
    months: "Monate im Vergleich", month: "Monat", records: "Rekorde der letzten 12 Monate", wettest: "Nassester Tag", dryRun: "Längste Zeit ohne Regen",
    days: "Besondere Tage", daysSub: "In den letzten 12 Monaten", ice: "Eistage", frost: "Frosttage", summer: "Sommertage", heat: "Heiße Tage", wet: "Regentage",
    compare: "Stationen im Vergleich", always: "unter 0 °C, den ganzen Tag", atTime: "unter 0 °C, zeitweise", from: "ab", estimated: "Aus der Sonnenstrahlung geschätzt",
    cSun: "Sonnig", cPart: "Leicht bewölkt", cCloud: "Bewölkt", cNight: "Nacht, trocken", cDry: "Trocken", cRain: "Regen", cLight: "Leichter Regen",
    cHeavy: "Starker Regen", cOff: "Keine Daten",
    dirs: "NOSW",
    bft: ["Windstille", "Leiser Zug", "Leichte Brise", "Schwache Brise", "Mäßige Brise", "Frische Brise", "Starker Wind", "Steifer Wind", "Stürmischer Wind", "Sturm", "Schwerer Sturm", "Orkanartiger Sturm", "Orkan"],
    trend: ["Fällt schnell", "Fällt", "Gleichbleibend", "Steigt", "Steigt schnell"],
    uvs: ["Niedrig", "Mäßig", "Hoch", "Sehr hoch", "Extrem"],
    moreNotes: (n) => `${n} weitere anzeigen`,
    ago: (m) => m<1?"Gerade aktualisiert":m<60?`Vor ${m} Min. aktualisiert`:m<2880?`Vor ${Math.round(m/60)} Std. aktualisiert`:`Vor ${Math.round(m/1440)} Tagen aktualisiert`,
    nDays: (n) => n===1?"1 Tag":`${n} Tage`,
    since: (d) => `Home Assistant hat erst Daten ab ${d}.`,
    n: {
      offline: ["Keine neuen Daten", (a) => `${a}. Prüfe Strom, WLAN und die Upload-Einstellung der Station.`],
      leak: ["Wasser erkannt", (a) => a],
      storm: ["Sturmböen", (a, b) => `Böe mit ${a} in der letzten Stunde${b?` aus ${b}`:""}. Sichere lose Gegenstände.`],
      windy: ["Windig", (a) => `Böe mit ${a} in der letzten Stunde.`],
      downpour: ["Starkregen", (a) => `${a} in der letzten Stunde.`],
      thunder: ["Blitze in der Nähe", (d, z) => `Letzter Blitz um ${z}${d?`, etwa ${d} entfernt`:""}. Nach dem letzten Donner noch 30 Minuten drinnen bleiben.`],
      ice: ["Glätte möglich", (a, b) => `${a}, dazu ${b} Regen in 24 Stunden. Nasse Wege können gefrieren.`],
      frost: ["Frost", (a) => `${a}. Empfindliche Pflanzen und Wasserleitungen schützen.`],
      ground: ["Bodenfrost möglich", (a) => `${a} in Messhöhe. Direkt am Boden ist es oft kälter.`],
      hot: ["Starke Hitze", (a) => `Gefühlt ${a}. Viel trinken und die Mittagssonne meiden.`],
      uv: ["Hoher UV-Index", (a) => `UV-Index ${a}. Schatten, Kleidung und Sonnencreme nutzen.`],
      falling: ["Luftdruck fällt schnell", (a) => `${a} in 3 Stunden. Oft folgen Wind und Regen.`],
      co2: ["Verbrauchte Luft", (a) => `${a} CO₂. Jetzt lüften.`],
      dust: ["Viel Feinstaub", (n, a) => `${n}: ${a} PM2,5 im 24-Stunden-Mittel. Die WHO empfiehlt höchstens 15 µg/m³.`],
      airing: ["Lüften lohnt sich", (h, d) => `${h} an der Basisstation. Die Luft draußen enthält ${d} weniger Wasser.`],
      soil: ["Boden trocken", (n, a) => `${n}: ${a}`],
      battery: ["Batterie schwach", (a) => a],
    },
    form: { title: "Titel", view: "Startansicht", station: "Nur diese Station zeigen", exclude: "Sensoren ausblenden", rain: "Regenmesser", collapsed: "Anfangs eingeklappt", soil_min: "Hinweis bei Bodenfeuchte unter", auto: "Automatisch", gauge: "Kippwaage", piezo: "Piezo (WS85, WS90)" },
  },
  en: {
    title: "Weather station", overview: "Overview", analysis: "Analysis", view: "View", stations: "Stations", station: "Station", allStations: "All stations",
    loading: "Loading stations …", none: "No Ecowitt station found", noneText: "This card needs the Ecowitt integration of Home Assistant with at least one station.",
    failed: "The sensor list could not be loaded. Trying again in a minute.", notes: "Worth a look", fewer: "Show less", allFine: "Nothing stands out right now",
    outside: "Outdoor temperature", temperature: "Temperature", feels: "Feels like", high: "High", low: "Low", today: "Today", last24: "Last 24 hours", wind: "Wind",
    gust: "Gust", gustMax: "Strongest gust", calm: "Calm", rain: "Rain", rainNow: "Raining at", dry: "Dry right now", event: "Event", hour1: "Last hour", weekR: "Week",
    monthR: "Month", yearR: "Year", pressure: "Air pressure", in3h: "in 3 hours", humidity: "Humidity", dew: "Dew point", sun: "Sun", solar: "Solar radiation",
    energy: "Solar energy", uv: "UV index", light: "Lightning", strikes: "today", lastStrike: "Last", inside: "Base station", airDry: "Airing dries",
    airWet: "Airing adds moisture", airSame: "Airing hardly changes the moisture", more: "More sensors", batteries: "Batteries", ok: "OK", lowB: "Low",
    mains: "Mains power", channel: "Channel", soil: "Soil moisture", probe: "Temperature probe", leaf: "Leaf wetness", pm: "Fine dust", airq: "Air quality",
    avg24: "24-hour average", leak: "Water leak", leakOn: "Water detected", leakOff: "Dry", depth: "Depth", globe: "Heat stress (WBGT)", range: "Period", d1: "24 h",
    d7: "7 days", d30: "30 days", key: "At a glance", history: "History", histLoad: "Loading history …", histNone: "No history recorded yet.",
    histErr: "The history could not be loaded.", mean: "Average", band: "Range from low to high", rose: "Where the wind comes from",
    roseSub: "The longer a ray, the more often the wind came from there. Strong colour means strong wind.",
    rose24: "This Home Assistant version cannot average wind directions correctly, so the wind rose only shows the last 24 hours.", mainDir: "Mostly from",
    months: "Months compared", month: "Month", records: "Records of the last 12 months", wettest: "Wettest day", dryRun: "Longest spell without rain",
    days: "Notable days", daysSub: "In the last 12 months", ice: "Ice days", frost: "Frost days", summer: "Summer days", heat: "Hot days", wet: "Rain days",
    compare: "Stations compared", always: "below 0 °C all day", atTime: "below 0 °C at times", from: "from", estimated: "Estimated from solar radiation", cSun: "Sunny",
    cPart: "Partly cloudy", cCloud: "Cloudy", cNight: "Night, dry", cDry: "Dry", cRain: "Rain", cLight: "Light rain", cHeavy: "Heavy rain", cOff: "No data",
    dirs: "NESW",
    bft: ["Calm", "Light air", "Light breeze", "Gentle breeze", "Moderate breeze", "Fresh breeze", "Strong breeze", "Near gale", "Gale", "Strong gale", "Storm", "Violent storm", "Hurricane force"],
    trend: ["Falling fast", "Falling", "Steady", "Rising", "Rising fast"],
    uvs: ["Low", "Moderate", "High", "Very high", "Extreme"],
    moreNotes: (n) => `Show ${n} more`,
    ago: (m) => m<1?"Updated just now":m<60?`Updated ${m} min ago`:m<2880?`Updated ${Math.round(m/60)} h ago`:`Updated ${Math.round(m/1440)} days ago`,
    nDays: (n) => n===1?"1 day":`${n} days`,
    since: (d) => `Home Assistant only has data from ${d}.`,
    n: {
      offline: ["No new data", (a) => `${a}. Check power, Wi-Fi and the upload setting of the station.`],
      leak: ["Water detected", (a) => a],
      storm: ["Gale-force gusts", (a, b) => `Gust of ${a} in the last hour${b?` from ${b}`:""}. Secure loose items.`],
      windy: ["Windy", (a) => `Gust of ${a} in the last hour.`],
      downpour: ["Heavy rain", (a) => `${a} in the last hour.`],
      thunder: ["Lightning nearby", (d, z) => `Last strike at ${z}${d?`, about ${d} away`:""}. Stay indoors for 30 minutes after the last thunder.`],
      ice: ["Slippery surfaces possible", (a, b) => `${a} after ${b} of rain in 24 hours. Wet paths can freeze.`],
      frost: ["Frost", (a) => `${a}. Protect sensitive plants and water pipes.`],
      ground: ["Ground frost possible", (a) => `${a} at sensor height. It is often colder right at the ground.`],
      hot: ["Strong heat", (a) => `Feels like ${a}. Drink plenty and avoid the midday sun.`],
      uv: ["High UV index", (a) => `UV index ${a}. Use shade, clothing and sunscreen.`],
      falling: ["Air pressure falling fast", (a) => `${a} in 3 hours. Wind and rain often follow.`],
      co2: ["Stale air", (a) => `${a} CO₂. Air the room now.`],
      dust: ["High fine dust", (n, a) => `${n}: ${a} PM2.5 as a 24-hour average. The WHO recommends no more than 15 µg/m³.`],
      airing: ["Good time to air", (h, d) => `${h} at the base station. The air outside holds ${d} less water.`],
      soil: ["Soil is dry", (n, a) => `${n}: ${a}`],
      battery: ["Battery low", (a) => a],
    },
    form: { title: "Title", view: "Start view", station: "Show only this station", exclude: "Hide sensors", rain: "Rain gauge", collapsed: "Folded at first", soil_min: "Hint when soil moisture is below", auto: "Automatic", gauge: "Tipping bucket", piezo: "Piezo (WS85, WS90)" },
  },
  nl: {
    title: "Weerstation", overview: "Overzicht", analysis: "Analyse", view: "Weergave", stations: "Stations", station: "Station", allStations: "Alle stations",
    loading: "Stations laden …", none: "Geen Ecowitt-station gevonden",
    noneText: "Deze kaart heeft de Ecowitt-integratie van Home Assistant met minstens één station nodig.",
    failed: "De sensorlijst kon niet worden geladen. Over een minuut volgt een nieuwe poging.", notes: "Valt op", fewer: "Minder tonen",
    allFine: "Op dit moment valt niets op", outside: "Buitentemperatuur", temperature: "Temperatuur", feels: "Gevoel", high: "Hoogste", low: "Laagste", today: "Vandaag",
    last24: "Laatste 24 uur", wind: "Wind", gust: "Windstoot", gustMax: "Sterkste windstoot", calm: "Windstil", rain: "Regen", rainNow: "Regent met", dry: "Nu droog",
    event: "Bui", hour1: "Laatste uur", weekR: "Week", monthR: "Maand", yearR: "Jaar", pressure: "Luchtdruk", in3h: "in 3 uur", humidity: "Vochtigheid", dew: "Dauwpunt",
    sun: "Zon", solar: "Zonnestraling", energy: "Zonne-energie", uv: "Uv-index", light: "Bliksem", strikes: "vandaag", lastStrike: "Laatste", inside: "Basisstation",
    airDry: "Luchten droogt", airWet: "Luchten brengt vocht", airSame: "Luchten verandert het vocht nauwelijks", more: "Meer sensoren", batteries: "Batterijen",
    ok: "In orde", lowB: "Zwak", mains: "Netvoeding", channel: "Kanaal", soil: "Bodemvocht", probe: "Temperatuursonde", leaf: "Bladnatheid", pm: "Fijnstof",
    airq: "Luchtkwaliteit", avg24: "24-uursgemiddelde", leak: "Waterlek", leakOn: "Water gedetecteerd", leakOff: "Droog", depth: "Diepte", globe: "Hittestress (WBGT)",
    range: "Periode", d1: "24 u", d7: "7 dagen", d30: "30 dagen", key: "In één oogopslag", history: "Verloop", histLoad: "Verloop laden …",
    histNone: "Nog geen verloop opgeslagen.", histErr: "Het verloop kon niet worden geladen.", mean: "Gemiddeld", band: "Van laagste tot hoogste",
    rose: "Waar de wind vandaan komt", roseSub: "Hoe langer een straal, hoe vaker de wind daarvandaan kwam. Een sterke kleur betekent harde wind.",
    rose24: "Deze versie van Home Assistant kan windrichtingen niet goed middelen. De windroos toont daarom alleen de laatste 24 uur.", mainDir: "Meestal uit",
    months: "Maanden vergeleken", month: "Maand", records: "Records van de laatste 12 maanden", wettest: "Natste dag", dryRun: "Langste periode zonder regen",
    days: "Bijzondere dagen", daysSub: "In de laatste 12 maanden", ice: "IJsdagen", frost: "Vorstdagen", summer: "Zomerse dagen", heat: "Tropische dagen",
    wet: "Regendagen", compare: "Stations vergeleken", always: "hele dag onder 0 °C", atTime: "soms onder 0 °C", from: "vanaf", estimated: "Geschat uit zonnestraling",
    cSun: "Zonnig", cPart: "Licht bewolkt", cCloud: "Bewolkt", cNight: "Nacht, droog", cDry: "Droog", cRain: "Regen", cLight: "Lichte regen", cHeavy: "Zware regen",
    cOff: "Geen gegevens",
    dirs: "NOZW",
    bft: ["Windstil", "Zeer zwakke wind", "Zwakke wind", "Vrij matige wind", "Matige wind", "Vrij krachtige wind", "Krachtige wind", "Harde wind", "Stormachtig", "Storm", "Zware storm", "Zeer zware storm", "Orkaan"],
    trend: ["Daalt snel", "Daalt", "Stabiel", "Stijgt", "Stijgt snel"],
    uvs: ["Laag", "Matig", "Hoog", "Zeer hoog", "Extreem"],
    moreNotes: (n) => `Nog ${n} tonen`,
    ago: (m) => m<1?"Zojuist bijgewerkt":m<60?`${m} min geleden bijgewerkt`:m<2880?`${Math.round(m/60)} uur geleden bijgewerkt`:`${Math.round(m/1440)} dagen geleden bijgewerkt`,
    nDays: (n) => n===1?"1 dag":`${n} dagen`,
    since: (d) => `Home Assistant heeft pas gegevens vanaf ${d}.`,
    n: {
      offline: ["Geen nieuwe gegevens", (a) => `${a}. Controleer stroom, wifi en de uploadinstelling van het station.`],
      leak: ["Water gedetecteerd", (a) => a],
      storm: ["Stormachtige windstoten", (a, b) => `Windstoot van ${a} in het laatste uur${b?` uit ${b}`:""}. Zet losse spullen vast.`],
      windy: ["Winderig", (a) => `Windstoot van ${a} in het laatste uur.`],
      downpour: ["Zware regen", (a) => `${a} in het laatste uur.`],
      thunder: ["Bliksem in de buurt", (d, z) => `Laatste inslag om ${z}${d?`, ongeveer ${d} ver`:""}. Blijf na de laatste donder nog 30 minuten binnen.`],
      ice: ["Gladheid mogelijk", (a, b) => `${a} na ${b} regen in 24 uur. Natte paden kunnen bevriezen.`],
      frost: ["Vorst", (a) => `${a}. Bescherm gevoelige planten en waterleidingen.`],
      ground: ["Vorst aan de grond mogelijk", (a) => `${a} op sensorhoogte. Vlak boven de grond is het vaak kouder.`],
      hot: ["Grote hitte", (a) => `Voelt als ${a}. Drink veel en mijd de middagzon.`],
      uv: ["Hoge uv-index", (a) => `Uv-index ${a}. Gebruik schaduw, kleding en zonnebrand.`],
      falling: ["Luchtdruk daalt snel", (a) => `${a} in 3 uur. Vaak volgen wind en regen.`],
      co2: ["Bedompte lucht", (a) => `${a} CO₂. Nu luchten.`],
      dust: ["Veel fijnstof", (n, a) => `${n}: ${a} PM2,5 gemiddeld over 24 uur. De WHO adviseert maximaal 15 µg/m³.`],
      airing: ["Luchten loont", (h, d) => `${h} bij het basisstation. De buitenlucht bevat ${d} minder water.`],
      soil: ["Bodem droog", (n, a) => `${n}: ${a}`],
      battery: ["Batterij zwak", (a) => a],
    },
    form: { title: "Titel", view: "Startweergave", station: "Alleen dit station tonen", exclude: "Sensoren verbergen", rain: "Regenmeter", collapsed: "Eerst ingeklapt", soil_min: "Melding bij bodemvocht onder", auto: "Automatisch", gauge: "Kantelbak", piezo: "Piëzo (WS85, WS90)" },
  },
  fr: {
    title: "Station météo", overview: "Aperçu", analysis: "Analyse", view: "Vue", stations: "Stations", station: "Station", allStations: "Toutes les stations",
    loading: "Chargement des stations …", none: "Aucune station Ecowitt trouvée",
    noneText: "Cette carte nécessite l’intégration Ecowitt de Home Assistant avec au moins une station.",
    failed: "La liste des capteurs n’a pas pu être chargée. Nouvel essai dans une minute.", notes: "À noter", fewer: "Afficher moins",
    allFine: "Rien à signaler pour l’instant", outside: "Température extérieure", temperature: "Température", feels: "Ressenti", high: "Maximum", low: "Minimum",
    today: "Aujourd’hui", last24: "Dernières 24 heures", wind: "Vent", gust: "Rafale", gustMax: "Plus forte rafale", calm: "Calme", rain: "Pluie", rainNow: "Il pleut à",
    dry: "Sec pour l’instant", event: "Épisode", hour1: "Dernière heure", weekR: "Semaine", monthR: "Mois", yearR: "Année", pressure: "Pression", in3h: "en 3 heures",
    humidity: "Humidité", dew: "Point de rosée", sun: "Soleil", solar: "Rayonnement solaire", energy: "Énergie solaire", uv: "Indice UV", light: "Foudre",
    strikes: "aujourd’hui", lastStrike: "Dernier", inside: "Station de base", airDry: "Aérer assèche", airWet: "Aérer humidifie", airSame: "Aérer change peu l’humidité",
    more: "Autres capteurs", batteries: "Piles", ok: "OK", lowB: "Faible", mains: "Secteur", channel: "Canal", soil: "Humidité du sol", probe: "Sonde de température",
    leaf: "Humidité foliaire", pm: "Particules fines", airq: "Qualité de l’air", avg24: "Moyenne sur 24 h", leak: "Détecteur de fuite", leakOn: "Eau détectée",
    leakOff: "Sec", depth: "Niveau", globe: "Stress thermique (WBGT)", range: "Période", d1: "24 h", d7: "7 jours", d30: "30 jours", key: "En un coup d’œil",
    history: "Historique", histLoad: "Chargement de l’historique …", histNone: "Aucun historique enregistré.", histErr: "L’historique n’a pas pu être chargé.",
    mean: "Moyenne", band: "Du minimum au maximum", rose: "D’où vient le vent",
    roseSub: "Plus un rayon est long, plus le vent est venu de là. Une couleur soutenue indique un vent fort.",
    rose24: "Cette version de Home Assistant ne sait pas moyenner les directions du vent. La rose des vents ne montre donc que les dernières 24 heures.",
    mainDir: "Surtout de", months: "Comparaison des mois", month: "Mois", records: "Records des 12 derniers mois", wettest: "Jour le plus pluvieux",
    dryRun: "Plus longue période sans pluie", days: "Jours particuliers", daysSub: "Sur les 12 derniers mois", ice: "Jours sans dégel", frost: "Jours de gel",
    summer: "Jours d’été", heat: "Jours très chauds", wet: "Jours de pluie", compare: "Comparaison des stations", always: "sous 0 °C toute la journée",
    atTime: "sous 0 °C par moments", from: "dès", estimated: "Estimé d’après le rayonnement", cSun: "Ensoleillé", cPart: "Peu nuageux", cCloud: "Nuageux",
    cNight: "Nuit, sec", cDry: "Sec", cRain: "Pluie", cLight: "Pluie faible", cHeavy: "Forte pluie", cOff: "Aucune donnée",
    dirs: "NESO",
    bft: ["Calme", "Très légère brise", "Légère brise", "Petite brise", "Jolie brise", "Bonne brise", "Vent frais", "Grand frais", "Coup de vent", "Fort coup de vent", "Tempête", "Violente tempête", "Ouragan"],
    trend: ["Baisse rapide", "En baisse", "Stable", "En hausse", "Hausse rapide"],
    uvs: ["Faible", "Modéré", "Élevé", "Très élevé", "Extrême"],
    moreNotes: (n) => `Afficher ${n} de plus`,
    ago: (m) => m<1?"Actualisé à l’instant":m<60?`Actualisé il y a ${m} min`:m<2880?`Actualisé il y a ${Math.round(m/60)} h`:`Actualisé il y a ${Math.round(m/1440)} jours`,
    nDays: (n) => n===1?"1 jour":`${n} jours`,
    since: (d) => `Home Assistant n’a des données qu’à partir du ${d}.`,
    n: {
      offline: ["Aucune nouvelle donnée", (a) => `${a}. Vérifie l’alimentation, le Wi-Fi et le réglage d’envoi de la station.`],
      leak: ["Eau détectée", (a) => a],
      storm: ["Rafales de tempête", (a, b) => `Rafale de ${a} dans la dernière heure${b?` (${b})`:""}. Mets les objets légers à l’abri.`],
      windy: ["Venteux", (a) => `Rafale de ${a} dans la dernière heure.`],
      downpour: ["Fortes pluies", (a) => `${a} dans la dernière heure.`],
      thunder: ["Foudre à proximité", (d, z) => `Dernier éclair à ${z}${d?`, à environ ${d}`:""}. Reste à l’intérieur 30 minutes après le dernier tonnerre.`],
      ice: ["Verglas possible", (a, b) => `${a} après ${b} de pluie en 24 heures. Les chemins mouillés peuvent geler.`],
      frost: ["Gel", (a) => `${a}. Protège les plantes fragiles et les conduites d’eau.`],
      ground: ["Gel au sol possible", (a) => `${a} à hauteur du capteur. Il fait souvent plus froid au sol.`],
      hot: ["Forte chaleur", (a) => `Ressenti ${a}. Bois beaucoup et évite le soleil de midi.`],
      uv: ["Indice UV élevé", (a) => `Indice UV ${a}. Ombre, vêtements et crème solaire conseillés.`],
      falling: ["Pression en forte baisse", (a) => `${a} en 3 heures. Vent et pluie suivent souvent.`],
      co2: ["Air vicié", (a) => `${a} de CO₂. Aère maintenant.`],
      dust: ["Beaucoup de particules fines", (n, a) => `${n} : ${a} de PM2,5 en moyenne sur 24 h. L’OMS recommande 15 µg/m³ au plus.`],
      airing: ["Bon moment pour aérer", (h, d) => `${h} à la station de base. L’air extérieur contient ${d} d’eau en moins.`],
      soil: ["Sol sec", (n, a) => `${n} : ${a}`],
      battery: ["Pile faible", (a) => a],
    },
    form: { title: "Titre", view: "Vue de départ", station: "Afficher seulement cette station", exclude: "Masquer des capteurs", rain: "Pluviomètre", collapsed: "Replié au départ", soil_min: "Avis si humidité du sol sous", auto: "Automatique", gauge: "Auget basculant", piezo: "Piézo (WS85, WS90)" },
  },
  it: {
    title: "Stazione meteo", overview: "Panoramica", analysis: "Analisi", view: "Vista", stations: "Stazioni", station: "Stazione", allStations: "Tutte le stazioni",
    loading: "Caricamento stazioni …", none: "Nessuna stazione Ecowitt trovata",
    noneText: "Questa scheda richiede l’integrazione Ecowitt di Home Assistant con almeno una stazione.",
    failed: "Impossibile caricare l’elenco dei sensori. Nuovo tentativo tra un minuto.", notes: "Da notare", fewer: "Mostra meno",
    allFine: "Al momento nulla da segnalare", outside: "Temperatura esterna", temperature: "Temperatura", feels: "Percepita", high: "Massima", low: "Minima",
    today: "Oggi", last24: "Ultime 24 ore", wind: "Vento", gust: "Raffica", gustMax: "Raffica più forte", calm: "Calma", rain: "Pioggia", rainNow: "Piove a",
    dry: "Al momento asciutto", event: "Evento", hour1: "Ultima ora", weekR: "Settimana", monthR: "Mese", yearR: "Anno", pressure: "Pressione", in3h: "in 3 ore",
    humidity: "Umidità", dew: "Punto di rugiada", sun: "Sole", solar: "Radiazione solare", energy: "Energia solare", uv: "Indice UV", light: "Fulmini", strikes: "oggi",
    lastStrike: "Ultimo", inside: "Stazione base", airDry: "Arieggiare asciuga", airWet: "Arieggiare porta umidità", airSame: "Arieggiare cambia poco l’umidità",
    more: "Altri sensori", batteries: "Batterie", ok: "OK", lowB: "Scarica", mains: "Rete elettrica", channel: "Canale", soil: "Umidità del suolo",
    probe: "Sonda di temperatura", leaf: "Bagnatura fogliare", pm: "Polveri sottili", airq: "Qualità dell’aria", avg24: "Media 24 ore", leak: "Perdita d’acqua",
    leakOn: "Acqua rilevata", leakOff: "Asciutto", depth: "Livello", globe: "Stress termico (WBGT)", range: "Periodo", d1: "24 h", d7: "7 giorni", d30: "30 giorni",
    key: "In sintesi", history: "Andamento", histLoad: "Caricamento andamento …", histNone: "Nessun andamento registrato.", histErr: "Impossibile caricare l’andamento.",
    mean: "Media", band: "Da minima a massima", rose: "Da dove viene il vento",
    roseSub: "Più lungo è il raggio, più spesso il vento è arrivato da lì. Il colore intenso indica vento forte.",
    rose24: "Questa versione di Home Assistant non calcola bene la media delle direzioni del vento. La rosa dei venti mostra quindi solo le ultime 24 ore.",
    mainDir: "Soprattutto da", months: "Mesi a confronto", month: "Mese", records: "Record degli ultimi 12 mesi", wettest: "Giorno più piovoso",
    dryRun: "Periodo più lungo senza pioggia", days: "Giorni particolari", daysSub: "Negli ultimi 12 mesi", ice: "Giorni di ghiaccio", frost: "Giorni di gelo",
    summer: "Giorni estivi", heat: "Giorni molto caldi", wet: "Giorni di pioggia", compare: "Stazioni a confronto", always: "sotto 0 °C tutto il giorno",
    atTime: "sotto 0 °C a tratti", from: "da", estimated: "Stimato dalla radiazione solare", cSun: "Soleggiato", cPart: "Poco nuvoloso", cCloud: "Nuvoloso",
    cNight: "Notte, asciutto", cDry: "Asciutto", cRain: "Pioggia", cLight: "Pioggia leggera", cHeavy: "Pioggia forte", cOff: "Nessun dato",
    dirs: "NESO",
    bft: ["Calma", "Bava di vento", "Brezza leggera", "Brezza tesa", "Vento moderato", "Vento teso", "Vento fresco", "Vento forte", "Burrasca", "Burrasca forte", "Tempesta", "Tempesta violenta", "Uragano"],
    trend: ["In rapido calo", "In calo", "Stabile", "In aumento", "In rapido aumento"],
    uvs: ["Basso", "Moderato", "Alto", "Molto alto", "Estremo"],
    moreNotes: (n) => `Mostra altri ${n}`,
    ago: (m) => m<1?"Aggiornato ora":m<60?`Aggiornato ${m} min fa`:m<2880?`Aggiornato ${Math.round(m/60)} h fa`:`Aggiornato ${Math.round(m/1440)} giorni fa`,
    nDays: (n) => n===1?"1 giorno":`${n} giorni`,
    since: (d) => `Home Assistant ha dati solo dal ${d}.`,
    n: {
      offline: ["Nessun nuovo dato", (a) => `${a}. Controlla alimentazione, Wi-Fi e impostazione di invio della stazione.`],
      leak: ["Acqua rilevata", (a) => a],
      storm: ["Raffiche di burrasca", (a, b) => `Raffica di ${a} nell’ultima ora${b?` (${b})`:""}. Fissa gli oggetti leggeri.`],
      windy: ["Ventoso", (a) => `Raffica di ${a} nell’ultima ora.`],
      downpour: ["Pioggia forte", (a) => `${a} nell’ultima ora.`],
      thunder: ["Fulmini nelle vicinanze", (d, z) => `Ultimo fulmine alle ${z}${d?`, a circa ${d}`:""}. Resta al chiuso per 30 minuti dopo l’ultimo tuono.`],
      ice: ["Possibile ghiaccio", (a, b) => `${a} dopo ${b} di pioggia in 24 ore. I vialetti bagnati possono gelare.`],
      frost: ["Gelo", (a) => `${a}. Proteggi le piante sensibili e i tubi dell’acqua.`],
      ground: ["Possibile gelo al suolo", (a) => `${a} all’altezza del sensore. Al suolo è spesso più freddo.`],
      hot: ["Caldo intenso", (a) => `Percepiti ${a}. Bevi molto ed evita il sole di mezzogiorno.`],
      uv: ["Indice UV alto", (a) => `Indice UV ${a}. Usa ombra, vestiti e crema solare.`],
      falling: ["Pressione in rapido calo", (a) => `${a} in 3 ore. Spesso seguono vento e pioggia.`],
      co2: ["Aria viziata", (a) => `${a} di CO₂. Arieggia ora.`],
      dust: ["Molte polveri sottili", (n, a) => `${n}: ${a} di PM2,5 in media su 24 ore. L’OMS consiglia al massimo 15 µg/m³.`],
      airing: ["Conviene arieggiare", (h, d) => `${h} alla stazione base. L’aria esterna contiene ${d} di acqua in meno.`],
      soil: ["Suolo asciutto", (n, a) => `${n}: ${a}`],
      battery: ["Batteria scarica", (a) => a],
    },
    form: { title: "Titolo", view: "Vista iniziale", station: "Mostra solo questa stazione", exclude: "Nascondi sensori", rain: "Pluviometro", collapsed: "Chiuse all’inizio", soil_min: "Avviso se umidità del suolo sotto", auto: "Automatico", gauge: "A bascula", piezo: "Piezo (WS85, WS90)" },
  },
  es: {
    title: "Estación meteorológica", overview: "Resumen", analysis: "Análisis", view: "Vista", stations: "Estaciones", station: "Estación",
    allStations: "Todas las estaciones", loading: "Cargando estaciones …", none: "No se encontró ninguna estación Ecowitt",
    noneText: "Esta tarjeta necesita la integración Ecowitt de Home Assistant con al menos una estación.",
    failed: "No se pudo cargar la lista de sensores. Nuevo intento en un minuto.", notes: "Llama la atención", fewer: "Mostrar menos",
    allFine: "Ahora mismo no destaca nada", outside: "Temperatura exterior", temperature: "Temperatura", feels: "Sensación", high: "Máxima", low: "Mínima", today: "Hoy",
    last24: "Últimas 24 horas", wind: "Viento", gust: "Racha", gustMax: "Racha más fuerte", calm: "Calma", rain: "Lluvia", rainNow: "Llueve a", dry: "Ahora sin lluvia",
    event: "Episodio", hour1: "Última hora", weekR: "Semana", monthR: "Mes", yearR: "Año", pressure: "Presión", in3h: "en 3 horas", humidity: "Humedad",
    dew: "Punto de rocío", sun: "Sol", solar: "Radiación solar", energy: "Energía solar", uv: "Índice UV", light: "Rayos", strikes: "hoy", lastStrike: "Último",
    inside: "Estación base", airDry: "Ventilar seca", airWet: "Ventilar humedece", airSame: "Ventilar apenas cambia la humedad", more: "Más sensores", batteries: "Pilas",
    ok: "Correcta", lowB: "Baja", mains: "Corriente", channel: "Canal", soil: "Humedad del suelo", probe: "Sonda de temperatura", leaf: "Humedad foliar",
    pm: "Partículas finas", airq: "Calidad del aire", avg24: "Media de 24 h", leak: "Fuga de agua", leakOn: "Agua detectada", leakOff: "Seco", depth: "Nivel",
    globe: "Estrés térmico (WBGT)", range: "Periodo", d1: "24 h", d7: "7 días", d30: "30 días", key: "De un vistazo", history: "Historial",
    histLoad: "Cargando historial …", histNone: "Todavía no hay historial.", histErr: "No se pudo cargar el historial.", mean: "Media", band: "De mínima a máxima",
    rose: "De dónde viene el viento", roseSub: "Cuanto más largo el rayo, más veces vino el viento de ahí. Un color intenso indica viento fuerte.",
    rose24: "Esta versión de Home Assistant no promedia bien las direcciones del viento. La rosa solo muestra las últimas 24 horas.", mainDir: "Sobre todo del",
    months: "Comparación de meses", month: "Mes", records: "Récords de los últimos 12 meses", wettest: "Día más lluvioso", dryRun: "Periodo más largo sin lluvia",
    days: "Días destacados", daysSub: "En los últimos 12 meses", ice: "Días de hielo", frost: "Días de helada", summer: "Días de verano", heat: "Días muy calurosos",
    wet: "Días de lluvia", compare: "Comparación de estaciones", always: "bajo 0 °C todo el día", atTime: "bajo 0 °C a ratos", from: "desde",
    estimated: "Estimado por la radiación solar", cSun: "Soleado", cPart: "Algo nuboso", cCloud: "Nublado", cNight: "Noche, seco", cDry: "Seco", cRain: "Lluvia",
    cLight: "Lluvia débil", cHeavy: "Lluvia fuerte", cOff: "Sin datos",
    dirs: "NESO",
    bft: ["Calma", "Ventolina", "Brisa muy débil", "Brisa ligera", "Brisa moderada", "Brisa fresca", "Brisa fuerte", "Viento fuerte", "Temporal", "Temporal fuerte", "Temporal duro", "Temporal muy duro", "Huracán"],
    trend: ["Baja rápido", "Baja", "Estable", "Sube", "Sube rápido"],
    uvs: ["Bajo", "Moderado", "Alto", "Muy alto", "Extremo"],
    moreNotes: (n) => `Mostrar ${n} más`,
    ago: (m) => m<1?"Actualizado ahora":m<60?`Actualizado hace ${m} min`:m<2880?`Actualizado hace ${Math.round(m/60)} h`:`Actualizado hace ${Math.round(m/1440)} días`,
    nDays: (n) => n===1?"1 día":`${n} días`,
    since: (d) => `Home Assistant solo tiene datos desde el ${d}.`,
    n: {
      offline: ["Sin datos nuevos", (a) => `${a}. Revisa la corriente, el wifi y el ajuste de envío de la estación.`],
      leak: ["Agua detectada", (a) => a],
      storm: ["Rachas de temporal", (a, b) => `Racha de ${a} en la última hora${b?` (${b})`:""}. Asegura los objetos sueltos.`],
      windy: ["Ventoso", (a) => `Racha de ${a} en la última hora.`],
      downpour: ["Lluvia fuerte", (a) => `${a} en la última hora.`],
      thunder: ["Rayos cerca", (d, z) => `Último rayo a las ${z}${d?`, a unos ${d}`:""}. Quédate dentro 30 minutos después del último trueno.`],
      ice: ["Posible hielo", (a, b) => `${a} tras ${b} de lluvia en 24 horas. Los caminos mojados pueden helarse.`],
      frost: ["Helada", (a) => `${a}. Protege las plantas delicadas y las tuberías.`],
      ground: ["Posible helada en el suelo", (a) => `${a} a la altura del sensor. A ras de suelo suele hacer más frío.`],
      hot: ["Mucho calor", (a) => `Sensación de ${a}. Bebe mucho y evita el sol del mediodía.`],
      uv: ["Índice UV alto", (a) => `Índice UV ${a}. Usa sombra, ropa y crema solar.`],
      falling: ["La presión baja rápido", (a) => `${a} en 3 horas. Suelen seguir viento y lluvia.`],
      co2: ["Aire cargado", (a) => `${a} de CO₂. Ventila ahora.`],
      dust: ["Muchas partículas finas", (n, a) => `${n}: ${a} de PM2,5 de media en 24 h. La OMS recomienda 15 µg/m³ como máximo.`],
      airing: ["Conviene ventilar", (h, d) => `${h} en la estación base. El aire exterior contiene ${d} menos de agua.`],
      soil: ["Suelo seco", (n, a) => `${n}: ${a}`],
      battery: ["Pila baja", (a) => a],
    },
    form: { title: "Título", view: "Vista inicial", station: "Mostrar solo esta estación", exclude: "Ocultar sensores", rain: "Pluviómetro", collapsed: "Plegado al inicio", soil_min: "Aviso si humedad del suelo bajo", auto: "Automático", gauge: "Balancín", piezo: "Piezo (WS85, WS90)" },
  },
  pl: {
    title: "Stacja pogodowa", overview: "Przegląd", analysis: "Analiza", view: "Widok", stations: "Stacje", station: "Stacja", allStations: "Wszystkie stacje",
    loading: "Wczytywanie stacji …", none: "Nie znaleziono stacji Ecowitt", noneText: "Ta karta wymaga integracji Ecowitt w Home Assistant z co najmniej jedną stacją.",
    failed: "Nie udało się wczytać listy czujników. Ponowna próba za minutę.", notes: "Warto zauważyć", fewer: "Pokaż mniej", allFine: "Obecnie nic nie zwraca uwagi",
    outside: "Temperatura na zewnątrz", temperature: "Temperatura", feels: "Odczuwalna", high: "Maksimum", low: "Minimum", today: "Dziś", last24: "Ostatnie 24 godziny",
    wind: "Wiatr", gust: "Poryw", gustMax: "Najsilniejszy poryw", calm: "Cisza", rain: "Deszcz", rainNow: "Pada z natężeniem", dry: "Teraz sucho", event: "Opad",
    hour1: "Ostatnia godzina", weekR: "Tydzień", monthR: "Miesiąc", yearR: "Rok", pressure: "Ciśnienie", in3h: "w 3 godziny", humidity: "Wilgotność", dew: "Punkt rosy",
    sun: "Słońce", solar: "Promieniowanie słoneczne", energy: "Energia słoneczna", uv: "Indeks UV", light: "Wyładowania", strikes: "dzisiaj", lastStrike: "Ostatnio",
    inside: "Stacja bazowa", airDry: "Wietrzenie osusza", airWet: "Wietrzenie nawilża", airSame: "Wietrzenie prawie nie zmienia wilgoci", more: "Inne czujniki",
    batteries: "Baterie", ok: "OK", lowB: "Słaba", mains: "Zasilacz", channel: "Kanał", soil: "Wilgotność gleby", probe: "Sonda temperatury", leaf: "Zwilżenie liści",
    pm: "Pył zawieszony", airq: "Jakość powietrza", avg24: "Średnia 24 h", leak: "Czujnik zalania", leakOn: "Wykryto wodę", leakOff: "Sucho", depth: "Poziom",
    globe: "Stres cieplny (WBGT)", range: "Okres", d1: "24 h", d7: "7 dni", d30: "30 dni", key: "W skrócie", history: "Przebieg", histLoad: "Wczytywanie przebiegu …",
    histNone: "Brak zapisanego przebiegu.", histErr: "Nie udało się wczytać przebiegu.", mean: "Średnia", band: "Od minimum do maksimum", rose: "Skąd wieje wiatr",
    roseSub: "Im dłuższy promień, tym częściej wiało z tej strony. Mocny kolor oznacza silny wiatr.",
    rose24: "Ta wersja Home Assistant nie uśrednia poprawnie kierunków wiatru, dlatego róża wiatrów pokazuje tylko ostatnie 24 godziny.",
    mainDir: "Najczęściej z kierunku", months: "Porównanie miesięcy", month: "Miesiąc", records: "Rekordy ostatnich 12 miesięcy", wettest: "Najbardziej deszczowy dzień",
    dryRun: "Najdłuższy okres bez deszczu", days: "Szczególne dni", daysSub: "W ostatnich 12 miesiącach", ice: "Dni mroźne", frost: "Dni przymrozkowe",
    summer: "Dni gorące", heat: "Dni upalne", wet: "Dni deszczowe", compare: "Porównanie stacji", always: "poniżej 0 °C przez cały dzień",
    atTime: "chwilami poniżej 0 °C", from: "od", estimated: "Oszacowano z promieniowania", cSun: "Słonecznie", cPart: "Lekkie zachmurzenie", cCloud: "Pochmurno",
    cNight: "Noc, sucho", cDry: "Sucho", cRain: "Deszcz", cLight: "Słaby deszcz", cHeavy: "Silny deszcz", cOff: "Brak danych",
    dirs: "NESW",
    bft: ["Cisza", "Powiew", "Słaby wiatr", "Łagodny wiatr", "Umiarkowany wiatr", "Dość silny wiatr", "Silny wiatr", "Bardzo silny wiatr", "Sztorm", "Silny sztorm", "Bardzo silny sztorm", "Gwałtowny sztorm", "Huragan"],
    trend: ["Szybko spada", "Spada", "Stabilne", "Rośnie", "Szybko rośnie"],
    uvs: ["Niski", "Umiarkowany", "Wysoki", "Bardzo wysoki", "Ekstremalny"],
    moreNotes: (n) => `Pokaż jeszcze ${n}`,
    ago: (m) => m<1?"Zaktualizowano przed chwilą":m<60?`Zaktualizowano ${m} min temu`:m<2880?`Zaktualizowano ${Math.round(m/60)} godz. temu`:`Zaktualizowano ${Math.round(m/1440)} dni temu`,
    nDays: (n) => n===1?"1 dzień":`${n} dni`,
    since: (d) => `Home Assistant ma dane dopiero od ${d}.`,
    n: {
      offline: ["Brak nowych danych", (a) => `${a}. Sprawdź zasilanie, Wi-Fi i ustawienie wysyłania w stacji.`],
      leak: ["Wykryto wodę", (a) => a],
      storm: ["Porywy sztormowe", (a, b) => `Poryw ${a} w ostatniej godzinie${b?` (${b})`:""}. Zabezpiecz luźne przedmioty.`],
      windy: ["Wietrznie", (a) => `Poryw ${a} w ostatniej godzinie.`],
      downpour: ["Ulewa", (a) => `${a} w ostatniej godzinie.`],
      thunder: ["Wyładowania w pobliżu", (d, z) => `Ostatnie wyładowanie o ${z}${d?`, około ${d} stąd`:""}. Zostań w środku 30 minut po ostatnim grzmocie.`],
      ice: ["Możliwa gołoledź", (a, b) => `${a} po ${b} deszczu w 24 godziny. Mokre ścieżki mogą zamarznąć.`],
      frost: ["Mróz", (a) => `${a}. Chroń wrażliwe rośliny i rury z wodą.`],
      ground: ["Możliwy przymrozek przy gruncie", (a) => `${a} na wysokości czujnika. Przy gruncie często jest zimniej.`],
      hot: ["Silny upał", (a) => `Odczuwalne ${a}. Pij dużo i unikaj południowego słońca.`],
      uv: ["Wysoki indeks UV", (a) => `Indeks UV ${a}. Cień, odzież i krem z filtrem.`],
      falling: ["Ciśnienie szybko spada", (a) => `${a} w 3 godziny. Często potem wieje i pada.`],
      co2: ["Zużyte powietrze", (a) => `${a} CO₂. Przewietrz teraz.`],
      dust: ["Dużo pyłu", (n, a) => `${n}: ${a} PM2,5 średnio w 24 h. WHO zaleca najwyżej 15 µg/m³.`],
      airing: ["Warto przewietrzyć", (h, d) => `${h} przy stacji bazowej. Powietrze na zewnątrz ma o ${d} mniej wody.`],
      soil: ["Sucha gleba", (n, a) => `${n}: ${a}`],
      battery: ["Słaba bateria", (a) => a],
    },
    form: { title: "Tytuł", view: "Widok początkowy", station: "Pokaż tylko tę stację", exclude: "Ukryj czujniki", rain: "Deszczomierz", collapsed: "Zwinięte na początku", soil_min: "Wskazówka przy wilgotności gleby poniżej", auto: "Automatycznie", gauge: "Korytkowy", piezo: "Piezo (WS85, WS90)" },
  },
};

const textFor = (lang) => TEXT[String(lang || "en").toLowerCase().split(/[-_]/)[0]] || TEXT.en;

/* ---------- helpers ---------- */
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const icon = (name, cls = "") => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[name]}"/></svg>`;
const num = (v) => { if (v == null || v === "" || typeof v === "boolean") return null; const n = Number(v); return Number.isFinite(n) ? n : null; };
const mean = (list) => { const l = list.filter((v) => v != null); return l.length ? l.reduce((a, b) => a + b, 0) / l.length : null; };
const low = (list) => { const l = list.filter((v) => v != null); return l.length ? l.reduce((a, b) => Math.min(a, b)) : null; };
const high = (list) => { const l = list.filter((v) => v != null); return l.length ? l.reduce((a, b) => Math.max(a, b)) : null; };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const gone = (s) => !s || s.state === "unavailable" || s.state === "unknown";

/* All calculations use °C, km/h, mm, hPa and km. Values are shown in the unit Home Assistant uses for the sensor. */
const UNIT = { __proto__: null, "°C": [1, 0], "°F": [5 / 9, -160 / 9], K: [1, -273.15], "km/h": [1, 0], mph: [1.609344, 0], "m/s": [3.6, 0], kn: [1.852, 0], "ft/s": [1.09728, 0], "in/s": [0.09144, 0], "mm/s": [0.0036, 0],
  mm: [1, 0], cm: [10, 0], in: [25.4, 0], "mm/h": [1, 0], "in/h": [25.4, 0], "mm/d": [1 / 24, 0], "in/d": [25.4 / 24, 0], hPa: [1, 0], mbar: [1, 0], Pa: [0.01, 0], kPa: [10, 0], bar: [1000, 0], cbar: [10, 0], mPa: [1e-5, 0], inHg: [33.86389, 0], inH2O: [2.49089, 0], mmHg: [1.333224, 0], psi: [68.94757, 0], MPa: [10000, 0], km: [1, 0], mi: [1.609344, 0], m: [0.001, 0] };
const DIGITS = { __proto__: null, "°C": 1, "°F": 1, "m/s": 1, mm: 1, in: 2, "mm/h": 1, "in/h": 2, inHg: 2, psi: 2, kPa: 1, mmHg: 0, hPa: 0, mbar: 0 };
export const toBase = (v, unit) => { if (v == null) return null; if (unit === "Beaufort") return 3.01 * v ** 1.5; const u = UNIT[unit]; return u ? v * u[0] + u[1] : v; };
export const fromBase = (v, unit) => { if (v == null) return null; if (unit === "Beaufort") return beaufort(v); const u = UNIT[unit]; return u ? (v - u[1]) / u[0] : v; };
const FORCE = [1, 6, 12, 20, 29, 39, 50, 62, 75, 89, 103, 118];
export const beaufort = (kmh) => { const i = FORCE.findIndex((x) => kmh < x); return i < 0 ? 12 : i; };

/* Magnus formula over water */
const vapour = (t) => 6.112 * Math.exp((17.62 * t) / (243.12 + t));
export const water = (t, rh) => (t == null || rh == null ? null : (216.7 * vapour(t) * rh) / 100 / (273.15 + t));

/** Sine of the sun's height above the horizon. Accurate to about half a degree. */
export function sunHeight(ms, lat, lon) {
  const rad = Math.PI / 180, d = ms / DAY - 10957.5, g = (357.529 + 0.98560028 * d) * rad, L = (280.459 + 0.98564736 * d + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad, e = 23.439 * rad;
  const dec = Math.asin(Math.sin(e) * Math.sin(L)), ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)), hour = (280.46061837 + 360.98564736629 * d + lon) * rad - ra;
  return Math.sin(lat * rad) * Math.sin(dec) + Math.cos(lat * rad) * Math.cos(dec) * Math.cos(hour);
}
/** Share of the radiation a cloudless sky would give (Haurwitz model). */
export const clearness = (solar, s) => (solar == null || s == null || s < 0.12 ? null : solar / (1098 * s * Math.exp(-0.057 / s)));

/* Step series: [[time, value], ...]; a value holds until the next entry. */
const at = (s, t) => { let lo = 0, hi = s.length - 1, r = null; while (lo <= hi) { const m = (lo + hi) >> 1; if (s[m][0] <= t) { r = s[m][1]; lo = m + 1; } else hi = m - 1; } return r; };
const between = (s, a, b) => { const first = at(s, a), out = first == null ? [] : [[a, first]]; for (const p of s) if (p[0] > a && p[0] <= b) out.push(p); return out; };
export function average(s, a, b) {
  const part = between(s, a, b); let sum = 0, time = 0;
  part.forEach(([t, v], i) => { if (v == null) return; const d = (part[i + 1]?.[0] ?? b) - t; sum += v * d; time += d; });
  return time ? sum / time : null;
}
const peak = (s, a, b, sign = 1) => { let r = null; for (const [t, v] of between(s, a, b)) if (v != null && (!r || v * sign > r.v * sign)) r = { v, t }; return r; };
/** Rain that fell between two points in time, from a counter that starts again at zero every day. */
export function fallen(s, a, b) {
  let sum = 0, prev = null, any = false;
  for (const [t, v] of s) { if (v == null) continue; any = true; if (t > b) break; if (prev != null && t > a) sum += v >= prev ? v - prev : v; prev = v; }
  return any ? sum : null;
}
function thin(s, a, b, buckets) {
  const part = between(s, a, b); if (part.length <= buckets) return part;
  const width = (b - a) / buckets, out = []; let k = -1, acc = [];
  const flush = () => { if (acc.length) out.push([acc[acc.length >> 1][0], mean(acc.map((p) => p[1]))]); acc = []; };
  for (const p of part) { const n = Math.floor((p[0] - a) / width); if (n !== k) { flush(); k = n; } acc.push(p); }
  flush(); return out;
}
/** Joins hourly statistics into longer periods. */
export function group(rows, keyOf) {
  const m = new Map(); for (const r of rows) { const k = keyOf(r.t); if (!m.has(k)) m.set(k, []); m.get(k).push(r); }
  return [...m].map(([key, l]) => ({ key, t: l[0].t, end: l.at(-1).end, mean: mean(l.map((r) => r.mean)), min: low(l.map((r) => r.min)), max: high(l.map((r) => r.max)), change: l.some((r) => r.change != null) ? l.reduce((a, r) => a + (r.change || 0), 0) : null, n: l.length }));
}
const extreme = (rows, field, sign = 1) => { let r = null; for (const x of rows) if (x[field] != null && (!r || x[field] * sign > r.v * sign)) r = { v: x[field], t: x.t }; return r; };

/** Counts from which direction and how strongly the wind blew. pairs: [[degrees, km/h], ...] */
export const BINS = [12, 29, 50, Infinity], CALM_BINS = [3, 6, 12, Infinity];
export function windRose(pairs, bins = BINS) {
  const dirs = Array.from({ length: 16 }, () => [0, 0, 0, 0]); let calm = 0, all = 0;
  for (const [d, v] of pairs) { if (d == null || v == null) continue; all++; if (v < 1) { calm++; continue; } dirs[Math.round((((d % 360) + 360) % 360) / 22.5) % 16][bins.findIndex((x) => v < x)]++; }
  return { dirs, calm, all };
}
/** Notable days with the thresholds of the German weather service. rows: one entry per day. */
export function dayTypes(temp, rain, today) {
  const n = (rows, f) => rows.filter(f).length, done = temp.filter((r) => r.key !== today);
  let run = 0, best = null, start = null, prev = null;
  for (const r of rain) { if (r.change == null) continue; if (r.change < 0.1) { if (!run || r.t - prev > 1.6 * DAY) { run = 0; start = r.t; } run++; if (!best || run > best.n) best = { n: run, from: start, to: r.t }; } else run = 0; prev = r.t; }
  return { ice: n(done, (r) => r.max != null && r.max < 0), frost: n(temp, (r) => r.min != null && r.min < 0), summer: n(temp, (r) => r.max >= 25), heat: n(temp, (r) => r.max >= 30), wet: n(rain, (r) => r.change >= 1), dry: best };
}

/* ---------- entities ---------- */
/* The unique ID of every Ecowitt entity ends with the name of the value, for example "tempc". It stays the same when an entity is renamed. */
const ROLES = {
  temp: ["tempc", "tempf"], feels: ["tempfeelsc", "tempfeelsf"], dew: ["dewpointc", "dewpointf"], hum: ["humidity"], press: ["baromrelhpa", "baromrelin"], pabs: ["baromabshpa", "baromabsin"],
  wind: ["windspeedkmh", "windspeedmph"], gust: ["windgustkmh", "windgustmph"], gustDay: ["maxdailygustkmh", "maxdailygust"], dir: ["winddir"],
  gRate: ["rainratemm", "rainratein"], gDay: ["dailyrainmm", "dailyrainin"], gHour: ["hourlyrainmm", "hourlyrainin"], gEvent: ["eventrainmm", "eventrainin"], gWeek: ["weeklyrainmm", "weeklyrainin"], gMonth: ["monthlyrainmm", "monthlyrainin"], gYear: ["yearlyrainmm", "yearlyrainin"], g24: ["last24hrainmm", "last24hrainin"],
  pRate: ["rrain_piezomm", "rrain_piezo"], pDay: ["drain_piezomm", "drain_piezo"], pHour: ["hrain_piezomm", "hrain_piezo"], pEvent: ["erain_piezomm", "erain_piezo"], pWeek: ["wrain_piezomm", "wrain_piezo"], pMonth: ["mrain_piezomm", "mrain_piezo"], pYear: ["yrain_piezomm", "yrain_piezo"], p24: ["last24hrain_piezomm", "last24hrain_piezo"],
  solar: ["solarradiation"], uv: ["uv"], wbgt: ["wbgtc", "wbgt"], boltTime: ["lightning_time"], boltNum: ["lightning_num"], boltDist: ["lightning", "lightning_mi"],
  tin: ["tempinc", "tempinf"], hin: ["humidityin"], co2in: ["co2in"], co2: ["co2"], coPm: ["pm25_co2"], coPmDay: ["pm25_24h_co2"], coPm10: ["pm10_co2"], coTemp: ["tf_co2c", "tf_co2"], coHum: ["humi_co2"],
};
const ROLE_OF = new Map(Object.entries(ROLES).flatMap(([role, keys]) => keys.map((k) => [k, role])));
const CHANNELS = [[/^temp(\d)[cf]$/, "air", "temp"], [/^humidity(\d)$/, "air", "hum"], [/^dewpoint(\d)[cf]$/, "air", "dew"], [/^soilmoisture(\d+)$/, "soil", "hum"], [/^soil_ec_hum(\d+)$/, "soilec", "hum"], [/^soil_ec_temp(\d+)c?$/, "soilec", "temp"], [/^soil_ec(\d+)$/, "soilec", "ec"],
  [/^tf_ch(\d)c?$/, "probe", "temp"], [/^leafwetness_ch(\d)$/, "leaf", "hum"], [/^pm25_ch(\d)$/, "pm", "now"], [/^pm25_avg_24h_ch(\d)$/, "pm", "day"], [/^leak_ch(\d)$/, "leak", "on"], [/^depth_ch(\d)$/, "depth", "depth"], [/^air_ch(\d)$/, "depth", "gap"]];
const GROUPS = ["air", "soil", "soilec", "probe", "leaf", "pm", "leak", "depth"];
const TYPE_WORDS = /[\s:–-]*(temperaturfühler|temperatur|temperature|température|temperatuur|temperatura|luftfeuchtigkeit|luftfeuchte|feuchtigkeit|bodenfeuchte|feuchte|soil moisture|humidity|humidité|vochtigheid|umidità|humedad|wilgotność|pm2[.,]5)$/i;
/** Two AA cells or a 3 V supply. All other voltages come from a single 1.5 V cell. */
const THREE_VOLT = /^wh(80|85|90)batt$/, NO_LIMIT = /^(ldsbatt\d|console_batt|bgtbatt)$/;

export function buildStations(list, hass, hide = new Set()) {
  const stations = new Map();
  for (const r of list) {
    if (r.platform !== DOMAIN || r.disabled_by || hide.has(r.entity_id) || !hass.states[r.entity_id] || !r.unique_id) continue;
    const key = r.unique_id.slice(r.unique_id.lastIndexOf("-") + 1), id = r.device_id || r.config_entry_id;
    if (!stations.has(id)) { const d = hass.devices?.[id] || {}; stations.set(id, { id, name: d.name_by_user || d.name || "Ecowitt", model: d.model || "", area: hass.areas?.[d.area_id]?.name || "", e: {}, channels: {}, batteries: [], names: {}, ids: [] }); }
    const st = stations.get(id), role = ROLE_OF.get(key); st.ids.push(r.entity_id);
    if (role) { st.e[role] ||= r.entity_id; if (r.name) st.names[role] ||= r.name.replace(TYPE_WORDS, "") || r.name; continue; }
    if (/batt\d*$/.test(key)) { st.batteries.push({ id: r.entity_id, key, name: r.name || r.original_name || r.entity_id }); continue; }
    for (const [re, g, field] of CHANNELS) { const m = key.match(re); if (!m) continue; const c = ((st.channels[g] ||= {})[m[1]] ||= { group: g, no: Number(m[1]), r: {} }); c.r[field] ||= r.entity_id; if (r.name) c.name ||= r.name.replace(TYPE_WORDS, "") || r.name; c.area ||= hass.areas?.[r.area_id]?.name; break; }
  }
  return [...stations.values()].sort((a, b) => a.name.localeCompare(b.name));
}

const STYLE = `
:host { display:block; --good:#0a7d5f; --medium:#a86400; --bad:#c9302a; --heat:#d9541e; --water:#1f74c4; --airc:#0a7d5f; --sunc:#e8a100; --sunl:#a87400; --pressc:#7a55c7; --nightc:#5361c9; --w0:#9ad9c6; --w1:#45b394; --w2:#0a7d5f; --w3:#04402f;
  --ink:var(--primary-text-color,#16242b); --muted:var(--secondary-text-color,#5b6a72); --surface:var(--ha-card-background,var(--card-background-color,#fff));
  --accent:var(--primary-color,#0288d1); --line:color-mix(in srgb,var(--ink) 13%,transparent); --tint:color-mix(in srgb,var(--ink) 5%,var(--surface)); }
:host([dark]) { --good:#37d3ab; --medium:#ffc04a; --bad:#ff7169; --heat:#f0743c; --water:#4f9fec; --airc:#22b592; --sunc:#ffc53d; --sunl:#d9a01f; --pressc:#a98bf0; --nightc:#8c98f5; --w0:#2b7263; --w1:#2a9f86; --w2:#4fd0ae; --w3:#c9f7e8; }
* { box-sizing:border-box; }
ha-card { display:block; overflow:clip; color:var(--ink); background:var(--surface); border-radius:var(--ha-card-border-radius,12px); font-family:var(--ha-font-family-body,var(--primary-font-family,system-ui,sans-serif)); font-size:14px; line-height:1.45; container-type:inline-size; }
button { font:inherit; color:inherit; cursor:pointer; } button:focus-visible { outline:2px solid var(--accent); outline-offset:2px; }
h2,h3,h4,p { margin:0; } [hidden] { display:none !important; }
.i { flex:none; width:20px; height:20px; fill:currentColor; }
.wrap { padding:20px; }
.head { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px; }
h2 { font-size:20px; font-weight:600; line-height:1.25; overflow-wrap:anywhere; }
h3 { font-size:16px; font-weight:600; } .sub { color:var(--muted); }
.seg { display:inline-flex; flex-wrap:wrap; padding:3px; border-radius:20px; background:var(--tint); }
.seg button { min-height:36px; padding:0 14px; border:0; border-radius:17px; background:none; }
.seg button[aria-pressed=true] { background:var(--surface); box-shadow:0 1px 3px rgba(0,0,0,.25); font-weight:600; }
.seg button:disabled { opacity:.45; cursor:default; }
.facts { display:grid; grid-template-columns:repeat(auto-fit,minmax(150px,1fr)); gap:16px 20px; margin-top:20px; }
.fact { min-width:0; } .fact span { display:block; font-size:13px; color:var(--muted); } .fact b { display:block; font-size:20px; font-weight:600; line-height:1.3; } .fact small { display:block; font-size:13px; color:var(--muted); overflow-wrap:anywhere; }
.notes { margin:10px 0 0; padding:0; list-style:none; border-radius:14px; background:var(--tint); }
.notes li + li { border-top:1px solid var(--line); }
.note { display:flex; gap:12px; width:100%; padding:12px 14px; border:0; border-radius:14px; background:none; text-align:left; }
button.note:hover b { text-decoration:underline; } .note b { display:block; font-weight:600; } .note span { color:var(--muted); }
.note .i { margin-top:1px; } .s-bad { color:var(--bad); } .s-warn { color:var(--medium); } .s-info { color:var(--muted); } .s-ok { color:var(--good); }
.link { min-height:40px; padding:0; border:0; background:none; color:var(--ink); font-weight:600; text-decoration:underline; text-underline-offset:3px; }
.rname { display:block; font-size:16px; font-weight:600; line-height:1.3; overflow-wrap:anywhere; }
.now { display:flex; align-items:flex-end; justify-content:space-between; gap:10px; padding:10px 16px 0; }
.vals { display:flex; flex-wrap:wrap; gap:4px 14px; padding:12px 16px 0; font-size:13px; } .vals span { display:inline-flex; align-items:center; gap:5px; } .vals .i { width:16px; height:16px; color:var(--muted); } .vals .warn .i { color:var(--medium); } .vals .bad .i { color:var(--bad); }
svg.p { overflow:visible; } svg.p path { fill:none; stroke-linejoin:round; stroke-linecap:round; vector-effect:non-scaling-stroke; }
.crumb { display:inline-flex; align-items:center; gap:6px; min-height:40px; margin:-8px 0 4px -4px; padding:0 8px 0 4px; border:0; border-radius:20px; background:none; font-weight:600; } .crumb:hover { background:var(--tint); }
.hint { margin-top:10px; color:var(--muted); font-size:13px; }
.plot { position:relative; margin-top:16px; } .plot h4 { font-size:13px; font-weight:600; } .plot h4 span { font-weight:400; color:var(--muted); }
.area { position:relative; margin:6px 0 0 38px; touch-action:pan-y; } .area svg { display:block; width:100%; height:100%; }
.y { position:absolute; right:calc(100% + 8px); transform:translateY(-50%); font-size:12px; color:var(--muted); white-space:nowrap; font-variant-numeric:tabular-nums; }
.xs { position:relative; height:18px; margin:4px 0 0 38px; font-size:12px; color:var(--muted); } .xs span { position:absolute; transform:translateX(-50%); white-space:nowrap; }
.cross { position:absolute; top:0; bottom:0; width:1px; background:var(--ink); opacity:.45; pointer-events:none; }
.read { min-height:20px; margin-top:8px; font-size:13px; font-variant-numeric:tabular-nums; color:var(--muted); } .read b { color:var(--ink); font-weight:600; }
.cols { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr)); gap:0 32px; align-items:start; }
.list { margin:8px 0 0; padding:0; list-style:none; } .list li { border-top:1px solid var(--line); } .list li:first-child { border-top:0; }
.row { display:flex; align-items:center; gap:12px; width:100%; min-height:48px; padding:8px 0; border:0; background:none; text-align:left; } .row > span:first-child { flex:1; min-width:0; } .row b { display:block; font-weight:600; overflow-wrap:anywhere; } .row small { display:block; font-size:13px; color:var(--muted); } .row em { font-style:normal; text-align:right; } button.row:hover b { text-decoration:underline; } .row .i { color:var(--muted); }
.scroll { overflow-x:auto; margin-top:8px; } table { width:100%; border-collapse:collapse; font-variant-numeric:tabular-nums; } th { font-size:13px; font-weight:400; color:var(--muted); text-align:right; vertical-align:bottom; padding:6px 0 6px 12px; } td { padding:9px 0 9px 12px; border-top:1px solid var(--line); text-align:right; white-space:nowrap; } th:first-child,td:first-child { padding-left:0; text-align:left; white-space:normal; overflow-wrap:break-word; } td small { color:var(--muted); }
.msg { padding:48px 20px; text-align:center; color:var(--muted); } .msg b { display:block; color:var(--ink); font-size:16px; }
section { margin-top:18px; } section.shut { margin-top:4px; } .body > :first-child { margin-top:2px; } .tools { display:flex; flex-wrap:wrap; gap:10px 12px; margin-top:16px; } .tools .pick { margin-top:0; }
.fold { display:flex; align-items:center; gap:10px; width:100%; min-height:44px; padding:0; border:0; border-radius:8px; background:none; text-align:left; font-size:16px; font-weight:600; } .fold > span:first-child { flex:1; min-width:0; } .fold > .i:last-child { color:var(--muted); transform:rotate(90deg); transition:transform .15s; } .fold[aria-expanded=false] > .i:last-child { transform:none; } .shut { border-bottom:1px solid var(--line); } .count { display:inline-flex; align-items:center; gap:5px; }
.name { margin-top:4px; font-size:18px; } .pick { margin-top:16px; }
.grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(min(100%,290px),1fr)); gap:14px; margin-top:10px; }
.sky-sun { --sky:var(--sunc); } .sky-part { --sky:color-mix(in srgb,var(--sunc) 55%,var(--water)); } .sky-cloud,.sky-off { --sky:var(--muted); } .sky-rain { --sky:var(--water); } .sky-night { --sky:var(--nightc); }
.hero,.station { background:linear-gradient(155deg,color-mix(in srgb,var(--sky) 24%,var(--surface)),color-mix(in srgb,var(--sky) 7%,var(--surface)) 75%); }
.i.sky { color:var(--sky); } .sky-sun .i.sky,.sky-part .i.sky { color:var(--sunc); }
.hero { position:relative; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:20px 28px; margin-top:16px; padding:20px 20px 74px; border-radius:20px; overflow:hidden; }
.hero .spark { position:absolute; left:0; right:0; bottom:0; margin:0; padding:0; height:58px; } .hero .spark svg { height:58px; }
.wx { flex:1 1 220px; min-width:0; } .cond { display:flex; align-items:center; gap:8px; font-size:16px; font-weight:600; } .cond .i { width:28px; height:28px; }
.huge { display:block; margin:10px 0 0 -2px; padding:0; border:0; border-radius:8px; background:none; text-align:left; font-size:68px; font-weight:600; line-height:1; letter-spacing:-.035em; font-variant-numeric:tabular-nums; } .huge small { font-size:28px; font-weight:500; letter-spacing:0; }
dl { margin:8px 0 0; } dl div { display:flex; justify-content:space-between; gap:14px; padding:9px 0; border-top:1px solid var(--line); } dl div:first-child { border-top:0; } dt { color:var(--muted); min-width:0; } dd { margin:0; text-align:right; font-weight:600; font-variant-numeric:tabular-nums; } dt small,dd small { display:block; font-size:13px; font-weight:400; color:var(--muted); } .two dt { color:var(--ink); }
.mini { display:flex; flex-wrap:wrap; gap:4px 22px; margin-top:14px; } .mini div { display:block; padding:0; border:0; } .mini dt { font-size:13px; } .mini dd { text-align:left; }
.wind { display:flex; align-items:center; gap:14px; } .dial { position:relative; flex:none; width:160px; height:160px; padding:0; border:0; border-radius:50%; background:none; } .dial svg { display:block; width:100%; height:100%; }
.ring { fill:color-mix(in srgb,var(--surface) 70%,transparent); stroke:var(--line); } .tk { stroke:var(--muted); stroke-width:1.2; opacity:.5; } .tk.mid { stroke-width:2; opacity:.8; } .lt { fill:var(--ink); font-size:14px; font-weight:600; text-anchor:middle; } .needle path { fill:var(--airc); stroke:var(--surface); stroke-width:2; stroke-linejoin:round; } .needle.still { opacity:.35; }
.mph { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; line-height:1.15; } .mph b { font-size:30px; font-weight:600; letter-spacing:-.02em; font-variant-numeric:tabular-nums; line-height:1; } .mph small { font-size:12px; color:var(--muted); } .mph em { font-style:normal; font-weight:600; font-size:13px; }
.wtext { max-width:130px; } .wtext b { display:block; font-weight:600; } .wtext span { display:block; font-size:13px; color:var(--muted); }
.station { position:relative; display:flex; flex-direction:column; border-radius:16px; overflow:hidden; } .station:hover { box-shadow:inset 0 0 0 1px var(--line); }
.open { display:block; width:100%; padding:14px 16px 0; border:0; background:none; text-align:left; } .open::after { content:""; position:absolute; inset:0; border-radius:16px; } .open:focus-visible { outline:0; } .open:focus-visible::after { outline:2px solid var(--accent); outline-offset:-2px; }
.rstate { display:block; margin-top:2px; font-size:13px; color:var(--muted); } .big { font-size:40px; font-weight:600; line-height:1; letter-spacing:-.02em; font-variant-numeric:tabular-nums; } .big small { font-size:18px; font-weight:500; letter-spacing:0; } .now .i { width:40px; height:40px; }
.tiles { display:grid; grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr)); gap:14px; margin-top:10px; }
.tile { position:relative; display:flex; flex-direction:column; min-width:0; padding:14px 0 0; border:0; border-radius:16px; background:var(--tint); text-align:left; overflow:hidden; } .tile:hover { background:color-mix(in srgb,var(--ink) 8%,var(--surface)); } .tile > span:not(.spark) { padding:0 16px; }
.tname { display:flex; align-items:center; gap:8px; font-weight:600; } .tname .i { color:var(--muted); } .mid { margin:8px 0 4px; font-size:30px; font-weight:600; line-height:1.1; letter-spacing:-.02em; font-variant-numeric:tabular-nums; } .mid small { font-size:15px; font-weight:500; letter-spacing:0; } .line { font-size:13px; color:var(--muted); }
.sums { display:flex; flex-wrap:wrap; gap:0 14px; } .sums i { font-style:normal; } .sums b { font-weight:600; color:var(--ink); }
.spark { display:block; margin-top:auto; padding-top:12px; min-height:14px; } .spark svg { display:block; width:100%; height:44px; } svg.p .fill { stroke:none; opacity:.14; }
.l-temp { stroke:var(--heat); stroke-width:2; } .fill.l-temp { fill:var(--heat); } .l-dew { stroke:var(--ink); stroke-width:1.5; stroke-dasharray:5 4; opacity:.6; } .l-hum { stroke:var(--water); stroke-width:2; } .fill.l-hum { fill:var(--water); } .l-press { stroke:var(--pressc); stroke-width:2; } .fill.l-press { fill:var(--pressc); } .l-sun { stroke:var(--sunl); stroke-width:2; } .fill.l-sun { fill:var(--sunl); } .l-wind { stroke:var(--airc); stroke-width:2; } .l-gust { stroke:var(--airc); stroke-width:1.5; stroke-dasharray:2 4; }
.b-rain { fill:var(--water); } svg.p .b-band { fill:var(--airc); opacity:.2; } svg.p .b-band.warm { fill:var(--heat); } .gridl { stroke:var(--line); stroke-width:1; } .zero { stroke:var(--water); stroke-width:1.5; opacity:.7; }
.legend { display:flex; flex-wrap:wrap; gap:4px 16px; margin-top:6px; font-size:13px; color:var(--muted); } .legend span { display:inline-flex; align-items:center; gap:6px; } .k { width:16px; height:0; border-top:2px solid var(--heat); } .k.dash { border-top:2px dashed var(--ink); opacity:.65; } .k.band { height:12px; border:0; background:var(--heat); opacity:.25; } .k.k-wind { border-color:var(--airc); } .k.k-gust { border-top:2px dotted var(--airc); } .k.w { width:14px; height:14px; border:0; border-radius:3px; }
.tile.inset .spark svg { width:calc(100% - 32px); margin:0 auto; } .w0 { fill:var(--w0); background:var(--w0); } .w1 { fill:var(--w1); background:var(--w1); } .w2 { fill:var(--w2); background:var(--w2); } .w3 { fill:var(--w3); background:var(--w3); }
.roseBox { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr)); gap:12px 32px; align-items:center; margin-top:12px; } .rose { display:block; width:100%; max-width:360px; margin:0 auto; } .rose path { stroke:var(--surface); stroke-width:1; } .ringl { fill:none; stroke:var(--line); } .rt { font-size:10.5px; fill:var(--muted); text-anchor:middle; dominant-baseline:middle; paint-order:stroke; stroke:var(--surface); stroke-width:3px; } .roseBox .legend { margin-top:12px; }
.meter { display:block; height:5px; margin-top:6px; border-radius:3px; background:var(--line); overflow:hidden; } .meter i { display:block; height:100%; border-radius:3px; background:var(--water); }
.row > span:first-of-type { flex:1; min-width:0; } .row .i:first-child:not([class*=s-]) { color:var(--muted); } .row .s-bad { color:var(--bad); } .row .s-warn { color:var(--medium); }
@container (max-width:480px) { .wrap { padding:16px; } .facts { grid-template-columns:1fr 1fr; } .hero { padding:16px 16px 70px; } .huge { font-size:60px; } .wind { width:100%; } .wtext { max-width:none; } table { font-size:13px; } th { font-size:12px; } td,th { padding-left:6px; } }
@container (min-width:330px) and (max-width:560px) { .tiles { grid-template-columns:1fr 1fr; gap:10px; } .tile { padding-top:12px; } .tile > span:not(.spark) { padding:0 12px; } .mid { font-size:26px; } .tile:last-child:nth-child(odd) { grid-column:1/-1; } }
@media (prefers-reduced-motion:reduce) { * { transition:none !important; } }
`;

/* Home Assistant provides HTMLElement; the fallback lets Node import the calculations for tests. */
const Base = globalThis.HTMLElement || class {};

class EcowittStationCard extends Base {
  static getStubConfig() { return {}; }
  static getConfigForm() {
    const f = textFor(document.querySelector("home-assistant")?.hass?.language || document.documentElement.lang || navigator.language), t = f.form;
    const select = (options) => ({ select: { mode: "dropdown", options } });
    return {
      schema: [{ name: "title", selector: { text: {} } }, { name: "view", selector: select([{ value: "overview", label: f.overview }, { value: "analysis", label: f.analysis }]) },
        { name: "station", selector: { device: { filter: { integration: DOMAIN } } } }, { name: "exclude", selector: { entity: { multiple: true, filter: { integration: DOMAIN } } } },
        { name: "collapsed", selector: { select: { multiple: true, mode: "dropdown", options: SECTIONS.map((value) => ({ value, label: f[value] })) } } },
        { name: "", type: "grid", schema: [{ name: "rain", selector: select(["auto", "gauge", "piezo"].map((value) => ({ value, label: t[value] }))) }, { name: "soil_min", selector: { number: { min: 0, max: 100, step: 1, mode: "box", unit_of_measurement: "%" } } }] }],
      computeLabel: (item) => t[item.name],
    };
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {}; this._slotsData = new Map(); this._range = 7; this._slots = new Map();
    this.shadowRoot.innerHTML = `<style>${STYLE}</style><ha-card><div class="wrap"></div></ha-card>`;
    this._wrap = this.shadowRoot.querySelector(".wrap");
    this.shadowRoot.addEventListener("click", (e) => this._click(e));
    this._wrap.addEventListener("pointermove", (e) => this._hover(e));
    this._wrap.addEventListener("pointerdown", (e) => this._hover(e));
    this._wrap.addEventListener("pointerleave", () => this._hover(null));
  }

  setConfig(config) {
    if (!config || typeof config !== "object") throw new Error("Invalid configuration");
    if (config.soil_min != null && num(config.soil_min) == null) throw new Error("soil_min must be a number");
    if (config.exclude != null && !Array.isArray(config.exclude)) throw new Error("exclude must be a list");
    if (config.collapsed != null && !Array.isArray(config.collapsed)) throw new Error("collapsed must be a list");
    if (config.rain != null && !["auto", "gauge", "piezo"].includes(config.rain)) throw new Error("rain must be auto, gauge or piezo");
    this._config = config; this._view = config.view === "analysis" ? "analysis" : "overview"; this._sel = config.station || null; this._stations = null; this._slotsData.clear(); this._readFolds();
    this._draw(); this._load();
  }
  set hass(hass) {
    const before = this._hass; this._hass = hass; this.toggleAttribute("dark", Boolean(hass?.themes?.darkMode));
    if (!before || before.entities !== hass.entities || before.devices !== hass.devices || before.areas !== hass.areas) this._stations = null;
    else if (this._stations && !this._watch.some((id) => before.states[id] !== hass.states[id]) && before.locale === hass.locale && before.language === hass.language && before.themes === hass.themes) return;
    this._schedule(); this._load();
  }
  get hass() { return this._hass; }
  connectedCallback() { this._timer = setInterval(() => { if (!document.hidden) { this._load(); this._schedule(); } }, MIN); this._schedule(); this._load(); }
  disconnectedCallback() { clearInterval(this._timer); }
  getCardSize() { return 8; }
  getGridOptions() { return { columns: 12, min_columns: 6 }; }
  _schedule() { if (this._frame) return; this._frame = requestAnimationFrame(() => { this._frame = null; this._draw(); }); }

  /* ---------- formatting ---------- */
  get t() { return textFor(this._hass?.locale?.language || this._hass?.language); }
  get _lang() { return this._hass?.locale?.language || this._hass?.language || "en"; }
  get _zone() { return this._hass?.locale?.time_zone === "server" ? this._hass.config?.time_zone : undefined; }
  _n(v, digits = 0) { const r = Number(v.toFixed(digits)); return new Intl.NumberFormat(this._lang, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(r || 0).replace("-", "−"); }
  _pct(v) { return v == null ? "–" : `${this._n(v)} %`; }
  _unit(st, kind) {
    const roles = { temp: ["temp", "tin", "dew"], speed: ["wind", "gust"], rain: ["gDay", "pDay"], rate: ["gRate", "pRate"], press: ["press", "pabs"], dist: ["boltDist"] }[kind];
    for (const r of roles) { const u = this._state(st.e[r])?.attributes.unit_of_measurement; if (u === "Beaufort" || UNIT[u]) return u; } // attributes end up in markup, so only known units pass
    return { temp: "°C", speed: "km/h", rain: "mm", rate: "mm/h", press: "hPa", dist: "km" }[kind];
  }
  _bare(st, kind, v) { const u = this._unit(st, kind); return v == null ? "–" : this._n(fromBase(v, u), DIGITS[u] ?? 0); }
  _f(st, kind, v) { return v == null ? "–" : `${this._bare(st, kind, v)} ${this._unit(st, kind) === "Beaufort" ? "Bft" : this._unit(st, kind)}`; }
  /** A difference has no offset: 1 °C more is 1.8 °F more, not 33.8 °F. */
  _diff(st, kind, v) { const u = this._unit(st, kind), x = v / (UNIT[u]?.[0] || 1), d = kind === "press" && u === "hPa" ? 1 : DIGITS[u] ?? 0, r = Number(x.toFixed(d)); return `${r > 0 ? "+" : r < 0 ? "−" : ""}${this._n(Math.abs(r), d)} ${u}`; }
  _date(ms, o) { return new Intl.DateTimeFormat(this._lang, { timeZone: this._zone, ...o }).format(ms); }
  _time(ms, day = false) { const f = this._hass.locale?.time_format, hour12 = f === "12" ? true : f === "24" ? false : undefined; return this._date(ms, { ...(day ? { weekday: "short" } : {}), hour: "2-digit", minute: "2-digit", hour12 }); }
  _day(ms, year = false) { return this._date(ms, { day: "numeric", month: "short", ...(year ? { year: "numeric" } : {}) }); }
  _when(ms) { return this._range === 1 ? this._time(ms, this._key(ms) !== this._key(Date.now())) : this._range === 7 ? `${this._date(ms, { weekday: "short", day: "numeric", month: "numeric" })}, ${this._time(ms)}` : this._day(ms); }
  _key(ms) { const z = this._zone || ""; if (this._keyZone !== z) { this._keyZone = z; this._keyFmt = new Intl.DateTimeFormat("en-CA", { timeZone: this._zone, year: "numeric", month: "2-digit", day: "2-digit" }); } return this._keyFmt.format(ms); }
  _compass(deg) { const [n, e, s, w] = this.t.dirs, i = Math.round((((deg % 360) + 360) % 360) / 22.5) % 16; return ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"][i].replace(/[NESW]/g, (c) => ({ N: n, E: e, S: s, W: w })[c]); }

  /* ---------- live values ---------- */
  _state(id) { return id ? this._hass.states[id] : null; }
  _raw(id) { const s = this._state(id); return gone(s) ? null : num(s.state); }
  _value(id) { const s = this._state(id); return gone(s) ? null : toBase(num(s.state), s.attributes.unit_of_measurement); }
  _text(id) { const s = this._state(id); return gone(s) ? "–" : this._hass.formatEntityState?.(s) ?? `${s.state} ${s.attributes.unit_of_measurement || ""}`.trim(); }

  _model() {
    if (!this._stations && this._list) {
      let l = buildStations(this._list, this._hass, new Set(this._config.exclude || []));
      if (this._config.station) l = l.filter((s) => s.id === this._config.station);
      const twice = (n) => l.filter((s) => s.name === n).length > 1; for (const s of l) s.label = twice(s.name) && s.area ? `${s.name} (${s.area})` : s.name;
      for (const s of l) { // rain: a station can have a tipping bucket and a piezo sensor at the same time
        const p = this._config.rain === "piezo" ? "p" : this._config.rain === "gauge" ? "g" : s.e.gDay && !gone(this._state(s.e.gDay)) ? "g" : s.e.pDay ? "p" : "g";
        s.rain = Object.fromEntries(["Rate", "Day", "Hour", "Event", "Week", "Month", "Year", "24"].map((k) => [k, s.e[p + k]]));
      }
      this._stations = l; this._watch = l.flatMap((s) => s.ids);
      if (this._sel && !l.some((s) => s.id === this._sel)) this._sel = null;
    }
    return this._stations;
  }

  _live(st) {
    const v = {}, e = st.e, now = Date.now();
    for (const k of ["temp", "feels", "dew", "hum", "wind", "gust", "gustDay", "dir", "solar", "uv", "wbgt", "boltNum", "boltDist", "tin", "hin", "co2in", "co2"]) v[k] = this._value(e[k]);
    v.press = this._value(e.press) ?? this._value(e.pabs);
    v.rate = this._value(st.rain.Rate); v.rainDay = this._value(st.rain.Day); v.rainHour = this._value(st.rain.Hour);
    const fresh = st.ids.map((id) => this._state(id)).filter((s) => !gone(s)), stamp = (l) => high(l.map((s) => Date.parse(s?.last_updated)).filter(Number.isFinite));
    v.updated = stamp(fresh) ?? (stamp(st.ids.map((id) => this._state(id))) ?? now) - 11 * MIN; // all gone: the integration waited 11 minutes before it said so
    v.offline = !fresh.length || now - v.updated > STALE; v.age = Math.max(0, Math.floor((now - v.updated) / MIN));
    const bt = Date.parse(this._state(e.boltTime)?.state); v.boltAt = Number.isFinite(bt) ? bt : null;
    const p = this._past(st, 1);
    if (p) {
      const a = Math.max(p.start, new Date(now).setHours(0, 0, 0, 0)); v.lo = peak(p.temp, a, now, -1); v.hi = peak(p.temp, a, now); // since midnight
      const from = now - 3 * HOUR; if (v.press != null && p.press.length && p.press[0][0] <= from + 10 * MIN) { const x = at(p.press, Math.max(from, p.press[0][0])); if (x != null) v.trend = v.press - x; }
      const g = peak(p.gust, now - HOUR, now); v.gustHour = g; v.rainHour ??= fallen(p.rain, now - HOUR, now); v.rain24 = this._value(st.rain["24"]) ?? fallen(p.rain, p.start, now);
    }
    if (v.gust != null && !(v.gustHour?.v >= v.gust)) v.gustHour = { v: v.gust, t: now };
    v.wOut = water(v.temp, v.hum); v.wIn = water(v.tin, v.hin);
    const { latitude: lat, longitude: lon } = this._hass.config || {}, s = lat != null && lon != null ? sunHeight(now, lat, lon) : null, k = clearness(v.solar, s);
    v.night = s != null ? s < -0.015 : false;
    const c = v.offline ? ["cOff", "offline", "off"] : v.rate > 0 ? [v.rate >= 10 ? "cHeavy" : v.rate < 2.5 ? "cLight" : "cRain", v.temp != null && v.temp <= 0 ? "snow" : "drop", "rain"] : v.night ? ["cNight", "moon", "night"] : k == null ? ["cDry", "cloud", "cloud"] : k > 0.7 ? ["cSun", "sun", "sun"] : k > 0.4 ? ["cPart", "sun", "part"] : ["cCloud", "cloud", "cloud"];
    v.cond = { text: this.t[c[0]], icon: c[1], cls: c[2], guess: k != null && !(v.rate > 0) && !v.night && !v.offline };
    return v;
  }
  _trendText(d) { const t = this.t.trend; return t[d <= -3.6 ? 0 : d <= -1 ? 1 : d < 1 ? 2 : d < 3.6 ? 3 : 4]; }
  _uvText(u) { return this.t.uvs[u < 3 ? 0 : u < 6 ? 1 : u < 8 ? 2 : u < 11 ? 3 : 4]; }

  _batt(b) {
    const s = this._state(b.id), t = this.t; if (gone(s)) return { text: "–", low: false };
    if (b.id.startsWith("binary_sensor.")) return { text: s.state === "on" ? t.lowB : t.ok, low: s.state === "on" };
    const v = num(s.state), u = s.attributes.unit_of_measurement; if (v == null) return { text: "–", low: false };
    if (u === "%") return v > 100 ? { text: t.mains, low: false } : { text: this._pct(v), low: v <= 20 };
    const volt = u === "mV" ? v / 1000 : v; return { text: `${this._n(volt, 2)} V`, low: !NO_LIMIT.test(b.key) && volt <= (THREE_VOLT.test(b.key) ? 2.4 : 1.2) };
  }
  _chName(c) {
    const t = this.t; if (c.name) return c.name; if (c.area) return c.area;
    return `${{ air: t.channel, soil: t.soil, soilec: t.soil, probe: t.probe, leaf: t.leaf, pm: t.pm, leak: t.leak, depth: t.depth }[c.group]} ${c.no}`;
  }
  _channels(st) { return GROUPS.flatMap((g) => Object.values(st.channels[g] || {}).sort((a, b) => a.no - b.no)); }

  /* ---------- history ---------- */
  _past(st, range = this._range) {
    const p = this._slotsData.get(`${st.id}|${range}`)?.data || null; if (!p || p.raw || range === 365 || !p.rain.length) return p;
    const day = this._slotsData.get(`${st.id}|1`)?.data, last = p.rain.at(-1).end; if (!day || day.end <= last) return p; // statistics end with the last full hour, the single readings fill the rest
    return { ...p, rain: [...p.rain, { t: last, end: day.end, mean: null, min: null, max: null, change: fallen(day.rain, last, day.end) }] };
  }
  async _load() {
    if (!this._hass?.callWS || !this.isConnected) return;
    if (!this._list || this._listFor !== this._hass.entities) { // the list with the unique IDs is only read again when an entity changes
      if (this._asking || (this._listError && Date.now() - this._askedAt < MIN)) return;
      this._asking = true; this._askedAt = Date.now(); const mark = this._hass.entities;
      try { this._list = await this._hass.callWS({ type: "config/entity_registry/list" }); this._listFor = mark; this._listError = false; this._stations = null; }
      catch (error) { this._listError = true; console.warn(`${CARD_TYPE}: registry`, error); }
      this._asking = false; this._schedule(); if (!this._list) return;
    }
    for (const st of this._model() || []) { this._fetch(st, 1); if (this._view === "analysis") { if (this._range !== 1) this._fetch(st, this._range); if (st === this._current()) this._fetch(st, 365); } }
  }
  async _fetch(st, range) {
    const key = `${st.id}|${range}`; if (!this._slotsData.has(key)) this._slotsData.set(key, {});
    const slot = this._slotsData.get(key), age = Date.now() - (slot.loaded || 0);
    if (slot.busy || age < (slot.error ? MIN : range === 1 ? 5 * MIN : range === 365 ? 3 * HOUR : 30 * MIN)) return;
    slot.busy = true; const e = st.e, now = Date.now();
    const ids = { temp: e.temp, dew: e.dew, hum: e.hum, press: e.press || e.pabs, wind: e.wind, gust: e.gust, dir: e.dir, rain: st.rain.Day, solar: e.solar, ...(range === 1 ? { tin: e.tin } : {}) };
    for (const k of Object.keys(ids)) if (!ids[k]) delete ids[k];
    const unit = (k) => this._state(ids[k])?.attributes.unit_of_measurement;
    try {
      const list = Object.values(ids), data = { start: now - range * DAY, end: now, raw: range === 1 }, SERIES = ["temp", "dew", "hum", "press", "wind", "gust", "dir", "rain", "solar", "tin"]; for (const k of SERIES) data[k] = [];
      if (range === 365) { const d = new Date(now); d.setHours(0, 0, 0, 0); d.setDate(1); d.setMonth(d.getMonth() - 11); data.start = d.getTime(); }
      if (range === 30) { const d = new Date(now); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - 29); data.start = d.getTime(); }
      if (!list.length) { /* nothing to load */ }
      else if (range === 1) {
        const raw = await this._hass.callWS({ type: "history/history_during_period", start_time: new Date(data.start).toISOString(), end_time: new Date(now).toISOString(), entity_ids: list, minimal_response: true, no_attributes: true, significant_changes_only: false });
        for (const k of SERIES) { const u = unit(k); data[k] = (raw[ids[k]] || []).map((p) => [Math.max(data.start, (p.lu ?? p.lc) * 1000), toBase(num(p.s), u)]); }
      } else {
        const raw = await this._hass.callWS({ type: "recorder/statistics_during_period", start_time: new Date(data.start).toISOString(), end_time: new Date(now).toISOString(), statistic_ids: list, period: range === 365 ? "day" : "hour", types: ["mean", "min", "max", "change"] });
        const ms = (x) => (typeof x === "number" ? x : Date.parse(x));
        for (const k of SERIES) { const u = unit(k); data[k] = (raw[ids[k]] || []).map((r) => ({ t: ms(r.start), end: ms(r.end), mean: toBase(num(r.mean), u), min: toBase(num(r.min), u), max: toBase(num(r.max), u), change: r.change == null ? null : r.change * (UNIT[u]?.[0] ?? 1) })); }
      }
      slot.data = data; slot.error = false;
    } catch (error) { slot.error = true; console.warn(`${CARD_TYPE}: history`, error); }
    slot.busy = false; slot.loaded = Date.now(); this._schedule();
  }
  _current() { const l = this._stations || []; return l.find((s) => s.id === this._sel) || l[0]; }

  /* ---------- findings ---------- */
  _notes(st, v) {
    const n = this.t.n, out = [], add = (level, ico, key, ...a) => out.push({ level, icon: ico, title: n[key][0], text: n[key][1](...a), st }), now = Date.now(), f = (k, x) => this._f(st, k, x);
    for (const c of this._channels(st)) if (c.group === "leak" && this._state(c.r.on)?.state === "on") add("bad", "drop", "leak", this._chName(c));
    if (v.offline) { add("warn", "offline", "offline", this.t.ago(v.age)); return out; }
    if (v.boltAt && now - v.boltAt < 30 * MIN && now >= v.boltAt && (v.boltDist == null || v.boltDist <= 15)) add("bad", "bolt", "thunder", v.boltDist == null ? "" : f("dist", v.boltDist), this._time(v.boltAt));
    const g = v.gustHour, from = g && this._past(st, 1) ? at(this._past(st, 1).dir, g.t) : v.dir;
    if (g?.v >= 65) add(g.v >= 90 ? "bad" : "warn", "wind", "storm", f("speed", g.v), from == null ? "" : this._compass(from)); else if (g?.v >= 50) add("info", "wind", "windy", f("speed", g.v));
    if (v.rainHour >= 15) add(v.rainHour >= 25 ? "bad" : "warn", "drop", "downpour", f("rain", v.rainHour));
    if (v.temp != null) {
      if (v.temp <= 1 && v.rain24 >= 0.3) add("warn", "snow", "ice", f("temp", v.temp), f("rain", v.rain24));
      if (v.temp <= 0) add("info", "snow", "frost", f("temp", v.temp)); else if (v.temp <= 3 && v.dew != null && v.dew <= 0) add("info", "snow", "ground", f("temp", v.temp));
      const x = v.feels ?? v.temp; if (x >= 32) add(x >= 38 ? "bad" : "warn", "thermo", "hot", f("temp", x));
    }
    if (v.uv >= 6) add("warn", "sun", "uv", `${this._n(v.uv)} (${this._uvText(v.uv)})`);
    if (v.trend <= -3.6) add("warn", "gauge", "falling", this._diff(st, "press", v.trend));
    const co = high([v.co2in, v.co2]); if (co > 1000) add(co > 2000 ? "bad" : "warn", "home", "co2", `${this._n(co)} ppm`);
    const dust = [...this._channels(st).filter((c) => c.group === "pm").map((c) => [this._chName(c), this._raw(c.r.day)]), [this.t.airq, this._raw(st.e.coPmDay)]];
    for (const [name, x] of dust) if (x > 15) add(x > 35 ? "warn" : "info", "wind", "dust", name, `${this._n(x)} µg/m³`);
    if (v.hin >= 60 && v.tin >= 12 && v.wIn != null && v.wOut != null && v.wIn - v.wOut >= 1.5 && !(v.rate > 0)) add("info", "home", "airing", this._pct(v.hin), `${this._n(v.wIn - v.wOut, 1)} g/m³`);
    const min = num(this._config.soil_min) ?? 20;
    for (const c of this._channels(st)) if (c.group.startsWith("soil") && c.r.hum) { const x = this._raw(c.r.hum); if (x != null && x < min) add("info", "soil", "soil", this._chName(c), this._pct(x)); }
    for (const b of st.batteries) if (this._batt(b).low) add("warn", "battery", "battery", `${b.name}: ${this._batt(b).text}`);
    return out;
  }

  /* ---------- folding ---------- */
  /** Every browser remembers what was folded. A new "collapsed" list in the configuration starts over. */
  _readFolds() {
    this._foldBase = JSON.stringify([this._config.station || "", ...(this._config.collapsed || [])]); this._folds = {};
    try { const f = JSON.parse(localStorage.getItem(STORE))?.[this._foldBase]; if (f && typeof f === "object") this._folds = f; } catch { /* no storage, folding still works until the page is reloaded */ }
  }
  _folded(id) { return typeof this._folds[id] === "boolean" ? this._folds[id] : (this._config.collapsed || []).includes(id); }
  _fold(id) {
    this._folds = { ...this._folds, [id]: !this._folded(id) };
    try { const all = JSON.parse(localStorage.getItem(STORE)) || {}; all[this._foldBase] = this._folds; localStorage.setItem(STORE, JSON.stringify(all)); } catch { /* see above */ }
    this._draw();
  }
  /** body is a function, so folded sections cost no work. hint stays visible while the section is folded. */
  _section(id, body, hint = "") {
    const shut = this._folded(id);
    return `<section class="${shut ? "shut" : ""}"><h3><button class="fold" data-fold="${id}" data-key="f-${id}" aria-expanded="${!shut}"><span>${this.t[id]}</span>${shut ? hint : ""}${icon("chevron")}</button></h3>${shut ? "" : `<div class="body">${body()}</div>`}</section>`;
  }
  _count(n, level, ico) { return n ? `<span class="count">${icon(ico, `s-${level}`)}${n}</span>` : ""; }

  /* ---------- drawing ---------- */
  _draw() {
    if (!this._hass) return;
    const t = this.t, l = this._model(), msg = (a, b = "") => this._patch([["msg", `<div class="msg"><b>${a}</b><p>${b}</p></div>`]]);
    if (!l) return msg(this._listError ? t.failed : t.loading);
    if (!l.length) return msg(t.none, t.noneText);
    const many = l.length > 1, cur = this._current(), detail = !many || l.some((s) => s.id === this._sel), one = many ? null : this._live(cur);
    const head = `<div class="head"><div><h2>${esc(this._config.title || t.title)}</h2>${one ? `<p class="sub">${cur.label === (this._config.title || t.title) ? "" : `${esc(cur.label)} · `}${t.ago(one.age)}</p>` : ""}</div><div class="seg" role="group" aria-label="${t.view}">${["overview", "analysis"].map((k) => `<button data-view="${k}" data-key="v-${k}" aria-pressed="${this._view === k}">${t[k]}</button>`).join("")}</div></div>`;
    this._patch([["head", head], ...(this._view === "analysis" ? this._drawAnalysis(cur, l) : detail ? this._drawStation(cur, many) : this._drawHome(l))]);
  }
  /** Replaces only the parts whose markup changed, so focus and scrolling survive live updates. */
  _patch(parts) {
    const keys = parts.map((p) => p[0]).join("|");
    if (keys !== this._keys) { this._wrap.textContent = ""; this._slots.clear(); this._keys = keys; }
    for (const [key, html] of parts) {
      let slot = this._slots.get(key);
      if (!slot) { slot = { el: document.createElement("div") }; this._slots.set(key, slot); this._wrap.append(slot.el); }
      if (slot.html === html) continue;
      const focus = this.shadowRoot.activeElement, name = focus && slot.el.contains(focus) ? focus.dataset.key : null, left = slot.el.querySelector(".scroll")?.scrollLeft;
      slot.el.innerHTML = html; slot.html = html;
      if (name) slot.el.querySelector(`[data-key="${CSS.escape(name)}"]`)?.focus({ preventScroll: true });
      if (left) slot.el.querySelector(".scroll").scrollLeft = left;
    }
  }

  _notesHtml(list, many) {
    const t = this.t, order = { bad: 0, warn: 1, info: 2 }, notes = list.sort((a, b) => order[a.level] - order[b.level]), shown = this._allNotes ? notes : notes.slice(0, 3), rest = notes.length - 3;
    return this._section("notes", () => `${notes.length ? `<ul class="notes">${shown.map((n) => { const tag = many ? "button" : "div"; return `<li><${tag} class="note" ${many ? `data-station="${esc(n.st.id)}"` : ""}>${icon(n.icon, `s-${n.level}`)}<div><b>${many ? `${esc(n.st.label)}: ` : ""}${esc(n.title)}</b><span>${esc(n.text)}</span></div></${tag}></li>`; }).join("")}</ul>${rest > 0 ? `<button class="link" data-act="notes" data-key="notes">${this._allNotes ? t.fewer : t.moreNotes(rest)}</button>` : ""}` : `<div class="notes"><div class="note">${icon("check", "s-ok")}<div>${t.allFine}</div></div></div>`}`, notes.length ? this._count(notes.length, notes[0].level, notes[0].icon) : icon("check", "s-ok"));
  }

  _drawHome(l) {
    const t = this.t, live = l.map((s) => [s, this._live(s)]);
    return [["notes", this._notesHtml(live.flatMap(([s, v]) => this._notes(s, v)), true)], ["grid", this._section("stations", () => `<div class="grid">${live.map(([s, v]) => this._tile(s, v)).join("")}</div>`)]];
  }
  _tile(st, v) {
    const p = this._past(st, 1), vals = [];
    if (v.wind != null) vals.push(["wind", `${this._f(st, "speed", v.wind)}${v.dir == null ? "" : ` ${this._compass(v.dir)}`}`]);
    if (v.rainDay != null) vals.push(["rain", `${this._f(st, "rain", v.rainDay)} ${this.t.strikes}`]);
    if (v.hum != null) vals.push(["drop", `${this.t.humidity} ${this._pct(v.hum)}`]);
    if (v.press != null) vals.push(["gauge", this._f(st, "press", v.press)]);
    return `<article class="station sky-${v.cond.cls}"><button class="open" data-station="${esc(st.id)}" data-key="s-${esc(st.id)}"><span class="rname">${esc(st.label)}</span><span class="rstate">${esc(v.cond.text)} · ${this.t.ago(v.age)}</span></button>
      <div class="now"><div class="big">${this._bare(st, "temp", v.temp)}<small> ${this._unit(st, "temp")}</small></div>${icon(v.cond.icon, "sky")}</div>
      <div class="vals">${vals.map(([i, x]) => `<span>${icon(i)}${esc(x)}</span>`).join("")}</div><div class="spark">${p ? this._spark(p.temp, p, "l-temp", 0.3, 4) : ""}</div></article>`;
  }

  _drawStation(st, many) {
    const t = this.t, v = this._live(st), p = this._past(st, 1), parts = [];
    if (many) parts.push(["crumb", `<button class="crumb" data-act="back" data-key="back">${icon("back")}${t.allStations}</button><h3 class="name">${esc(st.label)}</h3><p class="sub">${t.ago(v.age)}</p>`]);
    const stat = (l, x) => `<div><dt>${l}</dt><dd>${x}</dd></div>`;
    const weather = v.temp == null && !st.e.temp ? "" : `<div class="wx"><p class="cond" ${v.cond.guess ? `title="${t.estimated}"` : ""}>${icon(v.cond.icon, "sky")}${esc(v.cond.text)}</p><button class="huge" data-info="${esc(st.e.temp)}" data-key="i-temp" aria-label="${t.outside}: ${this._f(st, "temp", v.temp)}">${this._bare(st, "temp", v.temp)}<small> ${this._unit(st, "temp")}</small></button>
      <dl class="mini">${v.feels != null ? stat(t.feels, this._f(st, "temp", v.feels)) : ""}${v.hi && !v.offline ? stat(t.high, this._f(st, "temp", v.hi.v)) + stat(t.low, this._f(st, "temp", v.lo.v)) : ""}</dl></div>`;
    parts.push(["hero", `<div class="hero sky-${v.cond.cls}">${weather}${st.e.wind ? this._dial(st, v) : ""}${p && st.e.temp ? `<div class="spark">${this._spark(p.temp, p, "l-temp", 0.4, 4)}</div>` : ""}</div>`]);
    parts.push(["notes", this._notesHtml(this._notes(st, v), false)]);
    const tiles = [], tile = (id, ico, name, big, unit, lines, spark = "", cls = "") => tiles.push(`<button class="tile ${cls}" data-info="${esc(id)}" data-key="i-${esc(id)}"><span class="tname">${icon(ico)}${name}</span><span class="mid">${big}<small> ${unit}</small></span>${lines.filter(Boolean).map((x) => `<span class="line">${x}</span>`).join("")}<span class="spark">${spark}</span></button>`);
    const r = st.rain;
    if (r.Day) {
      const sums = [["weekR", r.Week], ["monthR", r.Month], ["yearR", r.Year]].filter(([, id]) => this._value(id) != null).map(([k, id]) => `<i>${t[k]} <b>${this._f(st, "rain", this._value(id))}</b></i>`);
      tile(r.Day, "rain", `${t.rain}, ${t.strikes}`, this._bare(st, "rain", v.rainDay), this._unit(st, "rain"), [v.rate == null ? "" : v.rate > 0 ? `${t.rainNow} ${this._f(st, "rate", v.rate)}` : t.dry, sums.length ? `<span class="sums">${sums.join("")}</span>` : ""], p ? this._rainSpark(p) : "", "inset");
    }
    if (st.e.press || st.e.pabs) tile(st.e.press || st.e.pabs, "gauge", t.pressure, this._bare(st, "press", v.press), this._unit(st, "press"), [v.trend == null ? "" : this._trendText(v.trend), v.trend == null ? "" : `${this._diff(st, "press", v.trend)} ${t.in3h}`], p ? this._spark(p.press, p, "l-press", 0.5, 8) : "");
    if (st.e.hum) tile(st.e.hum, "drop", t.humidity, v.hum == null ? "–" : this._n(v.hum), "%", [v.dew == null ? "" : `${t.dew} ${this._f(st, "temp", v.dew)}`], p ? this._spark(p.hum, p, "l-hum", 2, 30) : "");
    if (st.e.solar || st.e.uv) tile(st.e.solar || st.e.uv, "sun", t.sun, st.e.solar ? (v.solar == null ? "–" : this._n(v.solar)) : v.uv == null ? "–" : this._n(v.uv), st.e.solar ? "W/m²" : "UV", [v.uv == null ? "" : `${t.uv} ${this._n(v.uv)}, ${this._uvText(v.uv)}`, v.wbgt == null ? "" : `${t.globe} ${this._f(st, "temp", v.wbgt)}`], p ? this._spark(p.solar, p, "l-sun", 0, 100, true) : "");
    if (st.e.tin || st.e.hin) { const d = v.tin >= 12 && v.wIn != null && v.wOut != null ? v.wOut - v.wIn : null;
      tile(st.e.tin || st.e.hin, "base", esc(st.names.tin || t.inside), this._bare(st, "temp", v.tin), this._unit(st, "temp"), [[v.hin == null ? "" : `${t.humidity} ${this._pct(v.hin)}`, v.co2in == null ? "" : `CO₂ ${this._n(v.co2in)} ppm`].filter(Boolean).join(" · "), d == null ? "" : Math.abs(d) < 0.5 ? t.airSame : `${d < 0 ? t.airDry : t.airWet}: ${d < 0 ? "−" : "+"}${this._n(Math.abs(d), 1)} g/m³`], p ? this._spark(p.tin, p, "l-temp", 0.3, 3) : ""); }
    if (st.e.boltNum || st.e.boltTime) tile(st.e.boltNum || st.e.boltTime, "bolt", t.light, v.boltNum == null ? "–" : this._n(v.boltNum), t.strikes, [v.boltAt == null ? "" : `${t.lastStrike}: ${this._key(v.boltAt) === this._key(Date.now()) ? this._time(v.boltAt) : this._day(v.boltAt)}${v.boltDist == null ? "" : `, ${this._f(st, "dist", v.boltDist)}`}`]);
    if (tiles.length) parts.push(["tiles", this._section("last24", () => `<div class="tiles">${tiles.join("")}</div>`)]);
    parts.push(["more", this._more(st)]);
    return parts;
  }

  _dial(st, v) {
    const t = this.t, [n, e, s, w] = t.dirs, ticks = Array.from({ length: 48 }, (_, i) => `<path class="${i % 12 ? (i % 6 ? "tk" : "tk mid") : "tk main"}" d="M80 9V${i % 12 ? (i % 6 ? 13 : 16) : 0}" transform="rotate(${i * 7.5} 80 80)"/>`).filter((_, i) => i % 12).join(""), b = v.wind == null ? null : beaufort(v.wind);
    const letters = [[n, 80, 17], [e, 146, 85], [s, 80, 153], [w, 14, 85]].map(([c, x, y]) => `<text class="lt" x="${x}" y="${y}">${c}</text>`).join(""), still = v.wind != null && v.wind < 1, say = [v.wind == null ? "" : still ? t.calm : `${this._f(st, "speed", v.wind)}${v.dir == null ? "" : ` ${this._compass(v.dir)}`}`].join("");
    return `<div class="wind"><button class="dial" data-info="${esc(st.e.wind)}" data-key="i-wind" aria-label="${t.wind}: ${esc(say)}"><svg viewBox="0 0 160 160" aria-hidden="true"><circle class="ring" cx="80" cy="80" r="52"/>${ticks}${letters}${v.dir == null || v.wind == null ? "" : `<g transform="rotate(${v.dir.toFixed(0)} 80 80)" class="needle ${still ? "still" : ""}"><path d="M80 48L68 21L80 27L92 21Z"/></g>`}</svg><span class="mph"><b>${this._bare(st, "speed", v.wind)}</b><small>${this._unit(st, "speed") === "Beaufort" ? "Bft" : this._unit(st, "speed")}</small>${v.dir == null || still ? "" : `<em>${this._compass(v.dir)}</em>`}</span></button>
      <div class="wtext"><b>${b == null ? "–" : t.bft[b]}</b>${v.gust == null ? "" : `<span>${t.gust} ${this._f(st, "speed", v.gust)}</span>`}${v.gustDay == null ? "" : `<span>${t.today}: ${this._f(st, "speed", v.gustDay)}</span>`}</div></div>`;
  }

  _more(st) {
    const t = this.t, rows = [], row = (ico, id, name, sub, val, level = null, cls = "") => rows.push(`<li><button class="row" data-info="${esc(id)}" data-key="i-${esc(id)}">${icon(ico, cls)}<span><b>${esc(name)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}${level == null ? "" : `<i class="meter"><i style="width:${clamp(level, 0, 100)}%"></i></i>`}</span><em>${esc(val)}</em>${icon("chevron")}</button></li>`);
    const T = (id) => (this._value(id) == null ? "" : this._f(st, "temp", this._value(id))), P = (id) => (this._raw(id) == null ? "" : this._pct(this._raw(id))), D = (id) => (this._raw(id) == null ? "" : `${this._n(this._raw(id), 1)} µg/m³`);
    for (const c of this._channels(st)) {
      const r = c.r, name = this._chName(c), first = Object.values(r)[0], sub = (l) => (c.name || c.area ? `${l} ${c.no}` : "");
      if (c.group === "air") row("thermo", r.temp || first, name, [r.hum && P(r.hum) && `${t.humidity} ${P(r.hum)}`, r.dew && T(r.dew) && `${t.dew} ${T(r.dew)}`].filter(Boolean).join(" · "), T(r.temp) || P(r.hum) || "–");
      else if (c.group.startsWith("soil")) row("soil", r.hum || first, name, [sub(t.soil), r.temp && T(r.temp), r.ec && this._text(r.ec)].filter(Boolean).join(" · "), P(r.hum) || "–", this._raw(r.hum));
      else if (c.group === "probe") row("thermo", first, name, sub(t.probe), T(r.temp) || "–");
      else if (c.group === "leaf") row("leaf", first, name, sub(t.leaf), P(r.hum) || "–", this._raw(r.hum));
      else if (c.group === "pm") row("wind", r.now || first, name, [sub(t.pm), r.day && `${t.avg24} ${D(r.day) || "–"}`].filter(Boolean).join(" · "), D(r.now) || "–");
      else if (c.group === "leak") { const on = this._state(r.on); row("drop", first, name, sub(t.leak), gone(on) ? "–" : on.state === "on" ? t.leakOn : t.leakOff, null, on?.state === "on" ? "s-bad" : ""); }
      else row("depth", r.depth || first, name, sub(t.depth), this._text(r.depth || r.gap));
    }
    const e = st.e, main = e.co2 || e.coPm;
    if (main) row("wind", main, t.airq, [e.coPm && `PM2,5 ${D(e.coPm) || "–"}`.replace("2,5", this._n(2.5, 1)), e.coPm10 && `PM10 ${D(e.coPm10) || "–"}`, e.coTemp && T(e.coTemp), e.coHum && P(e.coHum)].filter(Boolean).join(" · "), e.co2 ? `CO₂ ${this._raw(e.co2) == null ? "–" : `${this._n(this._raw(e.co2))} ppm`}` : D(e.coPm) || "–");
    const bats = [...st.batteries].map((b) => [b, this._batt(b)]).sort((a, b) => b[1].low - a[1].low || a[0].name.localeCompare(b[0].name, undefined, { numeric: true }));
    return `<div class="cols">${rows.length ? this._section("more", () => `<ul class="list">${rows.join("")}</ul>`) : ""}${bats.length ? this._section("batteries", () => `<ul class="list">${bats.map(([b, x]) => `<li><button class="row" data-info="${esc(b.id)}" data-key="i-${esc(b.id)}">${icon(x.low ? "battery" : "full", x.low ? "s-warn" : "")}<span><b>${esc(b.name)}</b></span><em>${x.low && !/^\D+$/.test(x.text) ? `${t.lowB} · ` : ""}${x.text}</em>${icon("chevron")}</button></li>`).join("")}</ul>`, this._count(bats.filter(([, x]) => x.low).length, "warn", "battery")) : ""}</div>`;
  }

  /* ---------- lines and bars ---------- */
  _path(s, a, b, lo, hi, joined = false) {
    let d = "", pen = false, last = null; const hold = joined ? Infinity : (b - a) / 140, X = (x) => (((x - a) / (b - a)) * 1000).toFixed(1), Y = (y) => (100 - ((y - lo) / (hi - lo)) * 100).toFixed(1);
    for (const [x, y] of s) { if (pen && y != null && x - last[0] > hold) d += `L${X(x - hold)} ${Y(last[1])}`; /* values are recorded on change only, so keep the old one until then */ if (y == null) { pen = false; continue; } last = [x, y]; d += `${pen ? "L" : "M"}${X(x)} ${Y(y)}`; pen = true; }
    return pen && !joined ? `${d}H${X(b)}` : d;
  }
  _scale(series, pad, least) { const v = series.flatMap((s) => s.map((p) => p[1])).filter((x) => x != null); if (!v.length) return null; let lo = low(v) - pad, hi = high(v) + pad; if (hi - lo < least) { const c = (hi + lo) / 2; lo = c - least / 2; hi = c + least / 2; } return [lo, hi]; }
  _svg(inner) { return `<svg class="p" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">${inner}</svg>`; }
  _spark(s, p, cls, pad, least, zero = false) {
    const l = thin(s, p.start, p.end, 120), r = this._scale([l], pad, least); if (!r) return ""; if (zero) r[0] = 0;
    const d = this._path(l, p.start, p.end, ...r), start = d.match(/^M([\d.-]+)/)?.[1], solid = !l.some((x) => x[1] == null);
    return this._svg(`${solid && start != null ? `<path class="fill ${cls}" d="${d}V100H${start}Z"/>` : ""}<path class="${cls}" d="${d}"/>`);
  }
  _hours(p) { const step = (p.end - p.start) / 24; return Array.from({ length: 24 }, (_, i) => ({ t: p.start + i * step, end: p.start + (i + 1) * step, change: fallen(p.rain, p.start + i * step, p.start + (i + 1) * step) })); }
  _bars(rows, a, b, top) { return rows.map((r) => { if (!(r.change > 0)) return ""; const x = ((r.t - a) / (b - a)) * 1000, w = ((r.end - r.t) / (b - a)) * 1000, h = Math.max(1.5, (r.change / top) * 100); return `<rect class="b-rain" x="${(x + w * 0.12).toFixed(1)}" y="${(100 - h).toFixed(1)}" width="${(w * 0.76).toFixed(1)}" height="${h.toFixed(1)}"/>`; }).join(""); }
  _rainSpark(p) { const rows = this._hours(p), top = Math.max(1, high(rows.map((r) => r.change)) || 0); return this._svg(`<path class="gridl" d="M0 99.5H1000"/>${this._bars(rows, p.start, p.end, top)}`); }

  /* ---------- analysis ---------- */
  _rangeSeg() { const t = this.t; return `<div class="seg" role="group" aria-label="${t.range}">${[[1, t.d1], [7, t.d7], [30, t.d30]].map(([k, l]) => `<button data-range="${k}" data-key="g-${k}" aria-pressed="${this._range === k}">${l}</button>`).join("")}</div>`; }
  /** The same key figures for every period, whether they come from single readings or from statistics. */
  _figures(p) {
    const { start: a, end: b } = p;
    if (p.raw) return { lo: peak(p.temp, a, b, -1), hi: peak(p.temp, a, b), avg: average(p.temp, a, b), hum: average(p.hum, a, b), gust: peak(p.gust, a, b), wind: average(p.wind, a, b), rain: fallen(p.rain, a, b), solar: p.solar.length ? (average(p.solar, a, b) * (b - a)) / HOUR / 1000 : null };
    return { lo: extreme(p.temp, "min", -1), hi: extreme(p.temp, "max"), avg: mean(p.temp.map((r) => r.mean)), hum: mean(p.hum.map((r) => r.mean)), gust: extreme(p.gust, "max"), wind: mean(p.wind.map((r) => r.mean)), rain: p.rain.some((r) => r.change != null) ? p.rain.reduce((s, r) => s + (r.change || 0), 0) : null, solar: p.solar.length ? p.solar.reduce((s, r) => s + (r.mean || 0), 0) / 1000 : null };
  }
  _hasData(p) { return p && ["temp", "hum", "press", "wind", "gust", "rain", "solar"].some((k) => p[k]?.length); }

  _drawAnalysis(st, l) {
    const t = this.t, parts = [], p = this._past(st), slot = this._slotsData.get(`${st.id}|${this._range}`);
    parts.push(["pick", `<div class="tools">${l.length < 2 ? "" : `<div class="pick seg" role="group" aria-label="${t.station}">${l.map((s) => `<button data-pick="${esc(s.id)}" data-key="p-${esc(s.id)}" aria-pressed="${s === st}">${esc(s.label)}</button>`).join("")}</div>`}${this._rangeSeg()}</div>`]);
    if (!this._hasData(p)) parts.push(["key", this._section("key", () => `<p class="sub">${slot?.error ? t.histErr : slot?.loaded ? t.histNone : t.histLoad}</p>`)]);
    else {
      const f = this._figures(p), facts = [], fact = (l1, x, l2 = "") => facts.push(`<div class="fact"><span>${l1}</span><b>${x}</b><small>${l2}</small></div>`);
      if (f.hi) fact(t.high, this._f(st, "temp", f.hi.v), this._when(f.hi.t)); if (f.lo) fact(t.low, this._f(st, "temp", f.lo.v), this._when(f.lo.t)); if (f.avg != null) fact(`${t.temperature}, ${t.mean}`, this._f(st, "temp", f.avg));
      if (f.rain != null) fact(t.rain, this._f(st, "rain", f.rain)); if (f.gust) fact(t.gustMax, this._f(st, "speed", f.gust.v), this._when(f.gust.t)); if (f.solar != null) fact(t.energy, `${this._n(f.solar, 1)} kWh/m²`);
      const first = low(["temp", "press", "wind"].map((k) => p[k]?.[0]?.t).filter((x) => x != null));
      parts.push(["key", this._section("key", () => `<div class="facts">${facts.join("")}</div>${this._range > 1 && first - p.start > 2 * DAY ? `<p class="hint">${t.since(this._day(first, true))}</p>` : ""}`)], ["charts", this._section("history", () => this._charts(st, p))]);
      if (st.e.dir && st.e.wind) parts.push(["rose", this._rose(st, p)]);
    }
    if (l.length > 1) parts.push(["compare", this._compare(l)]);
    parts.push(["year", this._year(st)]);
    return parts;
  }

  _charts(st, p) {
    const t = this.t, { start: a, end: b } = p, raw = this._range === 1, plots = [], daily = (rows) => (this._range === 30 ? group(rows, (x) => this._key(x)) : rows), U = (k, v) => fromBase(v, this._unit(st, k));
    this._readers = [];
    const nice = (lo, hi, want) => { const w = (hi - lo) / want, m = 10 ** Math.floor(Math.log10(w)), s = [1, 2, 5, 10].find((x) => x * m >= w) * m, out = []; for (let y = Math.ceil(lo / s) * s; y <= hi + s * 1e-6; y += s) out.push(Number(y.toFixed(6))); return out.length < 2 && want < 20 ? nice(lo, hi, want * 2) : [out, s < 1 ? (s < 0.1 ? 2 : 1) : 0]; };
    const plot = (title, unit, height, r, inner, want = 4) => { const [ticks, dg] = nice(r[0], r[1], want), q = (y) => 100 - ((y - r[0]) / (r[1] - r[0])) * 100; plots.push(`<div class="plot"><h4>${title} <span>${unit}</span></h4><div class="area" style="height:${height}px">${this._svg(`${ticks.map((y) => `<path class="gridl" d="M0 ${q(y).toFixed(2)}H1000"/>`).join("")}${inner}`)}${ticks.map((y) => `<span class="y" style="top:${q(y).toFixed(2)}%">${this._n(y, dg)}</span>`).join("")}<div class="cross" hidden></div></div></div>`); };
    const conv = (s, k) => (k ? s.map(([x, y]) => [x, U(k, y)]) : s), midway = (r) => Math.min(b, (r.t + r.end) / 2);
    const line = (rows, field, k) => conv(raw ? thin(rows, a, b, 360) : rows.map((r) => [midway(r), r[field]]), k);
    const area = (rows, k, r) => { const X = (x) => (((x - a) / (b - a)) * 1000).toFixed(1), Y = (y) => (100 - ((y - r[0]) / (r[1] - r[0])) * 100).toFixed(1), runs = []; let last = null; for (const x of rows) { if (x.min == null) continue; if (!last || x.t - last.end > (x.end - x.t) * 1.5) runs.push([]); runs.at(-1).push(x); last = x; } return runs.map((l) => `<path class="b-band ${k === "temp" ? "warm" : ""}" d="M${l.map((x) => `${X(midway(x))} ${Y(U(k, x.max))}`).join("L")}L${[...l].reverse().map((x) => `${X(midway(x))} ${Y(U(k, x.min))}`).join("L")}Z"/>`).join(""); };
    const read = (label, rows, fmt) => this._readers.push((when) => { if (raw) { const x = at(rows, when); return x == null ? "" : `${label} <b>${fmt({ mean: x })}</b>`; } const r = rows.find((x) => x.t <= when && x.end > when); return r ? `${label} <b>${fmt(r)}</b>` : ""; });

    const temp = daily(p.temp), F = (k, v) => this._f(st, k, v), legend = [];
    if (temp.length) {
      const s = line(temp, "mean", "temp"), dew = line(daily(p.dew), "mean", "temp"), edge = raw ? [] : temp.flatMap((r) => [[r.t, U("temp", r.min)], [r.t, U("temp", r.max)]]), r = this._scale([s, dew, edge], 0.5, 4);
      if (r) { plot(t.temperature, this._unit(st, "temp"), 180, r, `${raw ? "" : area(temp, "temp", r)}${r[0] < U("temp", 0) && r[1] > U("temp", 0) ? `<path class="zero" d="M0 ${(100 - ((U("temp", 0) - r[0]) / (r[1] - r[0])) * 100).toFixed(2)}H1000"/>` : ""}<path class="l-dew" d="${this._path(dew, a, b, ...r, !raw)}"/><path class="l-temp" d="${this._path(s, a, b, ...r, !raw)}"/>`);
        legend.push(`<span><i class="k"></i>${raw ? t.temperature : t.mean}</span>`); if (!raw) legend.push(`<span><i class="k band"></i>${t.band}</span>`); if (dew.length) legend.push(`<span><i class="k dash"></i>${t.dew}</span>`);
        read(t.temperature, temp, (x) => (x.min == null ? F("temp", x.mean) : `${this._bare(st, "temp", x.min)} – ${F("temp", x.max)}`)); read(t.dew, daily(p.dew), (x) => F("temp", x.mean)); }
    }
    const rain = !p.rain.length ? [] : raw ? this._hours(p) : group(p.rain, (x) => this._key(x)).map((r, i) => ({ ...r, end: Math.min(b, i ? Math.max(r.end, r.t + DAY) : r.end) }));
    if (rain.length) { const bars = rain.map((r) => ({ ...r, change: U("rain", r.change) })), least = U("rain", 2), top = Math.max(least, (high(bars.map((r) => r.change)) || 0) * 1.08); plot(t.rain, `${this._unit(st, "rain")} · ${raw ? "1 h" : t.nDays(1)}`, 100, [0, top], this._bars(bars, a, b, top), 3);
      this._readers.push((when) => { const r = rain.find((x) => x.t <= when && x.end > when); return r?.change == null ? "" : `${t.rain} <b>${F("rain", r.change)}</b>`; }); }
    const wind = daily(p.wind), gust = daily(p.gust);
    if (wind.length || gust.length) { const w = line(wind, "mean", "speed"), g = line(gust, "max", "speed"), r = this._scale([w, g], 0, U("speed", 10)); if (r) { r[0] = 0; r[1] *= 1.05; plot(t.wind, this._unit(st, "speed") === "Beaufort" ? "Bft" : this._unit(st, "speed"), 110, r, `<path class="l-gust" d="${this._path(g, a, b, ...r, !raw)}"/><path class="l-wind" d="${this._path(w, a, b, ...r, !raw)}"/>`, 3); legend.push(`<span><i class="k k-wind"></i>${t.wind}</span><span><i class="k k-gust"></i>${t.gust}</span>`);
      read(t.wind, wind, (x) => F("speed", x.mean)); read(t.gust, gust, (x) => F("speed", raw ? x.mean : x.max)); if (raw) read("", p.dir, (x) => this._compass(x.mean)); } }
    for (const [k, name, unit, kind, cls, pad, least, h, fmt] of [["press", t.pressure, this._unit(st, "press"), "press", "l-press", U("press", 1), U("press", 12), 100, (x) => F("press", x.mean)], ["hum", t.humidity, "%", null, "l-hum", 3, 40, 100, (x) => this._pct(x.mean)], ["solar", t.solar, "W/m²", null, "l-sun", 0, 100, 90, (x) => `${this._n(x.mean)} W/m²`]]) {
      const rows = daily(p[k]); if (!rows.length) continue; const s = line(rows, "mean", kind), r = this._scale([s], pad, least); if (!r) continue; if (k === "solar") { r[0] = 0; r[1] *= 1.05; } if (k === "hum") r[1] = Math.min(101, r[1]);
      plot(name, unit, h, r, `<path class="${cls}" d="${this._path(s, a, b, ...r, !raw)}"/>`, 3); read(name, rows, fmt);
    }
    const xs = [], d = new Date(a); d.setMinutes(0, 0, 0); d.setHours(0); const step = raw ? 6 : 24, skip = this._range === 30 ? 5 : 1; let i = 0;
    for (; d < b; d.setHours(d.getHours() + step)) { const q = (d - a) / (b - a); if (q > 0.03 && q < 0.96 && i++ % skip === 0) xs.push(`<span style="left:${(q * 100).toFixed(2)}%">${raw ? this._time(d) : this._range === 7 ? this._date(d, { weekday: "short" }) : this._day(d)}</span>`); }
    return `<div class="legend">${legend.join("")}</div><div class="charts"><p class="read">&nbsp;</p>${plots.join("")}<div class="xs">${xs.join("")}</div></div>`;
  }
  _hover(e) {
    const box = e?.composedPath().find((x) => x.classList?.contains("charts")), plot = box?.querySelector(".area");
    if (!plot) { if (this._lit) { this._lit = false; this._wrap.querySelectorAll(".cross").forEach((x) => { x.hidden = true; }); const r = this._wrap.querySelector(".read"); if (r) r.innerHTML = "&nbsp;"; } return; }
    const p = this._past(this._current()); if (!p) return;
    const rect = plot.getBoundingClientRect(), q = clamp((e.clientX - rect.left) / rect.width, 0, 0.9999), when = p.start + q * (p.end - p.start);
    this._lit = true; box.querySelectorAll(".cross").forEach((x) => { x.hidden = false; x.style.left = `${q * 100}%`; });
    box.querySelector(".read").innerHTML = [`<b>${this._range === 30 ? this._day(when) : this._time(when, true)}</b>`, ...this._readers.map((f) => f(when))].filter(Boolean).join(" · ");
  }

  _rose(st, p) {
    const t = this.t, angle = this._state(st.e.dir)?.attributes.state_class === "measurement_angle", day = this._past(st, 1), single = this._range === 1 || !angle; let pairs = [];
    if (single) { if (day) for (let x = day.start; x < day.end; x += 5 * MIN) pairs.push([at(day.dir, x), at(day.wind, x)]); }
    else { const speed = new Map(p.wind.map((r) => [r.t, r.mean])); pairs = p.dir.map((r) => [r.mean, speed.get(r.t)]); }
    const windy = pairs.filter(([d, v]) => d != null && v >= 12).length, bins = windy < pairs.length * 0.05 ? CALM_BINS : BINS, { dirs, calm, all } = windRose(pairs, bins); // finer steps for sheltered places
    if (!all) return "";
    const sums = dirs.map((d) => d.reduce((x, y) => x + y, 0)), top = Math.max(...sums) / all, ring = [0.05, 0.1, 0.2, 0.25, 0.5].find((x) => top / x <= 3) || 0.5, max = Math.max(ring, Math.ceil(top / ring - 1e-9) * ring), R = (x) => 14 + (x / max) * 112, pt = (deg, r) => { const a = ((deg - 90) * Math.PI) / 180; return `${(150 + Math.cos(a) * r).toFixed(1)} ${(150 + Math.sin(a) * r).toFixed(1)}`; };
    const rings = []; for (let x = ring; x <= max + 1e-9; x += ring) rings.push(x);
    const wedge = dirs.map((d, i) => { let from = 0; return d.map((c, k) => { if (!c) return ""; const r0 = R(from / all), r1 = R((from += c) / all), a = i * 22.5 - 8.5, z = i * 22.5 + 8.5; return `<path class="w${k}" d="M${pt(a, r0)}L${pt(a, r1)}A${r1.toFixed(1)} ${r1.toFixed(1)} 0 0 1 ${pt(z, r1)}L${pt(z, r0)}A${r0.toFixed(1)} ${r0.toFixed(1)} 0 0 0 ${pt(a, r0)}Z"/>`; }).join(""); }).join("");
    const [n, e, s, w] = t.dirs, best = sums.map((x, i) => [x, i]).filter(([x]) => x).sort((a, b) => b[0] - a[0]).slice(0, 4), u = this._unit(st, "speed"), lim = bins.slice(0, 3).map((x) => this._bare(st, "speed", x)), un = u === "Beaufort" ? "Bft" : u, keys = [`< ${lim[0]}`, `${lim[0]}–${lim[1]}`, `${lim[1]}–${lim[2]}`, `> ${lim[2]}`];
    return this._section("rose", () => `<p class="sub">${t.roseSub}</p>${!angle && this._range > 1 ? `<p class="hint">${t.rose24}</p>` : ""}<div class="roseBox"><svg class="rose" viewBox="0 0 300 300" role="img" aria-label="${t.rose}">${rings.map((x) => `<circle class="ringl" cx="150" cy="150" r="${R(x).toFixed(1)}"/>`).join("")}${wedge}${rings.map((x) => `<text class="rt" x="${pt(33.75, R(x)).split(" ")[0]}" y="${pt(33.75, R(x)).split(" ")[1]}">${this._pct(x * 100)}</text>`).join("")}${[[n, 150, 14], [e, 288, 155], [s, 150, 296], [w, 12, 155]].map(([c, x, y]) => `<text class="lt" x="${x}" y="${y}">${c}</text>`).join("")}</svg>
      <div><dl>${best.map(([x, i]) => `<div><dt>${this._compass(i * 22.5)}</dt><dd>${this._pct((x / all) * 100)}</dd></div>`).join("")}<div><dt>${t.calm}</dt><dd>${this._pct((calm / all) * 100)}</dd></div></dl><div class="legend">${keys.map((k, i) => `<span><i class="k w w${i}"></i>${k} ${un}</span>`).join("")}</div></div></div>`);
  }

  _table(heads, rows) { return `<div class="scroll"><table><thead><tr>${heads.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`; }
  _heads(st) { const t = this.t, u = this._unit(st, "temp"), s = this._unit(st, "speed"); return [`${t.mean}<br>${u}`, `${t.low}<br>${u}`, `${t.high}<br>${u}`, `${t.rain}<br>${this._unit(st, "rain")}`, `${t.gust}<br>${s === "Beaufort" ? "Bft" : s}`]; }
  _compare(l) {
    const t = this.t, st = l[0], rows = l.map((s) => { const p = this._past(s); if (!this._hasData(p)) return [esc(s.label), "–", "–", "–", "–", "–"]; const f = this._figures(p); return [esc(s.label), this._bare(st, "temp", f.avg), this._bare(st, "temp", f.lo?.v), this._bare(st, "temp", f.hi?.v), this._bare(st, "rain", f.rain), this._bare(st, "speed", f.gust?.v)]; });
    return this._section("compare", () => `<p class="sub">${{ 1: t.d1, 7: t.d7, 30: t.d30 }[this._range]}</p>${this._table([t.station, ...this._heads(st)], rows)}`);
  }
  _year(st) {
    const t = this.t, p = this._past(st, 365), slot = this._slotsData.get(`${st.id}|365`);
    if (!this._hasData(p)) return this._section("months", () => `<p class="sub">${slot?.error ? t.histErr : slot?.loaded ? t.histNone : t.histLoad}</p>`);
    const key = (x) => this._key(x), days = (k) => p[k].map((r) => ({ ...r, key: key(r.t) })), temp = days("temp"), rain = days("rain"), month = (k) => new Map(group(p[k], (x) => key(x).slice(0, 7)).map((r) => [r.key, r])), T = month("temp"), R = month("rain"), G = month("gust");
    const cur = key(Date.now()).slice(0, 7), own = this._value(st.rain.Month); if (R.has(cur) && own > R.get(cur).change) R.set(cur, { ...R.get(cur), change: own }); // the station also counts while Home Assistant is off
    const all = [...new Set([...T.keys(), ...R.keys(), ...G.keys()])].sort().reverse(), F = (k, v) => this._f(st, k, v), B = (k, v) => this._bare(st, k, v), label = (k) => this._date(new Date(`${k}-15T12:00:00Z`), { month: "long", ...(k.slice(0, 4) === key(Date.now()).slice(0, 4) ? {} : { year: "numeric" }) });
    const table = this._table([t.month, ...this._heads(st)], all.map((k) => [esc(label(k)), B("temp", T.get(k)?.mean), B("temp", T.get(k)?.min), B("temp", T.get(k)?.max), B("rain", R.get(k)?.change), B("speed", G.get(k)?.max)]));
    const rec = [[t.high, "temp", extreme(p.temp, "max")], [t.low, "temp", extreme(p.temp, "min", -1)], [t.gustMax, "speed", extreme(p.gust, "max")], [t.wettest, "rain", extreme(p.rain, "change")]].filter(([, , x]) => x && !(x.v === 0)), d = dayTypes(temp, rain, key(Date.now()));
    const cell = (a, b, c = "") => `<div><dt>${a}</dt><dd>${b}${c ? `<small>${c}</small>` : ""}</dd></div>`, first = low([...temp, ...rain].map((r) => r.t)), y = (k, sub) => cell(`${t[k]}<small>${sub}</small>`, d[k]);
    const G0 = (c) => `${this._n(fromBase(c, this._unit(st, "temp")))} ${this._unit(st, "temp")}`, recs = rec.map(([n, k, x]) => cell(n, F(k, x.v), this._day(x.t, true))).join("") + (d.dry?.n > 1 ? cell(t.dryRun, t.nDays(d.dry.n), `${this._day(d.dry.from)} – ${this._day(d.dry.to)}`) : "");
    return `${this._section("months", () => `${first - p.start > 3 * DAY ? `<p class="sub">${t.since(this._day(first, true))}</p>` : ""}${table}`)}<div class="cols">${this._section("records", () => `<dl class="two">${recs}</dl>`)}${this._section("days", () => `<p class="sub">${t.daysSub}</p><dl class="two">${temp.length ? y("heat", `${t.from} ${G0(30)}`) + y("summer", `${t.from} ${G0(25)}`) + y("frost", t.atTime.replace("0 °C", G0(0))) + y("ice", t.always.replace("0 °C", G0(0))) : ""}${rain.length ? y("wet", `${t.from} ${F("rain", 1)}`) : ""}</dl>`)}</div>`;
  }

  /* ---------- actions ---------- */
  _click(e) {
    const el = e.target.closest?.("button"); if (!el) return; const d = el.dataset, focus = (k) => this._wrap.querySelector(`[data-key="${CSS.escape(k)}"]`)?.focus({ preventScroll: true });
    if (d.view) { this._view = d.view; this._load(); this._draw(); }
    else if (d.range) { this._range = Number(d.range); this._load(); this._draw(); }
    else if (d.pick) { this._sel = d.pick; this._load(); this._draw(); }
    else if (d.fold) this._fold(d.fold);
    else if (d.act === "notes") { this._allNotes = !this._allNotes; this._draw(); }
    else if (d.act === "back") { const id = this._sel; this._sel = null; this._draw(); focus(`s-${id}`); }
    else if (d.station) { this._sel = d.station; this._draw(); if (this.getBoundingClientRect().top < 0) this.scrollIntoView({ block: "start" }); focus("back"); }
    else if (d.info) this.dispatchEvent(new CustomEvent("hass-more-info", { bubbles: true, composed: true, detail: { entityId: d.info } }));
  }
}

if (globalThis.customElements && !customElements.get(CARD_TYPE)) {
  customElements.define(CARD_TYPE, EcowittStationCard);
  window.customCards = window.customCards || [];
  window.customCards.push({ type: CARD_TYPE, name: "Ecowitt Station Card", description: "Wetterstationen von Ecowitt mit Übersicht und Analyse / Ecowitt weather stations with overview and analysis", preview: true, documentationURL: `https://github.com/M-Rapske/${CARD_TYPE}` });
  console.info(`%c ${CARD_TYPE} ${VERSION}`, "font-weight:bold");
}
