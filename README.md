<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="images/dark_logo.png">
    <img src="images/logo.png" alt="Ecowitt Station Card" width="440">
  </picture>
</p>

<p align="center">
  <a href="https://hacs.xyz"><img src="https://img.shields.io/badge/HACS-Default-41BDF5.svg" alt="HACS"></a>
  <a href="https://github.com/M-Rapske/ecowitt-station-card/releases"><img src="https://img.shields.io/github/v/release/M-Rapske/ecowitt-station-card" alt="Release"></a>
  <a href="https://github.com/M-Rapske/ecowitt-station-card/actions/workflows/validate.yml"><img src="https://github.com/M-Rapske/ecowitt-station-card/actions/workflows/validate.yml/badge.svg" alt="Validate"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-yellow.svg" alt="MIT"></a>
</p>

[Deutsch](https://github.com/M-Rapske/ecowitt-station-card/blob/main/README.de.md) · **English**

# Ecowitt Station Card

**Ecowitt** weather stations in one card: all readings at a glance, hints and an analysis of up to 12 months. Made for the **[Ecowitt](https://www.home-assistant.io/integrations/ecowitt)** integration of Home Assistant. The card finds stations and sensors by itself.

> Unofficial community project, not affiliated with or endorsed by Ecowitt.

![Overview](images/en/overview.png)

![Several stations](images/en/stations.png)

![Analysis](images/en/analysis.png)

All images show made-up sample data.

## Installation with HACS

[![Open in HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=M-Rapske&repository=ecowitt-station-card&category=plugin)

1. Open **HACS** and search for **Ecowitt Station Card**.
2. Open the entry and select **Download**.
3. Reload the page.

Not in the search results yet? Reload the HACS data, or add `https://github.com/M-Rapske/ecowitt-station-card` under **HACS → ⋮ → Custom repositories** with type **Dashboard**.

If HACS does not register the resource itself, add it under **Settings → Dashboards → ⋮ → Resources** as a **JavaScript module**:

```text
/hacsfiles/ecowitt-station-card/ecowitt-station-card.js
```

### Without HACS

Copy `ecowitt-station-card.js` to `/config/www/` and add `/local/ecowitt-station-card.js` as a **JavaScript module**. If you switch to HACS later, remove that entry. Otherwise the old version may stay active.

## Requirements

- Home Assistant 2024.8 or later
- The [Ecowitt](https://www.home-assistant.io/integrations/ecowitt) integration that comes with Home Assistant. Other Ecowitt integrations from HACS name their values differently and are not recognised.
- For history and analysis the recorder must record the Ecowitt entities (default).

## Features

- **Overview:** temperature, feels-like temperature, high and low, wind compass, rain, air pressure with trend, humidity, sun and UV, lightning and base station, each with a 24-hour history. Tap a value to open its entity.
- **Several stations:** every station gets a tile, tap it to see all values. The analysis compares the stations directly.
- **Worth a look:** water leak, lightning nearby, gale-force gusts, heavy rain, slippery surfaces, frost, heat, UV, falling pressure, CO₂, fine dust, dry soil, low battery, station without new data. The most urgent comes first.
- **Airing:** compares the water in the air at the base station and outdoors and tells you whether airing dries the room. Only from 12 °C at the base station.
- **More sensors:** temperature and humidity channels, soil moisture, temperature probes, leaf wetness, fine dust, CO₂, water leak, depth and all batteries.
- **Analysis:** key figures, charts and a wind rose for 24 hours, 7 or 30 days. Plus monthly comparison, records and notable days of the last 12 months.
- **Foldable:** fold and unfold every section with its heading. Hints and low batteries stay visible as a number while folded.
- Light and dark, visual editor
- °C or °F, km/h, m/s or mph, mm or inches, following your entities
- English, German, Dutch, French, Italian, Spanish and Polish, following the language of your Home Assistant profile. Other languages see English.

## Configuration

```yaml
type: custom:ecowitt-station-card
```

| Option | Default | Meaning |
|---|---|---|
| `title` | `Weather station` | Heading |
| `view` | `overview` | Start view: `overview` or `analysis` |
| `station` | – | Show only this station (device ID, selectable in the editor) |
| `exclude` | – | List of entities to hide |
| `rain` | `auto` | Rain gauge: `gauge` (tipping bucket), `piezo` (WS85, WS90) or `auto`. If a station has both, `auto` uses the tipping bucket. |
| `collapsed` | – | List of sections that are folded at first: `notes`, `stations`, `last24`, `more`, `batteries`, `key`, `history`, `rose`, `compare`, `months`, `records`, `days` |
| `soil_min` | `20` | Hint when soil moisture falls below this value in % |

### Entities used

| Area | Entities of the integration |
|---|---|
| Weather | Temperature, feels-like temperature, dew point, humidity, air pressure, WBGT |
| Wind | Speed, gust, strongest gust of the day, direction |
| Rain | Rate, hour, 24 hours, day, week, month, year |
| Sun and lightning | Solar radiation, UV index, number, time and distance of strikes |
| Base station | Temperature, humidity, CO₂ |
| Extra sensors | Channels 1 to 8, soil moisture, conductivity, soil temperature, leaf wetness, PM2.5, PM10, CO₂, water leak, depth |
| Devices | All batteries |

## Good to know

- **Name your sensors:** rename the entity in Home Assistant, for example "Temperature 1" to "Greenhouse". The card uses that name. Without a name of its own it uses the area.
- **Base station** is the sensor inside the gateway or console. Ecowitt calls it "Indoor", but it measures wherever the device is placed. If you rename the entity "Indoor Temperature", for example to "Garden shed", the tile uses that name.
- **Folded sections** are remembered by each browser, so phone and PC can look different. Changing `collapsed` applies the new default again.
- **Sunny or cloudy** is an estimate: the card compares the measured solar radiation with a cloudless sky at your location. Shade on the sensor looks like clouds.
- **Slippery surfaces and ground frost** are hints based on temperature, dew point and rain. They do not replace official warnings.
- **Long periods** use the long-term statistics of Home Assistant. They only start once the integration is set up.
- **Wind rose:** for 7 and 30 days Home Assistant must be able to average wind directions correctly. Older versions only show the last 24 hours.
- **Rain days** count from 1 mm. **Summer days** reach 25 °C, **hot days** 30 °C. On **frost days** the temperature drops below 0 °C, on **ice days** it stays below all day.
- **Batteries reported in volts** count as low from 1.2 V, for WS80, WS85 and WS90 from 2.4 V. These are guide values.

## Preview without Home Assistant

`index.html` shows the card with simulated data (`python3 -m http.server`).

## Translations

All texts are in `TEXT` in `ecowitt-station-card.js`. German is the original and English is maintained alongside it. The other languages were translated with AI assistance. Corrections are welcome.

## License

[MIT](LICENSE)
