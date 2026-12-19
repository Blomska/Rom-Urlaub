# Plan: Rom-Reise-App für Mama

Stand: 19. Dezember 2026 · Phase 1 (technische Basis) und Phase 2 (Mamas Antworten eingearbeitet) sind fertig.

## Ziel

Eine Web-App, die Mama vor und während des Rom-Wochenendes (3 Tage) begleitet: einfach zu bedienen, große Schrift, funktioniert auch im Funkloch, sieht schön aus. Inhalte werden später gemeinsam verfeinert.

## Annahmen (bitte prüfen)

| Annahme | Warum | Wo ändern |
|---|---|---|
| Reiseziel ist **Rom**, **3 Tage** (z. B. Fr–So) | Projektname „Website Rom“, „1 Wochenende, vielleicht 3 Tage“ | `daten/reise.js` → `TAGE` |
| Reisedatum und Hotel stehen noch nicht fest | nichts dazu bekannt | `REISE.start`, `REISE.hotel` |
| ✅ Mama und Papa fahren, beide gut zu Fuß und gern spazieren | von Kai bestätigt | Gehzeiten mit 4,5 km/h, Plan mit Spaziergängen |
| ✅ Die App duzt und spricht beide an („Ciao, ihr zwei!“); die Reise ist ein Geschenk von Papa an Mama | von Kai bestätigt | `REISE.anrede`, `REISE.widmung` |
| ✅ Hoteladresse und Telefonnummern dürfen ins öffentliche Repo | von Kai bestätigt | `REISE.hotel` |
| Anreise per Flug nach Fiumicino | häufigster Weg | `REISE.anreise` |
| **Karte mit OpenStreetMap statt Google-Maps-Karte**, Navigation öffnet Google Maps | Google Maps JavaScript API braucht API-Schlüssel und Kreditkarte; so ist alles kostenlos und Mama landet trotzdem in der gewohnten Google-Maps-App | `app.js` → Karte |
| Speicherung nur auf Mamas Handy | einfach, kein Konto nötig | später Firebase (siehe unten) |
| ✅ Repo `Blomska/Rom-Urlaub`, öffentlich, Veröffentlichung per GitHub Pages | von Kai angelegt | README |

## Aufbau (Phase 1, erledigt)

- **Heute:** Countdown → während der Reise „Tag X von 3“ + nächster Programmpunkt → danach Tagebuch. Wetter, Koffer-Fortschritt, Hotel, Anreise, Kacheln.
- **Plan:** Zeitleiste pro Tag mit Tipps, Abhaken, Karte, Navigation und geschätzter Gehzeit.
- **Karte:** Leaflet/OSM, Filter nach Art, eigener Standort, Tagesroute nummeriert.
- **Orte:** 17 Sehenswürdigkeiten/Aussichten, 8 Restaurants, 4 Cafés/Eisdielen mit Preis, Tipp, Merken, Entfernung.
- **Koffer:** 29 Vorschläge in 5 Gruppen, eigene Sachen, Teilen.
- **Extras:** Italienisch mit Vorlesen, Taxi-Karte & Notfall, Gut zu wissen, Tagebuch mit Sternen, Münze in den Trevi-Brunnen, Schriftgröße.
- **Technik:** PWA (Startbildschirm + offline), automatische Prüfung vor dem Veröffentlichen, GitHub-Pages-Workflow.

## Mamas Antworten (19.12.2026) und was daraus wurde

| Antwort | Umsetzung |
|---|---|
| Mo 01.02.2027, 16:15 DTM → 18:25 FCO, Auto am Flughafen Dortmund | Reisedaten, Countdown, Tag 1 als Ankunftsabend, Autoschlüssel/Parkticket auf der Packliste |
| Hotel: Best Western Artdeco (Via Palestro 19, nahe Termini) | Hotel, Taxi-Karte, „Weg zum Hotel“, Metro/Bus ab Termini im Plan |
| Anlass: Martinas Geburtstag | Geburtstags-Überraschung auf „Heute“ (Datum fehlt noch) |
| Wunsch: guter Espresso in schönem Café | **Espresso-Pass**: 4 Kaffeebars zum Abhaken, Espresso-Stopps im Plan |
| Lieber Gassen, Cafés, Aussichten, Parks, Märkte | Pincio und Gianicolo zum Sonnenuntergang, Via dei Coronari, Monti, Markt von Testaccio |
| Vatikan-Museum ja, Führung oder selbst | Vatikan am Di; Hinweis „gern mit Führung“ |
| 7–22 Uhr, italienisch, urig, ca. 50 € zu zweit, Aperitivo ja | Trattorien im Plan, neue Kategorie „Aperitivo“ (Freni e Frizioni, Terrazza dei Papi, Trimani) |
| Android, Google Maps, WhatsApp, mobile Daten, Taxi/Bus okay | Navigation über Google Maps, Metro/Bus-Tipps im Plan |
| Papa braucht die App nicht | keine Synchronisierung nötig |
| Fotos im Tagebuch: gute Idee | **Fotos pro Tag** im Tagebuch (auf dem Handy gespeichert) |
| Mag keine Unübersichtlichkeit und kein ungeplantes Zurückspringen, liebt Listen zum Abhaken | „← Zurück“-Knöpfe, Scroll-Position bleibt erhalten, Orte nach Gruppen sortiert, neue **To-do-Liste vor der Reise** im Bereich „Listen“ |

## Entwurf Tagesplan

1. **Mo 1.2. Ankommen:** Flug → Leonardo Express → Hotel → Weinbar Trimani um die Ecke
2. **Di 2.2. Vatikan & Altstadt:** Petersdom (Kuppel) → Vatikanische Museen → Pizzarium → Engelsbrücke → Via dei Coronari → Piazza Navona → Espresso bei Sant'Eustachio → Pantheon → Trevi → Sonnenuntergang auf dem Pincio → Trattoria Monti
3. **Mi 3.2. Antikes Rom, Markt & Trastevere:** Santa Maria Maggiore → Espresso in Monti → Kolosseum → Forum & Palatin → Kapitol → Mund der Wahrheit → Aventin → Markt von Testaccio → Trastevere → Sonnenuntergang am Gianicolo → Aperitivo → Da Enzo al 29
4. **Do 4.2. Abreise:** Frühstück → Piazza della Repubblica & Santa Maria degli Angeli → letzter Espresso → Check-out → Leonardo Express → 13:25 Abflug FCO, 15:40 Dortmund

Der Vatikan liegt mit Absicht auf Dienstag: Mittwochvormittags ist oft Papst-Audienz, dann ist der Petersdom geschlossen. 

## Vor der Reise erledigen (Checkliste)

- [ ] Reisedatum, Flüge und Hotel in `daten/reise.js` eintragen
- [ ] Kontakte (z. B. Kai) für den Notfall eintragen
- [ ] **Kolosseum-Tickets** buchen (offiziell: ticketing.colosseo.it, ca. 18 €, oft Tage vorher ausverkauft)
- [ ] **Vatikanische Museen** mit Zeitfenster buchen
- [ ] Restaurants mit Reservierung buchen (Armando al Pantheon, Roscioli, Da Felice)
- [ ] Öffnungszeiten prüfen (Museen und manche Restaurants haben sonntags/montags anders geöffnet; Vatikanische Museen sonntags meist zu, außer letzter Sonntag im Monat)
- [ ] Preise prüfen (Stand Dez. 2026: Pantheon ca. 7 €, Trevi-Becken ca. 2 €, Kolosseum ca. 18 €)
- [ ] App auf Mamas Handy installieren und einmal alle Seiten öffnen (dann offline verfügbar)

## Ideen für später (Phase 2 und weiter)

| Idee | Nutzen | Aufwand |
|---|---|---|
| **Gemeinsam nutzen** mit Firebase (wie Mama-Einkauf): Packliste/Haken/Tagebuch auf allen Handys gleich | Kai und Mama sehen denselben Stand | mittel |
| **Fotos im Tagebuch** (pro Tag ein paar Bilder, lokal oder Firebase Storage) | Erinnerungsalbum | mittel |
| **Tickets in der App** (PDF/QR-Codes hinterlegen) | kein Suchen in Mails vor Ort | klein |
| **Google My Maps** zusätzlich einbetten oder Liste aller Orte als Google-Maps-Liste teilen | Mama hat alles auch in Google Maps gespeichert | klein |
| **Budget/Ausgaben** mit Aufteilen | wer hat was bezahlt | mittel |
| **Audio-Mini-Führungen** pro Sehenswürdigkeit (Text vorlesen lassen, deutsche Stimme) | Kultur ohne Reiseführer | klein |
| **Erinnerungen** („In 30 Min. Zeitfenster Kolosseum“) per Push | Termine nicht verpassen | mittel–groß |
| **Regen-Plan B** pro Tag (Museen statt Ruinen) | Wetter-Flexibilität | klein |
| **Quiz / Fun Facts** zu jedem Ort | Spaß unterwegs | klein |
| **Abschluss-Rückblick** nach der Reise (Route aller Tage, Tagebuch, Sterne) als teilbare Seite | schönes Andenken | mittel |
| **Dunkelmodus** | Abends angenehmer | klein |

## Offene Fragen an Kai

1. ✅ Beantwortet: Rückflug Do 04.02., 13:25 FCO → 15:40 DTM.
2. ✅ Beantwortet: nur Mama und Papa.
3. Hat Mama Lieblingsessen oder Dinge, die sie nicht mag/verträgt?
4. ✅ Beantwortet: beide gut zu Fuß.
5. ✅ Mamas Handy reicht.
6. Gibt es Dinge, die Mama unbedingt sehen will (z. B. Papst-Audienz am Mittwoch, Oper, bestimmte Kirche)?
