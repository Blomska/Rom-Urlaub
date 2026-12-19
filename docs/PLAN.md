# Plan: Rom-Reise-App für Mama

Stand: 19. Dezember 2026 · Phase 1 (technische Basis) ist fertig.

## Ziel

Eine Web-App, die Mama vor und während des Rom-Wochenendes (3 Tage) begleitet: einfach zu bedienen, große Schrift, funktioniert auch im Funkloch, sieht schön aus. Inhalte werden später gemeinsam verfeinert.

## Annahmen (bitte prüfen)

| Annahme | Warum | Wo ändern |
|---|---|---|
| Reiseziel ist **Rom**, **3 Tage** (z. B. Fr–So) | Projektname „Website Rom“, „1 Wochenende, vielleicht 3 Tage“ | `daten/reise.js` → `TAGE` |
| Reisedatum und Hotel stehen noch nicht fest | nichts dazu bekannt | `REISE.start`, `REISE.hotel` |
| Mama und mindestens eine Begleitung | „Tisch für zwei“ in den Sätzen | `SPRACHE` |
| Die App spricht Mama mit „Sie“ an, wie die Einkaufs-App | bestehender Stil | Texte in `app.js` |
| Anreise per Flug nach Fiumicino | häufigster Weg | `REISE.anreise` |
| **Karte mit OpenStreetMap statt Google-Maps-Karte**, Navigation öffnet Google Maps | Google Maps JavaScript API braucht API-Schlüssel und Kreditkarte; so ist alles kostenlos und Mama landet trotzdem in der gewohnten Google-Maps-App | `app.js` → Karte |
| Speicherung nur auf Mamas Handy | einfach, kein Konto nötig | später Firebase (siehe unten) |
| Eigenes Repo `Rom-Reise-Mama`, öffentlich, Veröffentlichung per GitHub Pages | wie bei Mama-Einkauf | README |

## Aufbau (Phase 1, erledigt)

- **Heute:** Countdown → während der Reise „Tag X von 3“ + nächster Programmpunkt → danach Tagebuch. Wetter, Koffer-Fortschritt, Hotel, Anreise, Kacheln.
- **Plan:** Zeitleiste pro Tag mit Tipps, Abhaken, Karte, Navigation und geschätzter Gehzeit.
- **Karte:** Leaflet/OSM, Filter nach Art, eigener Standort, Tagesroute nummeriert.
- **Orte:** 17 Sehenswürdigkeiten/Aussichten, 8 Restaurants, 4 Cafés/Eisdielen mit Preis, Tipp, Merken, Entfernung.
- **Koffer:** 29 Vorschläge in 5 Gruppen, eigene Sachen, Teilen.
- **Extras:** Italienisch mit Vorlesen, Taxi-Karte & Notfall, Gut zu wissen, Tagebuch mit Sternen, Münze in den Trevi-Brunnen, Schriftgröße.
- **Technik:** PWA (Startbildschirm + offline), automatische Prüfung vor dem Veröffentlichen, GitHub-Pages-Workflow.

## Entwurf Tagesplan

1. **Ankommen & Altstadt:** Pizza bei Antico Forno Roscioli → Campo de' Fiori → Piazza Navona → Pantheon → Eis bei Giolitti → Trevi-Brunnen → Spanische Treppe → Abendessen Da Francesco
2. **Vatikan & Trastevere:** Petersdom früh → Vatikanische Museen → Pizzarium → Engelsbrücke → Eis in der Via dei Coronari → Pause im Hotel → Trastevere, Da Enzo al 29
3. **Das antike Rom & Abschied:** Kolosseum → Forum Romanum & Palatin → Kapitol-Terrasse → Mund der Wahrheit → Orangengarten & Schlüsselloch → Mittagessen Da Felice → Heimreise

Der Vatikan liegt mit Absicht auf Tag 2: Die Vatikanischen Museen sind sonntags meist geschlossen. Bewusst gemütlich mit Pausen geplant; Roscioli, Armando, Sant'Eustachio u. a. stehen als Alternativen unter „Orte“.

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

1. Wann genau und von welchem Flughafen? Mit Hotel schon gebucht?
2. Wer fährt mit (nur Mama und du, oder mehr)?
3. Hat Mama Lieblingsessen oder Dinge, die sie nicht mag/verträgt?
4. Wie fit ist Mama zu Fuß? (Bestimmt das Tempo und ob Taxi/Hop-on-Hop-off-Bus in den Plan sollen.)
5. Soll die App für alle Mitreisenden synchron sein (Firebase) oder reicht Mamas Handy?
6. Gibt es Dinge, die Mama unbedingt sehen will (z. B. Papst-Audienz am Mittwoch, Oper, bestimmte Kirche)?
