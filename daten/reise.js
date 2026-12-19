/**
 * daten/reise.js – ALLE Inhalte der Reise an einer Stelle
 * ------------------------------------------------------------------
 * Hier wird die Reise "befüllt". Der restliche Code muss dafür nicht
 * angefasst werden.
 *
 *  - REISE      Eckdaten (Daten, Hotel, Flug, Kontakte)
 *  - ORTE       Alle Orte für Karte & "Orte"-Seite (Spots, Essen, Cafés …)
 *  - TAGE       Der Tagesplan; jeder Programmpunkt verweist per `ort` auf ORTE
 *  - PACKLISTE  Vorschlag für den Koffer (eigene Sachen kann Mama in der App ergänzen)
 *  - SPRACHE    Italienisch für unterwegs (mit Vorlese-Funktion)
 *  - WISSEN     "Gut zu wissen"-Tipps
 *  - NOTFALL    Wichtige Nummern
 *
 * Koordinaten: In Google Maps lange auf einen Punkt drücken → die
 * Zahlen (z. B. 41.8902, 12.4922) erscheinen oben und lassen sich kopieren.
 *
 * STAND: Entwurf vom Dezember 2026. Preise, Öffnungszeiten und
 * Restaurants bitte vor der Reise noch einmal prüfen (→ docs/PLAN.md).
 * ------------------------------------------------------------------
 */

export const REISE = {
  titel: 'Rom',
  untertitel: 'Eure Tage in der Ewigen Stadt',
  // Begrüßung oben: "Ciao, Martina & Jürgen!" – die App spricht beide an
  anrede: 'Martina & Jürgen',
  // Kleine Widmung auf der Startseite (leer lassen = keine)
  widmung: 'Ein Geburtstagsgeschenk von Jürgen für Martina 💛',

  // Geburtstag: an diesem Tag (jedes Jahr) gibt es eine Überraschung auf "Heute".
  geburtstag: { name: 'Martina', datum: '01-01' },   // Format 'MM-TT'

  // Reisedaten im Format 'JJJJ-MM-TT'
  start: '2027-02-01',
  ende: '2027-02-04',

  hotel: {
    name: 'Best Western Hotel Artdeco',
    adresse: 'Via Palestro 19, 00185 Roma',
    telefon: '+39 06 4457588',
    lat: 41.9049, lng: 12.5010,
    checkin: 'ab 14 Uhr', checkout: 'bis 11 Uhr',
    notiz: 'Ca. 5–7 Minuten zu Fuß vom Bahnhof Roma Termini (Metro A und B, Leonardo Express, Bus H).'
  },

  anreise: {
    hin: 'Mo 01.02. · 16:15 Dortmund (DTM) → 18:25 Rom Fiumicino (FCO)',
    zurueck: 'Do 04.02. · 13:25 Rom Fiumicino (FCO) → 15:40 Dortmund (DTM)',
    auto: 'Das Auto steht am Flughafen Dortmund. Parkticket gut aufheben!',
    flughafenTransfer: 'Vom Flughafen: Leonardo Express bis Roma Termini (ca. 32 Min., ca. 14 €, Fahrkarte am Automaten oder Schalter), dann 5–7 Min. zu Fuß zum Hotel. Alternativ Taxi zum Festpreis (ca. 55 €, vorher fragen „Tariffa fissa?“).'
  },

  // Wen im Notfall anrufen? (tel im internationalen Format)
  kontakte: [
    // { name: 'Kai', tel: '+49 170 0000000' },
    { name: 'Kai', tel: '+49 1573 8425528' },
  ],

  wetterOrt: { lat: 41.8986, lng: 12.4769 },
  zeitzone: 'Europe/Rome'
};

/**
 * Kategorien für Karte und Filter.
 */
export const KATEGORIEN = {
  sehenswert: { name: 'Sehenswert', emoji: '🏛️', farbe: '#B5482F' },
  essen:      { name: 'Essen',      emoji: '🍝', farbe: '#4E6B3A' },
  cafe:       { name: 'Café & Eis', emoji: '☕', farbe: '#C98A1B' },
  bar:        { name: 'Aperitivo',  emoji: '🍷', farbe: '#7A2E4A' },
  markt:      { name: 'Märkte',     emoji: '🧺', farbe: '#A0662B' },
  aussicht:   { name: 'Aussicht & Geheimtipp', emoji: '🌅', farbe: '#2F6690' },
  hotel:      { name: 'Hotel',      emoji: '🏨', farbe: '#6B4E8A' }
};

/**
 * ORTE
 *  id         eindeutiger Kurzname (wird im Tagesplan verwendet)
 *  kat        Schlüssel aus KATEGORIEN
 *  preis      kurzer Text, z. B. '18 €' oder '€€'
 *  tipp       Mamas Extra-Tipp
 *  link       offizielle Seite / Tickets (optional)
 *  dauer      grobe Besuchsdauer (optional)
 */
export const ORTE = [
  // ---------- Sehenswürdigkeiten ----------
  {
    id: 'kolosseum', kat: 'sehenswert', name: 'Kolosseum',
    lat: 41.8902, lng: 12.4922,
    text: 'Das berühmteste Amphitheater der Welt, fast 2000 Jahre alt. Bis zu 50.000 Menschen sahen hier Gladiatorenkämpfe.',
    tipp: 'Tickets unbedingt vorher online buchen, sie sind oft Tage vorher weg. Das Ticket gilt auch für Forum Romanum und Palatin.',
    preis: 'ca. 18 €', dauer: '1–1,5 Std.',
    link: 'https://colosseo.it/en/visit/opening-times-and-tickets/'
  },
  {
    id: 'forum', kat: 'sehenswert', name: 'Forum Romanum',
    lat: 41.8925, lng: 12.4853,
    text: 'Das Herz des antiken Roms: Tempel, Triumphbögen und der Marktplatz, auf dem Caesar sprach.',
    tipp: 'Bequeme Schuhe! Viel unebenes Pflaster und kaum Schatten, also Wasser und Sonnenhut mitnehmen.',
    preis: 'im Kolosseum-Ticket', dauer: '1–2 Std.',
    link: 'https://colosseo.it/en/'
  },
  {
    id: 'palatin', kat: 'aussicht', name: 'Palatin',
    lat: 41.8894, lng: 12.4875,
    text: 'Der Hügel, auf dem Rom gegründet wurde, mit den Palästen der Kaiser und Gärten.',
    tipp: 'Von den Farnesischen Gärten hat man einen wunderschönen Blick über das Forum. Ruhiger als unten.',
    preis: 'im Kolosseum-Ticket', dauer: '1 Std.'
  },
  {
    id: 'kapitol', kat: 'aussicht', name: 'Kapitolsplatz',
    lat: 41.8934, lng: 12.4828,
    text: 'Von Michelangelo gestalteter Platz auf dem Kapitolshügel.',
    tipp: 'Rechts hinter dem Rathaus gibt es eine kostenlose Terrasse mit dem schönsten Blick aufs Forum Romanum.',
    preis: 'kostenlos'
  },
  {
    id: 'pantheon', kat: 'sehenswert', name: 'Pantheon',
    lat: 41.8986, lng: 12.4769,
    text: 'Der besterhaltene Bau der Antike. Die Kuppel mit dem offenen Loch (Opaion) ist seit fast 1900 Jahren ein Weltrekord.',
    tipp: 'Wenn es regnet, fällt der Regen durch das Loch in der Kuppel. Ein besonderer Moment!',
    preis: 'ca. 7 €', dauer: '30 Min.',
    link: 'https://www.pantheonroma.com/'
  },
  {
    id: 'trevi', kat: 'sehenswert', name: 'Trevi-Brunnen',
    lat: 41.9009, lng: 12.4833,
    text: 'Der prächtigste Brunnen Roms. Wer eine Münze über die linke Schulter wirft, kommt nach Rom zurück.',
    tipp: 'Seit 2026 kostet der Zugang zum Becken ca. 2 €. Ganz früh morgens oder spät abends ist es am schönsten und leerer.',
    preis: 'ca. 2 €', dauer: '20 Min.',
    link: 'https://www.turismoroma.it/en/news/trevi-fountain-new-entry-fee-one-romes-symbols'
  },
  {
    id: 'spanischetreppe', kat: 'sehenswert', name: 'Spanische Treppe',
    lat: 41.9060, lng: 12.4828,
    text: '135 Stufen von der Piazza di Spagna hinauf zur Kirche Trinità dei Monti.',
    tipp: 'Auf den Stufen darf man nicht sitzen (Bußgeld). Von oben ist der Blick am schönsten.',
    preis: 'kostenlos'
  },
  {
    id: 'navona', kat: 'sehenswert', name: 'Piazza Navona',
    lat: 41.8992, lng: 12.4731,
    text: 'Der schönste Barockplatz Roms mit drei Brunnen, darunter Berninis Vierströmebrunnen.',
    tipp: 'Abends mit Straßenmusik besonders stimmungsvoll. Essen direkt am Platz ist teuer, lieber in den Seitengassen.',
    preis: 'kostenlos'
  },
  {
    id: 'campo', kat: 'markt', name: "Campo de' Fiori",
    lat: 41.8956, lng: 12.4722,
    text: 'Bunter Markt am Vormittag (Mo–Sa), abends ein lebendiger Treffpunkt.',
    tipp: 'Morgens über den Markt schlendern und Obst oder Gewürze als Mitbringsel kaufen.',
    preis: 'kostenlos'
  },
  {
    id: 'petersdom', kat: 'sehenswert', name: 'Petersdom & Petersplatz',
    lat: 41.9022, lng: 12.4539,
    text: 'Die größte Kirche der Christenheit, mit Michelangelos Pietà und der riesigen Kuppel.',
    tipp: 'Schultern und Knie müssen bedeckt sein, sonst kein Einlass. Früh kommen, dann ist die Schlange kurz. Die Kuppel (551 Stufen, ein Teil per Aufzug) lohnt sich für gute Fußgänger! Mittwochvormittags ist oft Papst-Audienz, dann ist der Dom zu – deshalb steht er am Dienstag im Plan.',
    preis: 'Eintritt frei, Kuppel extra', dauer: '1–2 Std.',
    link: 'https://www.basilicasanpietro.va/'
  },
  {
    id: 'vatikanmuseen', kat: 'sehenswert', name: 'Vatikanische Museen & Sixtinische Kapelle',
    lat: 41.9065, lng: 12.4536,
    text: 'Eine der größten Kunstsammlungen der Welt. Höhepunkt: Michelangelos Deckenfresken in der Sixtinischen Kapelle.',
    tipp: 'Nur mit Online-Ticket und Zeitfenster hingehen. In der Sixtinischen Kapelle ist Fotografieren verboten.',
    preis: 'ca. 20–25 €', dauer: '2–3 Std.',
    link: 'https://www.museivaticani.va/'
  },
  {
    id: 'engelsburg', kat: 'aussicht', name: 'Engelsburg & Engelsbrücke',
    lat: 41.9031, lng: 12.4663,
    text: 'Erst Kaisergrab, dann Festung der Päpste. Die Engelsbrücke mit Berninis Engeln ist ein Traum.',
    tipp: 'Zum Sonnenuntergang auf die Engelsbrücke: Blick auf den Tiber und die Peterskuppel.',
    preis: 'Brücke kostenlos, Burg ca. 15 €'
  },
  {
    id: 'repubblica', kat: 'sehenswert', name: 'Piazza della Repubblica',
    lat: 41.9028, lng: 12.4964,
    text: 'Großer runder Platz mit dem Najadenbrunnen. Daneben die Kirche Santa Maria degli Angeli, von Michelangelo in die Ruinen der Diokletiansthermen gebaut.',
    tipp: 'In der Kirche: die riesige Sonnenuhr-Linie im Boden suchen!',
    preis: 'kostenlos'
  },
  {
    id: 'smaggiore', kat: 'sehenswert', name: 'Santa Maria Maggiore',
    lat: 41.8976, lng: 12.4985,
    text: 'Eine der vier Papstbasiliken mit funkelnden Goldmosaiken, nur 10 Minuten vom Hotel.',
    tipp: 'Öffnet schon um 7 Uhr: perfekt auf dem Weg am Morgen. Schultern und Knie bedeckt.',
    preis: 'kostenlos'
  },
  {
    id: 'monti', kat: 'sehenswert', name: 'Viertel Monti',
    lat: 41.8952, lng: 12.4917,
    text: 'Das älteste Wohnviertel Roms gleich neben dem Kolosseum: Kopfsteinpflaster, kleine Läden und Cafés rund um den Brunnen der Piazza della Madonna dei Monti.',
    tipp: 'Schön für einen Espresso zwischendurch.',
    preis: 'kostenlos'
  },
  {
    id: 'trastevere', kat: 'sehenswert', name: 'Trastevere',
    lat: 41.8894, lng: 12.4700,
    text: 'Das gemütlichste Viertel Roms: Efeu an den Häusern, kleine Gassen, Trattorien. Mittendrin die Kirche Santa Maria in Trastevere mit goldenen Mosaiken.',
    tipp: 'Am schönsten am frühen Abend zum Bummeln und Essen.',
    preis: 'kostenlos'
  },
  {
    id: 'bocca', kat: 'sehenswert', name: 'Mund der Wahrheit',
    lat: 41.8881, lng: 12.4815,
    text: 'Die berühmte Steinmaske: Wer lügt, dem wird die Hand abgebissen. Bekannt aus "Ein Herz und eine Krone".',
    tipp: 'Kurze Schlange für ein Foto mit der Hand im Mund. Kleine Spende üblich.',
    preis: 'ca. 2 € Spende'
  },
  {
    id: 'orangengarten', kat: 'aussicht', name: 'Orangengarten (Aventin)',
    lat: 41.8849, lng: 12.4796,
    text: 'Ein ruhiger Park mit Orangenbäumen und einem der schönsten Ausblicke über Rom.',
    tipp: 'Perfekt für eine Pause auf der Bank. Ein paar Schritte weiter: das Schlüsselloch.',
    preis: 'kostenlos'
  },
  {
    id: 'schluesselloch', kat: 'aussicht', name: 'Das Schlüsselloch der Malteser',
    lat: 41.8833, lng: 12.4780,
    text: 'Durch das Schlüsselloch einer grünen Tür sieht man die Peterskuppel, perfekt eingerahmt von einer Hecke.',
    tipp: 'Echter Geheimtipp! Manchmal kurze Schlange, lohnt sich aber.',
    preis: 'kostenlos'
  },
  {
    id: 'gianicolo', kat: 'aussicht', name: 'Gianicolo-Hügel',
    lat: 41.8913, lng: 12.4613,
    text: 'Der Hügel über Trastevere mit einem weiten Panoramablick über die ganze Stadt bis zu den Albaner Bergen.',
    tipp: 'Jeden Tag um 12 Uhr wird hier ein Kanonenschuss abgefeuert. Zum Sonnenuntergang besonders schön.',
    preis: 'kostenlos'
  },
  {
    id: 'pincio', kat: 'aussicht', name: 'Pincio-Terrasse',
    lat: 41.9113, lng: 12.4785,
    text: 'Aussichtsterrasse über der Piazza del Popolo am Rand des Parks Villa Borghese.',
    tipp: 'Bei Sonnenuntergang wunderschön. Von der Spanischen Treppe ca. 15 Minuten zu Fuß durch den Park.',
    preis: 'kostenlos'
  },

  // ---------- Essen ----------
  {
    id: 'daenzo', kat: 'essen', name: 'Da Enzo al 29',
    lat: 41.8878, lng: 12.4777,
    text: 'Kleine, sehr beliebte Trattoria in Trastevere mit echter römischer Küche.',
    tipp: 'Probieren: Cacio e Pepe oder Carbonara. Keine Reservierung, also früh kommen (ca. 12:30 / 19:00).',
    preis: '€€'
  },
  {
    id: 'armando', kat: 'essen', name: 'Armando al Pantheon',
    lat: 41.8990, lng: 12.4763,
    text: 'Familienbetrieb seit 1961, direkt neben dem Pantheon. Klassische römische Gerichte.',
    tipp: 'Unbedingt Wochen vorher online reservieren.',
    preis: '€€€', link: 'https://www.armandoalpantheon.it/'
  },
  {
    id: 'roscioli', kat: 'essen', name: 'Roscioli Salumeria',
    lat: 41.8939, lng: 12.4741,
    text: 'Feinkostladen und Restaurant zugleich, berühmt für Carbonara, Käse und Schinken.',
    tipp: 'Reservierung nötig.',
    preis: '€€€', link: 'https://www.salumeriaroscioli.com/'
  },
  {
    id: 'forno', kat: 'essen', name: 'Antico Forno Roscioli',
    lat: 41.8945, lng: 12.4735,
    text: 'Bäckerei mit der besten Pizza Bianca und Pizza Rossa auf die Hand.',
    tipp: 'Ideal für ein schnelles Mittagessen im Stehen. Am Tresen zeigen und nach Gewicht bezahlen.',
    preis: '€'
  },
  {
    id: 'francesco', kat: 'essen', name: 'Da Francesco',
    lat: 41.8999, lng: 12.4706,
    text: 'Gemütliche Pizzeria und Trattoria nahe der Piazza Navona mit Tischen auf dem kleinen Platz.',
    tipp: 'Abends beliebt, besser früh kommen.',
    preis: '€€'
  },
  {
    id: 'supplizio', kat: 'essen', name: 'Supplizio',
    lat: 41.8986, lng: 12.4685,
    text: 'Hier gibt es Supplì: frittierte Reisbällchen mit Mozzarella-Kern, ein römischer Snack.',
    tipp: 'Perfekter kleiner Hunger zwischendurch.',
    preis: '€'
  },
  {
    id: 'lirioni', kat: 'essen', name: 'Li Rioni',
    lat: 41.8892, lng: 12.4965,
    text: 'Pizzeria nur wenige Minuten vom Kolosseum, bei Römern beliebt.',
    tipp: 'Gut nach dem Kolosseum-Tag am Abend.',
    preis: '€€'
  },
  {
    id: 'pizzarium', kat: 'essen', name: 'Pizzarium Bonci',
    lat: 41.9072, lng: 12.4462,
    text: 'Berühmte Pizza al taglio (vom Blech) von Gabriele Bonci, nahe den Vatikanischen Museen.',
    tipp: 'Nur Stehplätze und Bänke draußen. Am besten für die Mittagspause am Vatikan-Tag.',
    preis: '€'
  },
  {
    id: 'dafelice', kat: 'essen', name: 'Da Felice (Testaccio)',
    lat: 41.8780, lng: 12.4760,
    text: 'Traditionstrattoria im Viertel Testaccio, bekannt für Cacio e Pepe, die am Tisch gemischt wird.',
    tipp: 'Reservieren. Passt gut nach dem Aventin-Spaziergang.',
    preis: '€€'
  },

  {
    id: 'trimani', kat: 'bar', name: 'Trimani Il Wine Bar',
    lat: 41.9058, lng: 12.4987,
    text: 'Weinbar der ältesten Weinhandlung Roms, nur wenige Minuten vom Hotel. Gute Weine im Glas und warme Gerichte.',
    tipp: 'Perfekt für den Ankunftsabend: kurzer Weg, kein Stress.',
    preis: '€€'
  },
  {
    id: 'trattoriamonti', kat: 'essen', name: 'Trattoria Monti',
    lat: 41.8962, lng: 12.5024,
    text: 'Kleine Familien-Trattoria im Viertel Esquilino, ca. 15 Minuten vom Hotel, mit Küche aus den Marken.',
    tipp: 'Klein und beliebt: unbedingt vorher reservieren.',
    preis: '€€'
  },
  {
    id: 'testaccio', kat: 'markt', name: 'Markt von Testaccio',
    lat: 41.8768, lng: 12.4745,
    text: 'Überdachter Markt der Römer: Obst, Käse, Schinken und kleine Imbissstände mit Leckereien.',
    tipp: 'Mo–Sa ca. 7–15 Uhr. Mittags an einem der Stände essen, z. B. Trapizzino (gefüllte Pizzataschen) oder frische Pasta.',
    preis: '€'
  },
  {
    id: 'freni', kat: 'bar', name: 'Freni e Frizioni',
    lat: 41.8899, lng: 12.4697,
    text: 'Beliebte Aperitivo-Bar in einer alten Werkstatt in Trastevere, ab ca. 18:30 mit Buffet zum Drink.',
    tipp: 'Echtes römisches Aperitivo-Gefühl, vor dem Abendessen.',
    preis: '€'
  },
  {
    id: 'mecenate', kat: 'bar', name: 'Terrazza dei Papi (Mecenate Palace)',
    lat: 41.8970, lng: 12.5000,
    text: 'Dachterrasse eines Hotels nahe dem Hotel, mit Blick auf die Kirche Santa Maria Maggiore. Laut Reiseführern vergleichsweise günstig.',
    tipp: 'Viele Dachterrassen sind im Winter geschlossen. Vorher anrufen oder im Hotel fragen!',
    preis: '€€'
  },

  // ---------- Café & Eis ----------
  {
    id: 'giolitti', kat: 'cafe', name: 'Giolitti',
    lat: 41.9010, lng: 12.4781,
    text: 'Traditionelle Eisdiele seit 1900, ganz nah am Pantheon.',
    tipp: 'Erst an der Kasse bezahlen, dann mit dem Bon an die Theke. Mit "panna" gibt es Sahne obendrauf.',
    preis: '€'
  },
  {
    id: 'santeustachio', kat: 'cafe', espresso: true, name: "Sant'Eustachio Il Caffè",
    lat: 41.8981, lng: 12.4754,
    text: 'Eine der berühmtesten Kaffeebars Roms. Der Espresso kommt schon gesüßt.',
    tipp: 'Wer keinen Zucker will: "senza zucchero" sagen.',
    preis: '€'
  },
  {
    id: 'tazzadoro', kat: 'cafe', espresso: true, name: "Tazza d'Oro",
    lat: 41.8995, lng: 12.4775,
    text: 'Traditionsrösterei am Pantheon.',
    tipp: 'Im Sommer die "Granita di caffè con panna" probieren: Kaffee-Eis mit Sahne.',
    preis: '€'
  },
  {
    id: 'cafferoscioli', kat: 'cafe', espresso: true, name: 'Roscioli Caffè',
    lat: 41.8939, lng: 12.4748,
    text: 'Kleine Kaffeebar der Roscioli-Familie mit hervorragendem Espresso und süßen Teilchen.',
    tipp: 'Am Tresen bestellen und stehend trinken, wie die Römer.',
    preis: '€'
  },
  {
    id: 'brasile', kat: 'cafe', espresso: true, name: 'Antico Caffè del Brasile',
    lat: 41.8960, lng: 12.4920,
    text: 'Traditionsreiche Kaffeerösterei im Viertel Monti (seit 1906), mit Holztheke und viel Charme.',
    tipp: 'Hier soll schon der junge Papst Johannes Paul II. Kaffee gekauft haben.',
    preis: '€'
  },
  {
    id: 'teatro', kat: 'cafe', name: 'Gelateria del Teatro',
    lat: 41.9007, lng: 12.4706,
    text: 'Handgemachtes Eis in einer der schönsten Gassen Roms (Via dei Coronari).',
    tipp: 'Ausgefallene Sorten wie Salbei-Himbeere oder Rosmarin-Honig-Zitrone.',
    preis: '€'
  }
];

/**
 * TAGE – der Tagesplan
 *  Jeder Punkt: { zeit, titel, ort (id aus ORTE, optional), text, art }
 *  art: 'weg' (unterwegs), 'essen', 'pause', 'programm' (Standard)
 *
 *  ort: 'hotel' verweist auf das Hotel aus REISE.hotel.
 *  Reihenfolge mit Absicht: Vatikan am Dienstag, weil der Petersdom mittwochs
 *  vormittags wegen der Papst-Audienz oft geschlossen ist.
 */
export const TAGE = [
  {
    titel: 'Ankommen in Rom',
    motto: 'Landen, einchecken, und der erste Wein auf Rom!',
    punkte: [
      { zeit: '16:15', titel: 'Abflug in Dortmund', art: 'weg', text: 'Parkticket fürs Auto gut einstecken. Buon viaggio!' },
      { zeit: '18:25', titel: 'Landung in Rom-Fiumicino', art: 'weg', text: 'Den Schildern „Treni / Trains“ folgen zum Leonardo Express (ca. 32 Min. bis Termini). Oder Taxi zum Festpreis.' },
      { zeit: 'ca. 20:00', titel: 'Check-in im Hotel', ort: 'hotel', text: 'Von Termini 5–7 Minuten zu Fuß. Koffer abstellen, kurz frisch machen.' },
      { zeit: '20:30', titel: 'Erster Abend', ort: 'trimani', art: 'essen', text: 'Ein Glas Wein und etwas Warmes, ganz in der Nähe.' }
    ]
  },
  {
    titel: 'Vatikan & Altstadt',
    motto: 'Kuppeln, Kunst, Gassen und der erste echte Espresso.',
    punkte: [
      { zeit: '07:30', titel: 'Frühstück', art: 'pause', text: 'Gut stärken, heute wird viel gelaufen.' },
      { zeit: '08:15', titel: 'Mit der Metro zum Vatikan', art: 'weg', text: 'Metro A ab Termini Richtung Battistini bis „Ottaviano“ (ca. 15 Min.). Bezahlen einfach kontaktlos mit der Bankkarte am Drehkreuz.' },
      { zeit: '08:45', titel: 'Petersplatz & Petersdom', ort: 'petersdom', text: 'Morgens ist es am ruhigsten. Wer mag: hinauf auf die Kuppel!' },
      { zeit: '10:30', titel: 'Vatikanische Museen', ort: 'vatikanmuseen', text: 'Mit Online-Ticket (oder Führung). Höhepunkt: Sixtinische Kapelle.' },
      { zeit: '13:30', titel: 'Pizza-Pause', ort: 'pizzarium', art: 'essen', text: 'Pizza vom Blech, nach Gewicht.' },
      { zeit: '14:30', titel: 'Engelsbrücke & Engelsburg', ort: 'engelsburg', text: 'Über den Tiber in die Altstadt.' },
      { zeit: '15:00', titel: 'Bummel durch die Via dei Coronari', ort: 'teatro', text: 'Eine der schönsten Gassen Roms, mit Antiquitätenläden und Eis.' },
      { zeit: '15:30', titel: 'Piazza Navona', ort: 'navona', text: 'Berninis Vierströmebrunnen bewundern.' },
      { zeit: '16:00', titel: 'Espresso!', ort: 'santeustachio', art: 'pause', text: 'Mamas Wunsch: ein richtig guter Espresso in einem schönen Café. ☕' },
      { zeit: '16:20', titel: 'Pantheon', ort: 'pantheon', text: 'Unter der fast 1900 Jahre alten Kuppel stehen.' },
      { zeit: '16:50', titel: 'Trevi-Brunnen', ort: 'trevi', text: 'Münze werfen, damit ihr wiederkommt. In der Dämmerung wird er beleuchtet.' },
      { zeit: '17:10', titel: 'Sonnenuntergang auf dem Pincio', ort: 'pincio', text: 'Über die Spanische Treppe hinauf. Die Sonne geht Anfang Februar gegen 17:25 Uhr unter.' },
      { zeit: '18:15', titel: 'Zurück zum Hotel', art: 'weg', text: 'Metro A ab „Spagna“ bis Termini (2 Stationen) oder Taxi. Kurz die Füße hochlegen.' },
      { zeit: '19:45', titel: 'Abendessen', ort: 'trattoriamonti', art: 'essen', text: 'Urige Trattoria, ca. 15 Min. zu Fuß vom Hotel (reserviert?).' }
    ]
  },
  {
    titel: 'Antikes Rom, Markt & Trastevere',
    motto: 'Kolosseum, ein römischer Markt und ein Abend im gemütlichsten Viertel.',
    punkte: [
      { zeit: '07:30', titel: 'Frühstück', art: 'pause', text: 'Heute wird es ein langer, schöner Tag zu Fuß.' },
      { zeit: '08:15', titel: 'Santa Maria Maggiore', ort: 'smaggiore', text: 'Goldmosaiken auf dem Weg, um diese Zeit fast menschenleer.' },
      { zeit: '08:40', titel: 'Durch das Viertel Monti', ort: 'brasile', art: 'pause', text: 'Ein Morgen-Espresso in der alten Rösterei.' },
      { zeit: '09:15', titel: 'Kolosseum', ort: 'kolosseum', text: 'Mit Zeitfenster-Ticket rein. Ausweis mitnehmen!' },
      { zeit: '10:45', titel: 'Forum Romanum & Palatin', ort: 'forum', text: 'Durch die Ruinen spazieren, oben auf dem Palatin die Aussicht genießen.' },
      { zeit: '12:30', titel: 'Aussicht vom Kapitol', ort: 'kapitol', text: 'Die kostenlose Terrasse hinter dem Rathaus.' },
      { zeit: '13:00', titel: 'Mund der Wahrheit', ort: 'bocca', text: 'Das Hand-Foto!' },
      { zeit: '13:20', titel: 'Orangengarten & Schlüsselloch', ort: 'orangengarten', text: 'Hinauf auf den Aventin: Aussicht genießen, dann durchs Schlüsselloch schauen.' },
      { zeit: '14:00', titel: 'Mittagessen auf dem Markt', ort: 'testaccio', art: 'essen', text: 'Durch die Stände bummeln und an einem Imbiss essen (Stände schließen gegen 15 Uhr).' },
      { zeit: '15:15', titel: 'Über den Tiber nach Trastevere', ort: 'trastevere', art: 'weg', text: 'Über die Ponte Sublicio, dann durch die Gassen zur Kirche Santa Maria in Trastevere.' },
      { zeit: '16:30', titel: 'Sonnenuntergang am Gianicolo', ort: 'gianicolo', text: 'Ein schöner Anstieg, oben der weiteste Blick über Rom.' },
      { zeit: '18:30', titel: 'Aperitivo', ort: 'freni', art: 'pause', text: 'Ein Spritz mit Häppchen, wie die Römer.' },
      { zeit: '19:45', titel: 'Abendessen', ort: 'daenzo', art: 'essen', text: 'Römische Küche: Cacio e Pepe oder Carbonara. Keine Reservierung, evtl. kurz anstehen.' },
      { zeit: '21:30', titel: 'Zurück zum Hotel', art: 'weg', text: 'Bus H fährt von der Viale di Trastevere direkt bis Termini (ca. 25 Min.), oder Taxi.' }
    ]
  },
  {
    titel: 'Arrivederci, Roma!',
    motto: 'Ein letzter Spaziergang, ein letzter Espresso, und ab nach Hause.',
    punkte: [
      { zeit: '07:30', titel: 'Frühstück & Koffer packen', art: 'pause', text: 'Koffer schon mal fertig machen. Ladekabel nicht vergessen!' },
      { zeit: '08:15', titel: 'Abschiedsrunde: Piazza della Repubblica', ort: 'repubblica', text: 'Der Najadenbrunnen und die Kirche Santa Maria degli Angeli, die Michelangelo in alte römische Thermen gebaut hat. Nur 10 Minuten vom Hotel.' },
      { zeit: '09:00', titel: 'Der letzte Espresso', art: 'pause', text: 'In einer Bar in der Nähe, am Tresen, wie echte Römer. ☕' },
      { zeit: '09:45', titel: 'Check-out', ort: 'hotel', text: 'Zimmerschlüssel abgeben, Kurtaxe bezahlen (falls noch offen).' },
      { zeit: '10:15', titel: 'Leonardo Express zum Flughafen', art: 'weg', text: 'Ab Roma Termini (meist Gleis 23/24), ca. 32 Min. Ticket am Automaten. Spätestens um 11:15 Uhr am Flughafen sein.' },
      { zeit: '13:25', titel: 'Abflug nach Dortmund', art: 'weg', text: 'Ankunft 15:40 Uhr. Dann Auto holen (Parkticket!) und ab nach Hause. Bentornati! 💛' }
    ]
  }
];

/**
 * PACKLISTE – Vorschlag. In der App kann Mama abhaken und eigene Sachen ergänzen.
 */
export const PACKLISTE = [
  { gruppe: 'Wichtig', emoji: '🪪', sachen: [
    'Personalausweise', 'Bordkarten (auch auf dem Handy)', 'Bankkarte & etwas Bargeld',
    'Krankenkassenkarte (EHIC, die blaue Rückseite)', 'Hotelbestätigung', 'Tickets Kolosseum & Vatikan',
    'Autoschlüssel & Parkticket'
  ]},
  { gruppe: 'Kleidung (Februar: ca. 13 °C, abends kühl)', emoji: '🧥', sachen: [
    'Bequeme, eingelaufene Schuhe', 'Warme Jacke', 'Schal & Mütze', 'Pullover oder Strickjacke zum Drüberziehen',
    'Hose oder Rock über die Knie (Kirchen!)', 'Schlafsachen', 'Unterwäsche & Socken', 'Etwas Schickes fürs Abendessen'
  ]},
  { gruppe: 'Kulturbeutel', emoji: '🧴', sachen: [
    'Zahnbürste & Zahnpasta', 'Medikamente (für 1–2 Tage extra)', 'Blasenpflaster',
    'Brille / Sonnenbrille', 'Handcreme & Lippenpflege', 'Flüssigkeiten im Handgepäck max. 100 ml im Beutel'
  ]},
  { gruppe: 'Technik', emoji: '🔌', sachen: [
    'Handys', 'Ladekabel', 'Powerbank (nur ins Handgepäck)'
  ]},
  { gruppe: 'Für unterwegs', emoji: '🎒', sachen: [
    'Kleiner Rucksack oder Umhängetasche mit Reißverschluss', 'Trinkflasche (Trinkbrunnen in ganz Rom!)',
    'Kleiner Regenschirm', 'Taschentücher', 'Münzen für den Trevi-Brunnen'
  ]}
];

/**
 * VORBEREITUNG – To-dos vor der Reise (Liste zum Abhaken)
 */
export const VORBEREITUNG = [
  'Kolosseum-Tickets buchen (Mi 3.2., ca. 9:15 Uhr) – offiziell auf ticketing.colosseo.it',
  'Vatikanische Museen buchen (Di 2.2., ca. 10:30 Uhr) – auf museivaticani.va, gern mit Führung',
  'Trattoria Monti für Di 2.2., 19:45 Uhr reservieren',
  'Parkplatz am Flughafen Dortmund buchen',
  'Online einchecken (ca. 24–48 Std. vorher)',
  'Personalausweise: noch gültig?',
  'Etwas Euro-Bargeld besorgen',
  'Diese App auf Mamas Handy auf den Startbildschirm legen',
  'Einmal alle Seiten der App öffnen (dann geht sie auch offline)'
];

/**
 * SPRACHE – Italienisch für unterwegs. `aus` ist die Aussprache-Hilfe.
 */
export const SPRACHE = [
  { gruppe: 'Grundlagen', saetze: [
    { de: 'Guten Morgen / Guten Tag', it: 'Buongiorno', aus: 'bwon-dschor-no' },
    { de: 'Guten Abend', it: 'Buonasera', aus: 'bwo-na-se-ra' },
    { de: 'Bitte', it: 'Per favore', aus: 'per fa-wo-re' },
    { de: 'Danke (schön)', it: 'Grazie (mille)', aus: 'gra-tsie (mil-le)' },
    { de: 'Entschuldigung', it: 'Mi scusi', aus: 'mi sku-si' },
    { de: 'Ich spreche kein Italienisch', it: 'Non parlo italiano', aus: 'non par-lo i-ta-lja-no' },
    { de: 'Sprechen Sie Deutsch / Englisch?', it: 'Parla tedesco / inglese?', aus: 'par-la te-des-ko / in-gle-se' }
  ]},
  { gruppe: 'Im Restaurant', saetze: [
    { de: 'Einen Tisch für zwei, bitte', it: 'Un tavolo per due, per favore', aus: 'un ta-wo-lo per du-e' },
    { de: 'Die Speisekarte, bitte', it: 'Il menù, per favore', aus: 'il me-nu' },
    { de: 'Die Rechnung, bitte', it: 'Il conto, per favore', aus: 'il kon-to' },
    { de: 'Ein Glas Rotwein / Weißwein', it: 'Un bicchiere di vino rosso / bianco', aus: 'un bik-kje-re di wi-no ros-so / bjan-ko' },
    { de: 'Wasser still / mit Kohlensäure', it: 'Acqua naturale / frizzante', aus: 'ak-kwa na-tu-ra-le / frit-tsan-te' },
    { de: 'Es war köstlich!', it: 'Era buonissimo!', aus: 'e-ra bwo-nis-si-mo' },
    { de: 'Ich bin allergisch gegen … (Mann / Frau)', it: 'Sono allergico / allergica a …', aus: 'so-no al-ler-dschi-ko / -ka a' }
  ]},
  { gruppe: 'Unterwegs', saetze: [
    { de: 'Wo ist …?', it: 'Dov\'è …?', aus: 'do-we' },
    { de: 'Wo ist die Toilette?', it: 'Dov\'è il bagno?', aus: 'do-we il ban-jo' },
    { de: 'Wie viel kostet das?', it: 'Quanto costa?', aus: 'kwan-to kos-ta' },
    { de: 'Bringen Sie uns bitte zu dieser Adresse', it: 'Ci porti a questo indirizzo, per favore', aus: 'tschi por-ti a kwes-to in-di-rit-tso' },
    { de: 'Wir haben uns verlaufen', it: 'Ci siamo persi', aus: 'tschi sja-mo per-si' }
  ]},
  { gruppe: 'Im Notfall', saetze: [
    { de: 'Hilfe!', it: 'Aiuto!', aus: 'a-ju-to' },
    { de: 'Ich brauche einen Arzt', it: 'Ho bisogno di un medico', aus: 'o bi-son-jo di un me-di-ko' },
    { de: 'Rufen Sie bitte einen Krankenwagen', it: 'Chiami un\'ambulanza, per favore', aus: 'kja-mi un am-bu-lan-tsa' },
    { de: 'Meine Tasche wurde gestohlen', it: 'Mi hanno rubato la borsa', aus: 'mi an-no ru-ba-to la bor-sa' }
  ]}
];

/**
 * WISSEN – "Gut zu wissen"
 */
export const WISSEN = [
  { emoji: '🧣', titel: 'Rom im Februar', text: 'Tagsüber ca. 12–14 °C, abends 4–6 °C, um 17:30 Uhr wird es dunkel. Dafür ist es viel leerer als im Sommer!' },
  { emoji: '🚇', titel: 'Metro & Bus', text: 'Einfach die Bankkarte (oder das Handy) kontaktlos ans Drehkreuz oder an den Automaten im Bus halten. Eine Fahrt kostet ca. 1,50 €. Bus H fährt von Trastevere direkt zu Termini.' },
  { emoji: '⛲', titel: 'Kostenloses Trinkwasser', text: 'Überall in Rom stehen kleine Trinkbrunnen ("Nasoni"). Das Wasser ist frisch und trinkbar. Einfach die Flasche auffüllen.' },
  { emoji: '⛪', titel: 'Kirchen-Kleiderordnung', text: 'In Kirchen, vor allem im Petersdom, müssen Schultern und Knie bedeckt sein. Ein Tuch in der Tasche hilft.' },
  { emoji: '☕', titel: 'Kaffee wie die Römer', text: 'Am Tresen ("al banco") ist der Kaffee viel günstiger als am Tisch. Cappuccino trinkt man nur bis mittags.' },
  { emoji: '🧾', titel: 'Coperto & Trinkgeld', text: 'Im Restaurant steht oft "Coperto" (Gedeck, 2–3 € pro Person) auf der Rechnung. Das ist normal. Trinkgeld ist kein Muss, aufrunden freut aber.' },
  { emoji: '👜', titel: 'Vorsicht Taschendiebe', text: 'Besonders in der Metro, am Trevi-Brunnen und rund ums Kolosseum. Tasche vorne tragen, Handy nicht in die Gesäßtasche.' },
  { emoji: '🚶‍♀️', titel: 'Rom ist zu Fuß', text: 'Die Altstadt ist am schönsten zu Fuß. Für weite Wege: Taxi (nur weiße offizielle Taxis) oder kontaktlos mit der Bankkarte in Bus und Metro bezahlen.' },
  { emoji: '🏨', titel: 'Kurtaxe', text: 'Im Hotel wird pro Person und Nacht eine Kurtaxe fällig, meist bar oder per Karte beim Check-out.' },
  { emoji: '🕐', titel: 'Essenszeiten', text: 'Mittagessen ca. 12:30–15 Uhr, Abendessen ab ca. 19:30 Uhr. Viele Restaurants haben nachmittags geschlossen.' }
];

/**
 * NOTFALL – wichtige Nummern (bitte vor der Reise prüfen)
 */
export const NOTFALL = [
  { name: 'Euro-Notruf (Polizei, Feuerwehr, Rettung)', tel: '112' },
  { name: 'Sperr-Notruf für Bankkarten (aus dem Ausland)', tel: '+49 116 116' },
  { name: 'Deutsche Botschaft Rom', tel: '+39 06 492131', info: 'Via San Martino della Battaglia 4' }
];
