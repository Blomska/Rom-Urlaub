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
  untertitel: 'Euer Wochenende in der Ewigen Stadt',
  // Begrüßung oben: "Ciao, ihr zwei!" – die App spricht beide an (Mama & Papa)
  anrede: 'ihr zwei',
  // Kleine Widmung auf der Startseite (leer lassen = keine)
  widmung: 'Ein Geschenk von Papa für Mama 💛',

  // Reisedaten im Format 'JJJJ-MM-TT'. Solange null: App zeigt "Tag 1, 2, 3" ohne Datum.
  start: null,          // z. B. '2027-04-16'
  ende: null,           // z. B. '2027-04-18'

  // Unterkunft – solange name leer ist, zeigt die App einen Hinweis.
  hotel: {
    name: '',                       // z. B. 'Hotel Santa Maria'
    adresse: '',                    // z. B. 'Vicolo del Piede 2, 00153 Roma'
    telefon: '',                    // z. B. '+39 06 5894626'
    lat: null, lng: null,           // Koordinaten fürs "Zurück zum Hotel"
    checkin: '', checkout: '',      // z. B. 'ab 14 Uhr', 'bis 11 Uhr'
    notiz: ''
  },

  // Anreise (alles optional, wird auf "Heute" angezeigt)
  anreise: {
    hin: '',        // z. B. 'Fr 16.04. · 07:10 DUS → FCO · LH 1234'
    zurueck: '',    // z. B. 'So 18.04. · 19:30 FCO → DUS'
    flughafenTransfer: 'Vom Flughafen Fiumicino: Leonardo Express bis Roma Termini (ca. 32 Min.) oder Taxi zum Festpreis in die Altstadt (ca. 55–60 €, vorher fragen). Stand: bitte vor der Reise prüfen.'
  },

  // Wer ist mit dabei / wen anrufen? (tel im internationalen Format)
  kontakte: [
    // { name: 'Kai', tel: '+49 170 0000000' },
  ],

  // Für das Wetter auf der Startseite
  wetterOrt: { lat: 41.8986, lng: 12.4769 },
  zeitzone: 'Europe/Rome'
};

/**
 * Kategorien für Karte und Filter.
 */
export const KATEGORIEN = {
  sehenswert: { name: 'Sehenswert', emoji: '🏛️', farbe: '#B5482F' },
  essen:      { name: 'Essen',      emoji: '🍝', farbe: '#4E6B3A' },
  cafe:       { name: 'Café & Eis', emoji: '🍨', farbe: '#C98A1B' },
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
    id: 'campo', kat: 'sehenswert', name: "Campo de' Fiori",
    lat: 41.8956, lng: 12.4722,
    text: 'Bunter Markt am Vormittag (Mo–Sa), abends ein lebendiger Treffpunkt.',
    tipp: 'Morgens über den Markt schlendern und Obst oder Gewürze als Mitbringsel kaufen.',
    preis: 'kostenlos'
  },
  {
    id: 'petersdom', kat: 'sehenswert', name: 'Petersdom & Petersplatz',
    lat: 41.9022, lng: 12.4539,
    text: 'Die größte Kirche der Christenheit, mit Michelangelos Pietà und der riesigen Kuppel.',
    tipp: 'Schultern und Knie müssen bedeckt sein, sonst kein Einlass. Früh kommen (vor 8:30), dann ist die Schlange kurz. Kuppel-Aufstieg mit Aufzug ein Stück weit möglich.',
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

  // ---------- Café & Eis ----------
  {
    id: 'giolitti', kat: 'cafe', name: 'Giolitti',
    lat: 41.9010, lng: 12.4781,
    text: 'Traditionelle Eisdiele seit 1900, ganz nah am Pantheon.',
    tipp: 'Erst an der Kasse bezahlen, dann mit dem Bon an die Theke. Mit "panna" gibt es Sahne obendrauf.',
    preis: '€'
  },
  {
    id: 'santeustachio', kat: 'cafe', name: "Sant'Eustachio Il Caffè",
    lat: 41.8981, lng: 12.4754,
    text: 'Eine der berühmtesten Kaffeebars Roms. Der Espresso kommt schon gesüßt.',
    tipp: 'Wer keinen Zucker will: "senza zucchero" sagen.',
    preis: '€'
  },
  {
    id: 'tazzadoro', kat: 'cafe', name: "Tazza d'Oro",
    lat: 41.8995, lng: 12.4775,
    text: 'Traditionsrösterei am Pantheon.',
    tipp: 'Im Sommer die "Granita di caffè con panna" probieren: Kaffee-Eis mit Sahne.',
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
 *  Reihenfolge mit Absicht: Vatikan am 2. Tag, weil die Vatikanischen Museen
 *  sonntags meist geschlossen sind (außer letzter Sonntag im Monat).
 */
export const TAGE = [
  {
    titel: 'Ankommen & Altstadt',
    motto: 'Erst mal ankommen, dann das schönste Rom zu Fuß.',
    punkte: [
      { zeit: 'Vormittag', titel: 'Anreise & Hotel', art: 'weg', text: 'Ankommen, Koffer ins Hotel bringen, kurz frisch machen.' },
      { zeit: '13:00', titel: 'Pizza auf die Hand', ort: 'forno', art: 'essen', text: 'Ein Stück Pizza Bianca zur Stärkung.' },
      { zeit: '14:00', titel: "Bummel über den Campo de' Fiori", ort: 'campo', text: 'Der bunte Markt und die Gassen drumherum.' },
      { zeit: '15:00', titel: 'Piazza Navona', ort: 'navona', text: 'Brunnen bewundern, Straßenkünstlern zuschauen.' },
      { zeit: '16:00', titel: 'Pantheon', ort: 'pantheon', text: 'Unter der berühmten Kuppel stehen.' },
      { zeit: '16:45', titel: 'Eis-Pause', ort: 'giolitti', art: 'pause', text: 'Das erste echte italienische Eis!' },
      { zeit: '18:00', titel: 'Trevi-Brunnen', ort: 'trevi', text: 'Münze werfen, damit ihr wiederkommt.' },
      { zeit: '18:45', titel: 'Spanische Treppe', ort: 'spanischetreppe', text: 'Abendstimmung von oben genießen.' },
      { zeit: '20:00', titel: 'Abendessen', ort: 'francesco', art: 'essen', text: 'Pizza oder Pasta auf dem kleinen Platz.' }
    ]
  },
  {
    titel: 'Vatikan & Trastevere',
    motto: 'Kunst, Kuppeln und ein Abend im gemütlichsten Viertel.',
    punkte: [
      { zeit: '08:00', titel: 'Petersdom', ort: 'petersdom', text: 'Früh da sein, Schultern und Knie bedeckt!' },
      { zeit: '10:00', titel: 'Vatikanische Museen', ort: 'vatikanmuseen', text: 'Mit Online-Ticket. Höhepunkt: Sixtinische Kapelle.' },
      { zeit: '13:00', titel: 'Pizza-Pause', ort: 'pizzarium', art: 'essen', text: 'Pizza vom Blech.' },
      { zeit: '14:30', titel: 'Engelsbrücke & Engelsburg', ort: 'engelsburg', text: 'Über den Tiber zurück in die Altstadt.' },
      { zeit: '15:30', titel: 'Eis in der Via dei Coronari', ort: 'teatro', art: 'pause', text: 'Durch eine der schönsten Gassen Roms bummeln.' },
      { zeit: '16:30', titel: 'Spaziergang auf den Gianicolo', ort: 'gianicolo', text: 'Ein schöner Anstieg durch Trastevere hinauf, oben wartet der beste Blick über Rom, am schönsten zum Sonnenuntergang.' },
      { zeit: '18:30', titel: 'Abend in Trastevere', ort: 'trastevere', text: 'Wieder hinunter und durch die Gassen schlendern, Santa Maria in Trastevere anschauen.' },
      { zeit: '19:30', titel: 'Abendessen', ort: 'daenzo', art: 'essen', text: 'Römische Küche in der Trattoria.' }
    ]
  },
  {
    titel: 'Das antike Rom & Abschied',
    motto: 'Auf den Spuren von Caesar und ein letzter Blick über die Stadt.',
    punkte: [
      { zeit: '09:00', titel: 'Kolosseum', ort: 'kolosseum', text: 'Mit Zeitfenster-Ticket rein. Ausweis mitnehmen!' },
      { zeit: '10:45', titel: 'Forum Romanum & Palatin', ort: 'forum', text: 'Durch die Ruinen spazieren, oben auf dem Palatin die Aussicht genießen.' },
      { zeit: '12:30', titel: 'Aussicht vom Kapitol', ort: 'kapitol', text: 'Die kostenlose Terrasse hinter dem Rathaus.' },
      { zeit: '13:00', titel: 'Mund der Wahrheit', ort: 'bocca', text: 'Das Hand-Foto!' },
      { zeit: '13:30', titel: 'Orangengarten & Schlüsselloch', ort: 'orangengarten', art: 'pause', text: 'Auf der Bank ausruhen, dann durchs Schlüsselloch schauen.' },
      { zeit: '14:15', titel: 'Abschieds-Mittagessen', ort: 'dafelice', art: 'essen', text: 'Cacio e Pepe, am Tisch gemischt (reserviert?).' },
      { zeit: 'Abend', titel: 'Heimreise', art: 'weg', text: 'Koffer holen und zum Flughafen. Arrivederci, Roma!' }
    ]
  }
];

/**
 * PACKLISTE – Vorschlag. In der App kann Mama abhaken und eigene Sachen ergänzen.
 */
export const PACKLISTE = [
  { gruppe: 'Wichtig', emoji: '🪪', sachen: [
    'Personalausweis', 'Flug- bzw. Zugtickets (auch auf dem Handy)', 'Bankkarte & etwas Bargeld',
    'Krankenkassenkarte (EHIC, die blaue Rückseite)', 'Hotelbestätigung', 'Tickets Kolosseum & Vatikan'
  ]},
  { gruppe: 'Kleidung', emoji: '👗', sachen: [
    'Bequeme, eingelaufene Schuhe', 'Tuch oder Jacke für Schultern (Kirchen!)', 'Hose oder Rock über die Knie',
    'Leichte Regenjacke', 'Schlafsachen', 'Unterwäsche & Socken für 3 Tage', 'Etwas Schickes fürs Abendessen'
  ]},
  { gruppe: 'Kulturbeutel', emoji: '🧴', sachen: [
    'Zahnbürste & Zahnpasta', 'Medikamente (für 1–2 Tage extra)', 'Sonnencreme', 'Blasenpflaster',
    'Brille / Ersatzbrille', 'Flüssigkeiten im Handgepäck max. 100 ml im Beutel'
  ]},
  { gruppe: 'Technik', emoji: '🔌', sachen: [
    'Handy', 'Ladekabel', 'Powerbank (nur ins Handgepäck)', 'Kopfhörer'
  ]},
  { gruppe: 'Für unterwegs', emoji: '🎒', sachen: [
    'Kleiner Rucksack oder Umhängetasche mit Reißverschluss', 'Trinkflasche (Trinkbrunnen in ganz Rom!)',
    'Sonnenbrille & Sonnenhut', 'Taschentücher', 'Kleiner Regenschirm', 'Münzen für den Trevi-Brunnen'
  ]}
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
