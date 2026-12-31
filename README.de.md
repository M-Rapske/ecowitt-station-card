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

**Deutsch** · [English](https://github.com/M-Rapske/ecowitt-station-card/blob/main/README.md)

# Ecowitt Station Card

Wetterstationen von **Ecowitt** in einer Karte: alle Messwerte auf einen Blick, Hinweise und eine Auswertung bis zu 12 Monaten. Gemacht für die Integration **[Ecowitt](https://www.home-assistant.io/integrations/ecowitt)** von Home Assistant. Die Karte findet Stationen und Sensoren selbst.

> Inoffizielles Community-Projekt. Nicht mit Ecowitt verbunden und nicht von Ecowitt unterstützt.

![Übersicht](images/de/uebersicht.png)

![Mehrere Stationen](images/de/stationen.png)

![Analyse](images/de/analyse.png)

Alle Bilder zeigen erfundene Beispieldaten.

## Installation über HACS

[![In HACS öffnen](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=M-Rapske&repository=ecowitt-station-card&category=plugin)

1. **HACS** öffnen und nach **Ecowitt Station Card** suchen.
2. Den Eintrag öffnen und **Herunterladen** wählen.
3. Die Seite neu laden.

Noch nicht in der Suche? Lade die HACS-Daten neu oder füge `https://github.com/M-Rapske/ecowitt-station-card` unter **HACS → ⋮ → Benutzerdefinierte Repositories** mit Typ **Dashboard** hinzu.

Falls HACS die Ressource nicht selbst einträgt, füge sie unter **Einstellungen → Dashboards → ⋮ → Ressourcen** als **JavaScript-Modul** hinzu:

```text
/hacsfiles/ecowitt-station-card/ecowitt-station-card.js
```

### Ohne HACS

`ecowitt-station-card.js` nach `/config/www/` kopieren und `/local/ecowitt-station-card.js` als **JavaScript-Modul** eintragen. Wer später zu HACS wechselt, entfernt diesen Eintrag, sonst kann die alte Version aktiv bleiben.

## Voraussetzungen

- Home Assistant 2024.8 oder neuer
- Die Integration [Ecowitt](https://www.home-assistant.io/integrations/ecowitt), die in Home Assistant enthalten ist. Andere Ecowitt-Integrationen aus HACS benennen ihre Werte anders und werden nicht erkannt.
- Für Verlauf und Analyse muss der Recorder die Ecowitt-Entitäten aufzeichnen (Standard).

## Funktionen

- **Übersicht:** Temperatur, gefühlte Temperatur, Höchst- und Tiefstwert, Windkompass, Regen, Luftdruck mit Tendenz, Feuchte, Sonne und UV, Blitze und Basisstation, jeweils mit 24-Stunden-Verlauf. Antippen öffnet die Entität.
- **Mehrere Stationen:** Jede Station bekommt eine Kachel, Antippen zeigt alle Werte. In der Analyse stehen die Stationen im direkten Vergleich.
- **Das fällt auf:** Wassermelder, Blitze in der Nähe, Sturmböen, Starkregen, Glätte, Frost, Hitze, UV, fallender Luftdruck, CO₂, Feinstaub, trockener Boden, schwache Batterie, Station ohne neue Daten. Das Dringendste steht oben.
- **Lüften:** Vergleicht das Wasser in der Luft an der Basisstation und draußen und sagt, ob Lüften trocknet. Erst ab 12 °C an der Basisstation.
- **Weitere Sensoren:** Temperatur- und Feuchtekanäle, Bodenfeuchte, Temperaturfühler, Blattnässe, Feinstaub, CO₂, Wassermelder, Pegel und alle Batterien.
- **Analyse:** Kennzahlen, Verlaufskurven und Windrose für 24 Stunden, 7 oder 30 Tage. Dazu Monatsvergleich, Rekorde und besondere Tage der letzten 12 Monate.
- **Einklappbar:** Jeder Bereich lässt sich über seine Überschrift ein- und ausklappen. Hinweise und schwache Batterien bleiben auch eingeklappt als Anzahl sichtbar.
- Hell und dunkel, visueller Editor
- °C oder °F, km/h, m/s oder mph, mm oder Zoll, passend zu deinen Entitäten
- Deutsch, Englisch, Niederländisch, Französisch, Italienisch, Spanisch und Polnisch, passend zur Sprache deines Home-Assistant-Profils. Andere Sprachen sehen Englisch.

## Konfiguration

```yaml
type: custom:ecowitt-station-card
```

| Option | Standard | Bedeutung |
|---|---|---|
| `title` | `Wetterstation` | Überschrift |
| `view` | `overview` | Startansicht: `overview` oder `analysis` |
| `station` | – | Nur diese Station zeigen (Geräte-ID, im Editor auswählbar) |
| `exclude` | – | Liste von Entitäten, die nicht erscheinen sollen |
| `rain` | `auto` | Regenmesser: `gauge` (Kippwaage), `piezo` (WS85, WS90) oder `auto`. Hat eine Station beide, nimmt `auto` die Kippwaage. |
| `collapsed` | – | Liste der Bereiche, die anfangs eingeklappt sind: `notes`, `stations`, `last24`, `more`, `batteries`, `key`, `history`, `rose`, `compare`, `months`, `records`, `days` |
| `soil_min` | `20` | Hinweis, wenn die Bodenfeuchte unter diesen Wert in % fällt |

### Verwendete Entitäten

| Bereich | Entitäten der Integration |
|---|---|
| Wetter | Temperatur, gefühlte Temperatur, Taupunkt, Feuchte, Luftdruck, WBGT |
| Wind | Geschwindigkeit, Böe, stärkste Böe des Tages, Richtung |
| Regen | Intensität, Stunde, 24 Stunden, Tag, Woche, Monat, Jahr |
| Sonne und Blitze | Sonnenstrahlung, UV-Index, Anzahl, Zeit und Entfernung der Blitze |
| Basisstation | Temperatur, Feuchte, CO₂ |
| Zusatzsensoren | Kanäle 1 bis 8, Bodenfeuchte, Leitfähigkeit, Bodentemperatur, Blattnässe, PM2,5, PM10, CO₂, Wassermelder, Pegel |
| Geräte | Alle Batterien |

## Gut zu wissen

- **Sensoren benennen:** Benenne die Entität in Home Assistant um, zum Beispiel „Temperature 1“ in „Gewächshaus“. Die Karte übernimmt den Namen. Ohne eigenen Namen nutzt sie den Bereich.
- **Basisstation** ist der Fühler im Gateway oder in der Konsole. Ecowitt nennt ihn „Indoor“, er misst aber dort, wo das Gerät steht. Benennst du die Entität „Indoor Temperature“ um, zum Beispiel in „Gartenhaus“, heißt die Kachel so.
- **Eingeklappte Bereiche** merkt sich jeder Browser selbst. Handy und PC können also unterschiedlich aussehen. Änderst du `collapsed`, gilt wieder die neue Voreinstellung.
- **Sonnig oder bewölkt** ist geschätzt: Die Karte vergleicht die gemessene Sonnenstrahlung mit der eines wolkenlosen Himmels an deinem Standort. Schatten auf dem Sensor sieht aus wie Wolken.
- **Glätte und Bodenfrost** sind Hinweise aus Temperatur, Taupunkt und Regen. Sie ersetzen keine amtliche Warnung.
- **Lange Zeiträume** nutzen die Langzeitstatistik von Home Assistant. Sie beginnt erst, wenn die Integration eingerichtet ist.
- **Windrose:** Für 7 und 30 Tage muss Home Assistant Windrichtungen richtig mitteln können. Ältere Versionen zeigen nur die letzten 24 Stunden.
- **Regentage** zählen ab 1 mm. **Sommertage** erreichen 25 °C, **heiße Tage** 30 °C. An **Frosttagen** sinkt die Temperatur unter 0 °C, an **Eistagen** bleibt sie den ganzen Tag darunter.
- **Batterien mit Spannungsangabe** gelten ab 1,2 V als schwach, bei WS80, WS85 und WS90 ab 2,4 V. Das sind Richtwerte.

## Vorschau ohne Home Assistant

`index.html` zeigt die Karte mit simulierten Daten (`python3 -m http.server`).

## Übersetzungen

Alle Texte stehen in `TEXT` in `ecowitt-station-card.js`. Deutsch ist das Original, Englisch wird mitgepflegt. Die übrigen Sprachen wurden mit KI-Hilfe übersetzt. Verbesserungen sind willkommen.

## Lizenz

[MIT](LICENSE)
