# 🏛️ Rom – Reise-App für Mama

Eine kleine Web-App, die Mama durch unser Rom-Wochenende begleitet: Tagesplan, Karte, Restaurants, die schönsten Orte, Packliste, Italienisch zum Vorlesen und ein Reisetagebuch.
Ohne Login, ohne Werbung, mit großer Schrift und installierbar als App auf dem Handy.

## Was die App kann

| Bereich | Inhalt |
|---|---|
| ☀️ **Heute** | Countdown bis zur Reise; während der Reise „Tag 2 von 3“ und der nächste Programmpunkt. Wetter für Rom (4 Tage), Koffer-Fortschritt, Hotel mit „Anrufen“ und „Weg zum Hotel“. |
| 🗓️ **Plan** | Ein Reiter pro Tag mit Zeitleiste. Jeder Punkt hat einen Tipp, einen „Abhaken“-Knopf, Karte und Navigation (Google Maps, zu Fuß). Zwischen den Punkten steht die geschätzte Gehzeit. |
| 🗺️ **Karte** | Alle Orte auf einer OpenStreetMap-Karte, farbig nach Art, mit Filter. „Wo bin ich?“ zeigt den eigenen Standort. Pro Tag gibt es eine Ansicht mit nummerierter Route. |
| 🍝 **Orte** | Sehenswürdigkeiten, Restaurants, Cafés & Eis, Aussichten/Geheimtipps. Mit Preisen, Mama-Tipps, ❤️ Merken, „Was ist in meiner Nähe?“ und Links zu Google-Maps-Bewertungen und Tickets. |
| 📝 **Listen** | To-dos vor der Reise und Packliste zum Abhaken, eigene Sachen ergänzen, Offenes per WhatsApp teilen. |
| ☕ **Espresso-Pass** | Die besten Kaffeebars Roms zum Abhaken (auf „Heute“ und unter Orte → Café). |
| 🗣️ **Italienisch** | Wichtige Sätze mit Aussprache-Hilfe, 🔊 liest sie auf Italienisch vor. |
| 🆘 **Hilfe** | Taxi-Karte mit Hoteladresse groß auf Italienisch, „Ich habe mich verlaufen“-Knopf, Notrufnummern zum Antippen. |
| 💡 **Gut zu wissen** | Trinkbrunnen, Kleiderordnung in Kirchen, Coperto, Taschendiebe … |
| 📔 **Tagebuch** | Notizen, Sterne und Fotos pro Tag (Fotos bleiben auf dem Handy), zum Teilen. |
| 🎂 **Geburtstag** | Überraschung auf „Heute“ am Geburtstag (`REISE.geburtstag`). |
| 🪙 **Münze werfen** | Kleiner Spaß: virtuelle Münze in den Trevi-Brunnen. |
| ⚙️ **Einstellungen** | Schriftgröße Normal / Groß / Sehr groß, Anleitung „App auf den Startbildschirm“. |

Offline: Nach dem ersten Öffnen funktioniert alles ohne Internet, außer Wetter und noch nicht angesehenen Kartenausschnitten.

## Inhalte ändern

**Alle Inhalte stehen in [`daten/reise.js`](daten/reise.js).** Dort werden Reisedaten, Hotel, Flüge, Kontakte, Orte, Tagesplan, Packliste, Sätze und Tipps gepflegt. Der übrige Code muss dafür nicht angefasst werden.

- Reisedatum eintragen (`start: '2027-04-16'`) → Countdown und Wochentage erscheinen automatisch.
- Hotel eintragen → Taxi-Karte, „Weg zum Hotel“ und Hotel-Markierung auf der Karte erscheinen.
- Neuer Ort: in `ORTE` einen Eintrag mit eigener `id` anlegen, im Tagesplan per `ort: 'id'` verwenden.
- Koordinaten: in Google Maps lange auf den Ort drücken und die Zahlen kopieren.

Nach Änderungen an App-Dateien `CACHE_VERSION` in `sw.js` hochzählen, damit Handys die neue Version sicher bekommen.

## Dateien

| Datei | Inhalt |
|---|---|
| `index.html` | Seitengerüst, Menüleiste unten |
| `style.css` | Design (Terrakotta/Ocker, Schrift Atkinson Hyperlegible + Fraunces) |
| `app.js` | App-Logik: Seiten, Karte, Speicher, Wetter |
| `fotos.js` | Fotos fürs Tagebuch (IndexedDB) |
| `daten/reise.js` | **Alle Inhalte der Reise** |
| `sw.js`, `manifest.json`, `icons/` | PWA: Offline & Startbildschirm |
| `scripts/pruefen.mjs` | Prüft vor dem Veröffentlichen Dateien, Code und Reisedaten |
| `.github/workflows/deploy.yml` | Veröffentlicht bei jedem Push auf `main` über GitHub Pages |
| `docs/PLAN.md` | Plan, Annahmen und nächste Schritte |

## Lokal ansehen

```bash
npm start            # startet einen kleinen Webserver auf http://localhost:8080
npm run pruefen      # prüft Daten und Dateien
```

(Direkt per Doppelklick auf `index.html` geht es nicht, weil Browser Module von `file://` blockieren.)

## Live schalten (GitHub Pages)

1. Repository auf **Public** stellen (GitHub Pages ist für private Repos nur mit bezahltem Konto verfügbar). Es stehen keine geheimen Daten im Code; Hotel-Adresse und Telefonnummern sind dann allerdings öffentlich sichtbar.
2. **Settings → Pages → Source: „GitHub Actions“** wählen.
3. Einen Push auf `main` machen (oder unter **Actions → Veröffentlichen → Run workflow**).
4. Die Adresse steht danach unter Settings → Pages, z. B. `https://blomska.github.io/Rom-Urlaub/`.

Mama öffnet den Link auf dem Handy und legt ihn auf den Startbildschirm (Anleitung steht in der App unter ⚙️ Einstellungen).

## Technik

- Reines HTML/CSS/JavaScript, kein Build-Schritt, keine Abhängigkeiten zur Laufzeit außer Leaflet (CDN).
- Karte: [Leaflet](https://leafletjs.com/) + [OpenStreetMap](https://www.openstreetmap.org/) (kostenlos, kein API-Schlüssel). Navigation und Bewertungen öffnen Google Maps.
- Wetter: [Open-Meteo](https://open-meteo.com/) (kostenlos, kein API-Schlüssel), wird eine Stunde zwischengespeichert.
- Speicher: `localStorage` auf dem jeweiligen Gerät (Abhaken, Packliste, Favoriten, Tagebuch, Schriftgröße).
