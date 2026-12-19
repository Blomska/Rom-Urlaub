/**
 * app.js – Rom-Reise-App
 * ------------------------------------------------------------------
 * Reines JavaScript ohne Build-Schritt. Inhalte kommen aus daten/reise.js.
 * Alles, was Mama in der App ändert (Abhaken, Packliste, Tagebuch,
 * Favoriten, Schriftgröße), wird im Browser gespeichert (localStorage).
 *
 * Seiten (über die Adresse nach dem #):
 *   #heute  #plan/1  #karte/kolosseum  #orte/essen  #koffer
 *   #sprache  #wissen  #hilfe  #tagebuch  #einstellungen
 * ------------------------------------------------------------------
 */

import { REISE, KATEGORIEN, ORTE, TAGE, PACKLISTE, VORBEREITUNG, SPRACHE, WISSEN, NOTFALL } from './daten/reise.js';
import { fotosVonTag, fotoSpeichern, fotoLoeschen, fotoVerkleinern } from './fotos.js';

const APP_VERSION = '0.4.2';
const $ = (sel, root = document) => root.querySelector(sel);
const inhalt = $('#inhalt');
const ortById = Object.fromEntries(ORTE.map((o) => [o.id, o]));

/* ================================================================
   Speicher (localStorage, mit Schutz falls der Browser blockiert)
   ================================================================ */
const speicher = {
  lesen(key, standard) {
    try {
      const wert = localStorage.getItem('rom:' + key);
      return wert === null ? standard : JSON.parse(wert);
    } catch { return standard; }
  },
  schreiben(key, wert) {
    try { localStorage.setItem('rom:' + key, JSON.stringify(wert)); } catch { /* voll oder gesperrt */ }
  },
  loeschenAlles() {
    try {
      Object.keys(localStorage).filter((k) => k.startsWith('rom:')).forEach((k) => localStorage.removeItem(k));
    } catch { /* egal */ }
  }
};

/* ================================================================
   Hilfsfunktionen
   ================================================================ */

/** HTML-sicher machen (für alles, was in Templates landet). */
function h(text) {
  return String(text ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function meldung(text) {
  const el = $('#meldung');
  el.textContent = text;
  el.hidden = false;
  clearTimeout(meldung.t);
  meldung.t = setTimeout(() => { el.hidden = true; }, 2600);
}

/** 'JJJJ-MM-TT' → Date um Mitternacht (lokal). */
function datum(str) {
  if (!str) return null;
  const [j, m, t] = str.split('-').map(Number);
  return new Date(j, m - 1, t);
}
const heuteMitternacht = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const tageZwischen = (a, b) => Math.round((b - a) / 86400000);

function tagDatum(index) {
  const start = datum(REISE.start);
  if (!start) return null;
  const d = new Date(start);
  d.setDate(d.getDate() + index);
  return d;
}
function tagName(index, lang = false) {
  const d = tagDatum(index);
  if (!d) return `Tag ${index + 1}`;
  return d.toLocaleDateString('de-DE', lang
    ? { weekday: 'long', day: 'numeric', month: 'long' }
    : { weekday: 'short', day: 'numeric', month: 'numeric' });
}

/** Welcher Reisetag ist heute? -1 = vorher, TAGE.length = danach, null = kein Datum. */
function reiseStatus() {
  const start = datum(REISE.start);
  if (!start) return { phase: 'ohneDatum' };
  const diff = tageZwischen(start, heuteMitternacht());
  if (diff < 0) return { phase: 'vorher', nochTage: -diff };
  if (diff >= TAGE.length) return { phase: 'danach' };
  return { phase: 'unterwegs', tag: diff };
}

/** Luftlinie in Metern. */
function distanz(a, b) {
  const R = 6371000, rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}
/** Gehzeit grob geschätzt: Luftlinie × 1,3 (Umwege), 4,5 km/h (beide sind gut zu Fuß). */
function gehzeit(meter) {
  const min = Math.max(1, Math.round((meter * 1.3) / (4500 / 60)));
  return min < 60 ? `${min} Min.` : `${Math.floor(min / 60)} Std. ${min % 60} Min.`;
}
function entfernungText(meter) {
  return meter < 1000 ? `${Math.round(meter / 10) * 10} m` : `${(meter / 1000).toFixed(1).replace('.', ',')} km`;
}

const mapsSuche = (ort) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${ort.name}, Roma`)}`;
const mapsWeg = (ort) => `https://www.google.com/maps/dir/?api=1&destination=${ort.lat},${ort.lng}&travelmode=walking`;

const hatHotel = () => Boolean(REISE.hotel?.name);
const hotelOrt = () => (hatHotel() && REISE.hotel.lat != null)
  ? { id: 'hotel', kat: 'hotel', name: REISE.hotel.name, lat: REISE.hotel.lat, lng: REISE.hotel.lng, text: REISE.hotel.adresse, tipp: REISE.hotel.notiz }
  : null;
if (hotelOrt()) ortById.hotel = hotelOrt();

/* ---------- Standort (nur auf Knopfdruck, mit Erklärung) ---------- */
let position = null;
function standortHolen() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) { reject(new Error('Dieses Handy kann den Standort nicht bestimmen.')); return; }
    navigator.geolocation.getCurrentPosition(
      (p) => { position = { lat: p.coords.latitude, lng: p.coords.longitude }; resolve(position); },
      () => reject(new Error('Standort nicht verfügbar. Bitte in den Handy-Einstellungen erlauben.')),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }
    );
  });
}

/* ================================================================
   Schriftgröße
   ================================================================ */
const SCHRIFTEN = [
  { id: 'normal', name: 'Normal' },
  { id: 'gross', name: 'Groß' },
  { id: 'sehrgross', name: 'Sehr groß' }
];
function schriftAnwenden() {
  document.documentElement.dataset.schrift = speicher.lesen('schrift', 'gross');
}

/* ================================================================
   Kopfzeile
   ================================================================ */
function begruessung() {
  const std = new Date().getHours();
  if (std < 11) return 'Buongiorno';
  if (std < 18) return 'Ciao';
  return 'Buonasera';
}
function kopfAktualisieren(seite) {
  $('#kopf-gruss').textContent = `${begruessung()}, ${REISE.anrede}!`;
  const titel = {
    heute: REISE.titel, plan: 'Unser Plan', karte: 'Karte', orte: 'Schöne Orte', koffer: 'Eure Listen',
    sprache: 'Italienisch', wissen: 'Gut zu wissen', hilfe: 'Hilfe & Notfall', tagebuch: 'Reisetagebuch',
    einstellungen: 'Einstellungen'
  }[seite] || REISE.titel;
  $('#kopf-titel').textContent = titel;
  $('#kopf-unter').textContent = seite === 'heute' ? REISE.untertitel : '';
  document.title = `${titel} – Rom`;
}

/* ================================================================
   Seite: HEUTE
   ================================================================ */
const KACHELN = [
  { href: '#sprache', emoji: '🗣️', text: 'Italienisch' },
  { href: '#hilfe', emoji: '🆘', text: 'Hilfe & Notfall' },
  { href: '#wissen', emoji: '💡', text: 'Gut zu wissen' },
  { href: '#tagebuch', emoji: '📔', text: 'Tagebuch' },
  { href: '#muenze', emoji: '🪙', text: 'Münze werfen' },
  { href: '#einstellungen', emoji: '⚙️', text: 'Einstellungen' }
];

function seiteHeute() {
  const status = reiseStatus();
  let hero = '';

  if (status.phase === 'vorher') {
    hero = `
      <div class="karte-box karte-box--hero">
        <p class="gross-zahl">${status.nochTage}</p>
        <p class="hero-text">${status.nochTage === 1 ? 'Morgen geht es los!' : 'Tage bis Rom'}</p>
        <p class="klein">Los geht's am ${h(tagName(0, true))}</p>
      </div>`;
  } else if (status.phase === 'unterwegs') {
    const tag = TAGE[status.tag];
    const naechster = naechsterPunkt(status.tag);
    hero = `
      <div class="karte-box karte-box--hero">
        <p class="hero-oben">Tag ${status.tag + 1} von ${TAGE.length}</p>
        <p class="hero-text">${h(tag.titel)}</p>
        <p class="klein">${h(tag.motto)}</p>
      </div>
      ${naechster ? `
      <h2 class="abschnitt">Als Nächstes</h2>
      ${punktKarte(status.tag, naechster.index, naechster.punkt, null)}` : ''}
      <a class="knopf knopf--voll" href="#plan/${status.tag + 1}">Ganzen Tag ansehen</a>`;
  } else if (status.phase === 'danach') {
    hero = `
      <div class="karte-box karte-box--hero">
        <p class="hero-text">Schön war's! 💛</p>
        <p class="klein">Im Tagebuch stehen eure Erinnerungen.</p>
        <a class="knopf knopf--voll" href="#tagebuch">📔 Tagebuch öffnen</a>
      </div>`;
  } else {
    hero = `
      <div class="karte-box karte-box--hero">
        <p class="hero-oben">${TAGE.length} Tage</p>
        <p class="hero-text">Rom, wir kommen!</p>
        <p class="klein">Sobald das Reisedatum feststeht, zählt hier ein Countdown die Tage.</p>
      </div>`;
  }

  if (REISE.widmung && status.phase !== 'danach') {
    hero = hero.replace('</div>', `<p class="widmung">${h(REISE.widmung)}</p></div>`);
  }

  // Geburtstag 🎂
  const gb = REISE.geburtstag;
  const jetzt = new Date();
  const heuteMMTT = `${String(jetzt.getMonth() + 1).padStart(2, '0')}-${String(jetzt.getDate()).padStart(2, '0')}`;
  if (gb?.datum && gb.datum.slice(-5) === heuteMMTT) {
    hero = `
      <div class="karte-box karte-box--geburtstag">
        <p class="geburtstag-emoji" aria-hidden="true">🎂🥂🎉</p>
        <p class="hero-text">Tanti auguri, ${h(gb.name)}!</p>
        <p>${status.phase === 'unterwegs' ? 'Alles Liebe zum Geburtstag, mitten in Rom! 💛'
          : 'Alles Liebe zum Geburtstag! 💛 Bald heißt es: Benvenuti a Roma!'}</p>
      </div>` + hero;
  }

  // Espresso-Pass
  const e = espressoStand();
  const espressoBox = `
    <a class="karte-box karte-box--link" href="#orte/cafe">
      <span class="box-emoji" aria-hidden="true">☕</span>
      <span class="box-inhalt">
        <strong>Espresso-Pass: ${e.erledigt} von ${e.gesamt} Cafés probiert</strong>
        <span class="espresso-punkte" aria-hidden="true">${'☕'.repeat(e.erledigt)}${'○'.repeat(e.gesamt - e.erledigt)}</span>
      </span>
    </a>`;

  // Koffer-Fortschritt
  const k = kofferStand();
  const kofferBox = status.phase !== 'danach' ? `
    <a class="karte-box karte-box--link" href="#koffer">
      <span class="box-emoji" aria-hidden="true">📝</span>
      <span class="box-inhalt">
        <strong>Listen: ${k.erledigt} von ${k.gesamt} abgehakt</strong>
        <span class="balken" role="progressbar" aria-valuemin="0" aria-valuemax="${k.gesamt}" aria-valuenow="${k.erledigt}"><span style="width:${k.gesamt ? (k.erledigt / k.gesamt) * 100 : 0}%"></span></span>
      </span>
    </a>` : '';

  // Hotel & Anreise
  const hotel = hatHotel() ? `
    <div class="karte-box">
      <h3 class="box-titel">🏨 ${h(REISE.hotel.name)}</h3>
      <p>${h(REISE.hotel.adresse)}</p>
      ${REISE.hotel.checkin ? `<p class="klein">Check-in ${h(REISE.hotel.checkin)} · Check-out ${h(REISE.hotel.checkout)}</p>` : ''}
      <div class="knopf-reihe">
        ${REISE.hotel.telefon ? `<a class="knopf knopf--hell" href="tel:${h(REISE.hotel.telefon.replace(/\s/g, ''))}">📞 Anrufen</a>` : ''}
        ${hotelOrt() ? `<a class="knopf knopf--hell" href="${mapsWeg(hotelOrt())}" target="_blank" rel="noopener">🧭 Weg zum Hotel</a>` : ''}
      </div>
    </div>` : `
    <div class="karte-box karte-box--hinweis">
      <p>🏨 <strong>Das Hotel ist noch nicht eingetragen.</strong></p>
      <p class="klein">Kommt in <code>daten/reise.js</code>, sobald es gebucht ist.</p>
    </div>`;

  const anreise = (REISE.anreise.hin || REISE.anreise.zurueck) ? `
    <div class="karte-box">
      <h3 class="box-titel">✈️ Anreise</h3>
      ${REISE.anreise.hin ? `<p><strong>Hin:</strong> ${h(REISE.anreise.hin)}</p>` : ''}
      ${REISE.anreise.zurueck ? `<p><strong>Zurück:</strong> ${h(REISE.anreise.zurueck)}</p>` : ''}
      <p class="klein">${h(REISE.anreise.flughafenTransfer)}</p>
      ${REISE.anreise.auto ? `<p class="klein">🚗 ${h(REISE.anreise.auto)}</p>` : ''}
      ${REISE.anreise.zurueck ? '' : '<p class="klein">Rückflug wird noch eingetragen.</p>'}
    </div>` : '';

  inhalt.innerHTML = `
    ${hero}
    <h2 class="abschnitt">Wetter in Rom</h2>
    <div class="karte-box wetter" id="wetter"><p class="klein">Wetter wird geladen …</p></div>
    ${status.phase === 'vorher' ? kofferBox + espressoBox : espressoBox + kofferBox}
    ${hotel}
    ${anreise}
    <h2 class="abschnitt">Noch mehr</h2>
    <div class="kacheln">
      ${KACHELN.map((k) => `<a class="kachel" href="${k.href}"><span aria-hidden="true">${k.emoji}</span>${h(k.text)}</a>`).join('')}
    </div>
    <p class="fuss">Version ${APP_VERSION} · mit 💛 gemacht</p>
  `;
  wetterLaden();
}

/** Nächster noch nicht erledigter Punkt des Tages (nach Uhrzeit). */
function naechsterPunkt(tagIndex) {
  const erledigt = new Set(speicher.lesen('erledigt', []));
  const jetzt = new Date();
  const minJetzt = jetzt.getHours() * 60 + jetzt.getMinutes();
  const punkte = TAGE[tagIndex].punkte.map((punkt, index) => ({ punkt, index }))
    .filter(({ index }) => !erledigt.has(`${tagIndex}-${index}`));
  const mitZeit = punkte.find(({ punkt }) => {
    const m = /^(\d{1,2}):(\d{2})$/.exec(punkt.zeit);
    return m && Number(m[1]) * 60 + Number(m[2]) >= minJetzt - 30;
  });
  return mitZeit || punkte[0] || null;
}

/* ---------- Wetter (Open-Meteo, kostenlos, ohne Schlüssel) ---------- */
const WETTER = {
  0: ['☀️', 'sonnig'], 1: ['🌤️', 'überwiegend sonnig'], 2: ['⛅', 'teils bewölkt'], 3: ['☁️', 'bewölkt'],
  45: ['🌫️', 'Nebel'], 48: ['🌫️', 'Nebel'], 51: ['🌦️', 'Nieselregen'], 53: ['🌦️', 'Nieselregen'], 55: ['🌦️', 'Nieselregen'],
  61: ['🌧️', 'leichter Regen'], 63: ['🌧️', 'Regen'], 65: ['🌧️', 'starker Regen'], 71: ['🌨️', 'Schnee'], 73: ['🌨️', 'Schnee'],
  75: ['🌨️', 'Schnee'], 80: ['🌦️', 'Schauer'], 81: ['🌧️', 'Schauer'], 82: ['⛈️', 'heftige Schauer'], 95: ['⛈️', 'Gewitter'],
  96: ['⛈️', 'Gewitter'], 99: ['⛈️', 'Gewitter']
};
const wetterInfo = (code) => WETTER[code] || ['🌡️', ''];

async function wetterLaden() {
  const box = $('#wetter');
  if (!box) return;
  let daten = speicher.lesen('wetter', null);
  if (!daten || Date.now() - daten.zeit > 60 * 60 * 1000) {
    try {
      const { lat, lng } = REISE.wetterOrt;
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}`
        + '&current=temperature_2m,weather_code'
        + '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max'
        + `&timezone=${encodeURIComponent(REISE.zeitzone)}&forecast_days=7`;
      const antwort = await fetch(url);
      if (!antwort.ok) throw new Error(String(antwort.status));
      daten = { zeit: Date.now(), wert: await antwort.json() };
      speicher.schreiben('wetter', daten);
    } catch {
      if (!daten) { box.innerHTML = '<p class="klein">Wetter gerade nicht verfügbar (kein Internet?).</p>'; return; }
    }
  }
  if (!$('#wetter')) return; // Seite inzwischen gewechselt
  const w = daten.wert;
  const [emoji, text] = wetterInfo(w.current?.weather_code);
  const tage = w.daily.time.slice(0, 4).map((t, i) => {
    const [e] = wetterInfo(w.daily.weather_code[i]);
    const name = i === 0 ? 'Heute' : new Date(t + 'T12:00').toLocaleDateString('de-DE', { weekday: 'short' });
    return `<li><span class="klein">${h(name)}</span><span class="wetter-emoji" aria-hidden="true">${e}</span>
      <span>${Math.round(w.daily.temperature_2m_max[i])}°<span class="leise"> / ${Math.round(w.daily.temperature_2m_min[i])}°</span></span>
      <span class="klein">💧 ${w.daily.precipitation_probability_max[i] ?? '–'} %</span></li>`;
  }).join('');
  box.innerHTML = `
    <div class="wetter-jetzt"><span class="wetter-gross" aria-hidden="true">${emoji}</span>
      <span><strong class="wetter-temp">${Math.round(w.current?.temperature_2m)}°C</strong><br>${h(text)} · jetzt in Rom</span></div>
    <ul class="wetter-tage">${tage}</ul>
    ${reiseStatus().phase === 'vorher' && reiseStatus().nochTage > 7 ? '<p class="klein">Die Vorhersage für die Reisetage gibt es etwa eine Woche vorher.</p>' : ''}`;
}

/* ---------- Münze in den Trevi-Brunnen (kleiner Spaß) ---------- */
function seiteMuenze() {
  inhalt.innerHTML = `
    <div class="karte-box muenze-box">
      <p>Stellt euch mit dem Rücken zum Brunnen und werft die Münze mit der rechten Hand über die linke Schulter …</p>
      <div class="brunnen" aria-hidden="true">⛲<span class="muenze" id="muenze">🪙</span></div>
      <button class="knopf knopf--voll" id="werfen" type="button">Münze werfen!</button>
      <p class="hero-text" id="muenze-text" aria-live="polite"></p>
    </div>
    <a class="knopf knopf--hell" href="#heute">← Zurück</a>`;
  $('#werfen').addEventListener('click', () => {
    const m = $('#muenze');
    m.classList.remove('fliegt'); void m.offsetWidth; m.classList.add('fliegt');
    const anzahl = speicher.lesen('muenzen', 0) + 1;
    speicher.schreiben('muenzen', anzahl);
    setTimeout(() => {
      $('#muenze-text').textContent = anzahl === 1
        ? 'Platsch! Jetzt kommt ihr ganz sicher wieder nach Rom. 💛'
        : `${anzahl} Münzen! Der Legende nach: 2 = eine neue Liebe, 3 = eine Hochzeit in Rom. Aber ihr zwei seid ja schon versorgt 😉`;
      if (navigator.vibrate) navigator.vibrate(60);
    }, 900);
  });
}

/* ================================================================
   Seite: PLAN
   ================================================================ */
const ART_EMOJI = { essen: '🍽️', pause: '☕', weg: '🚶‍♀️', programm: '📍' };

function punktKarte(tagIndex, index, punkt, vorher) {
  const ort = punkt.ort ? ortById[punkt.ort] : null;
  const key = `${tagIndex}-${index}`;
  const erledigt = new Set(speicher.lesen('erledigt', [])).has(key);
  const meter = (vorher && ort && vorher.lat != null) ? distanz(vorher, ort) : 0;
  const weg = meter > 60
    ? `<p class="weg">🚶‍♀️ ca. ${gehzeit(meter)} zu Fuß${meter > 3500 ? ' (oder Metro/Bus/Taxi)' : ''}</p>` : '';
  return `
    ${weg}
    <article class="punkt ${erledigt ? 'punkt--erledigt' : ''}" data-key="${key}">
      <div class="punkt__zeit">${h(punkt.zeit)}</div>
      <div class="punkt__inhalt">
        <h3 class="punkt__titel"><span aria-hidden="true">${ART_EMOJI[punkt.art || 'programm']}</span> ${h(punkt.titel)}</h3>
        ${ort ? `<p class="punkt__ort">${h(ort.name)}${ort.preis ? ` · ${h(ort.preis)}` : ''}</p>` : ''}
        <p>${h(punkt.text)}</p>
        ${ort?.tipp ? `<p class="tipp">💡 ${h(ort.tipp)}</p>` : ''}
        <div class="knopf-reihe">
          <button class="knopf ${erledigt ? 'knopf--voll' : 'knopf--hell'}" type="button" data-aktion="erledigt" data-key="${key}" aria-pressed="${erledigt}">
            ${erledigt ? '✓ Erledigt' : '○ Abhaken'}</button>
          ${ort ? `<a class="knopf knopf--hell" href="#karte/${ort.id}">🗺️ Karte</a>
          <a class="knopf knopf--hell" href="${mapsWeg(ort)}" target="_blank" rel="noopener">🧭 Weg</a>` : ''}
        </div>
      </div>
    </article>`;
}

function seitePlan(param) {
  const status = reiseStatus();
  let tagIndex = Number(param) - 1;
  if (!(tagIndex >= 0 && tagIndex < TAGE.length)) tagIndex = status.phase === 'unterwegs' ? status.tag : 0;
  const tag = TAGE[tagIndex];

  let vorher = hotelOrt();
  const punkte = tag.punkte.map((p, i) => {
    const html = punktKarte(tagIndex, i, p, vorher);
    if (p.ort) vorher = ortById[p.ort];
    return html;
  }).join('');

  inhalt.innerHTML = `
    <div class="chips chips--tage" role="tablist" style="--anzahl:${TAGE.length}">
      ${TAGE.map((_, i) => {
        const d = tagDatum(i);
        const oben = d ? d.toLocaleDateString('de-DE', { weekday: 'short' }).replace('.', '') : 'Tag';
        const unten = d ? `${d.getDate()}.${d.getMonth() + 1}.` : String(i + 1);
        return `<a class="chip ${i === tagIndex ? 'chip--aktiv' : ''}" role="tab" aria-selected="${i === tagIndex}"
          href="#plan/${i + 1}"><strong>${h(oben)}</strong><span>${h(unten)}</span></a>`;
      }).join('')}
    </div>
    <div class="tag-kopf">
      <h2 class="tag-titel">${h(tag.titel)}</h2>
      <p class="tag-motto">${h(tag.motto)}</p>
    </div>
    <div class="zeitleiste">${punkte}</div>
    <a class="knopf knopf--hell knopf--voll-breit" href="#karte/tag${tagIndex + 1}">🗺️ Diesen Tag auf der Karte zeigen</a>
    <p class="klein mitte">Die Uhrzeiten sind nur Vorschläge. Lasst euch treiben! 😊</p>`;
}

/** Klicks auf "Abhaken" (auf Heute und Plan). */
inhalt.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-aktion="erledigt"]');
  if (!btn) return;
  const key = btn.dataset.key;
  const set = new Set(speicher.lesen('erledigt', []));
  if (set.has(key)) set.delete(key); else set.add(key);
  speicher.schreiben('erledigt', [...set]);
  if (set.has(key)) meldung('Schön! ✓');
  zeigen();
});

/* ================================================================
   Seite: KARTE (Leaflet + OpenStreetMap)
   ================================================================ */
let karte = null;
let markerSchicht = null;
const markerById = {};
let kartenFilter = new Set(Object.keys(KATEGORIEN));
let ichMarker = null;

function markerIcon(kat, nummer) {
  const k = KATEGORIEN[kat];
  return L.divIcon({
    className: 'pin-wrap',
    html: `<span class="pin" style="--farbe:${k.farbe}"><b>${nummer ?? k.emoji}</b></span>`,
    iconSize: [40, 40], iconAnchor: [20, 38], popupAnchor: [0, -34]
  });
}

const POPUP_OPT = { autoPanPaddingTopLeft: [50, 20], autoPanPaddingBottomRight: [20, 20], maxWidth: 280 };

function popupHtml(ort) {
  return `<div class="popup">
    <strong>${h(ort.name)}</strong>
    ${ort.preis ? `<div class="klein">${h(ort.preis)}${ort.dauer ? ` · ${h(ort.dauer)}` : ''}</div>` : ''}
    <p>${h(ort.text)}</p>
    <div class="knopf-reihe">
      <a class="knopf knopf--voll knopf--klein" href="${mapsWeg(ort)}" target="_blank" rel="noopener">🧭 Weg</a>
      <a class="knopf knopf--hell knopf--klein" href="${mapsSuche(ort)}" target="_blank" rel="noopener">Google Maps</a>
    </div></div>`;
}

function karteVorbereiten() {
  if (karte) return true;
  if (!window.L) return false;
  karte = L.map('karte', { zoomControl: true, tap: true }).setView([41.8986, 12.4769], 14);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
  }).addTo(karte);
  markerSchicht = L.layerGroup().addTo(karte);

  $('#karte-filter').innerHTML = Object.entries(KATEGORIEN)
    .filter(([id]) => id !== 'hotel' || hotelOrt())
    .map(([id, k]) => `<button type="button" class="chip chip--aktiv" data-kat="${id}" aria-pressed="true"><span aria-hidden="true">${k.emoji}</span>${h(k.name.split(' ')[0])}</button>`)
    .join('');
  $('#karte-filter').addEventListener('click', (e) => {
    const b = e.target.closest('[data-kat]');
    if (!b) return;
    const kat = b.dataset.kat;
    if (kartenFilter.has(kat)) kartenFilter.delete(kat); else kartenFilter.add(kat);
    b.classList.toggle('chip--aktiv', kartenFilter.has(kat));
    b.setAttribute('aria-pressed', kartenFilter.has(kat));
    if (location.hash.startsWith('#karte/tag')) { history.replaceState(null, '', '#karte'); }
    markerZeichnen();
  });
  $('#karte-alle').addEventListener('click', () => {
    kartenFilter = new Set(Object.keys(KATEGORIEN));
    document.querySelectorAll('#karte-filter .chip').forEach((c) => { c.classList.add('chip--aktiv'); c.setAttribute('aria-pressed', 'true'); });
    history.replaceState(null, '', '#karte');
    markerZeichnen(); allesZeigen();
  });
  $('#karte-ich').addEventListener('click', async () => {
    try {
      const pos = await standortHolen();
      if (ichMarker) ichMarker.remove();
      ichMarker = L.circleMarker([pos.lat, pos.lng], { radius: 10, color: '#fff', weight: 3, fillColor: '#2F6690', fillOpacity: 1 })
        .addTo(karte).bindPopup('Hier seid ihr gerade.');
      karte.setView([pos.lat, pos.lng], 16);
    } catch (err) { meldung(err.message); }
  });
  return true;
}

function alleOrte() { return hotelOrt() ? [...ORTE, hotelOrt()] : ORTE; }

/** Zeichnet Marker. tagIndex gesetzt → nur die Orte dieses Tages, nummeriert und mit Linie. */
function markerZeichnen(tagIndex = null) {
  markerSchicht.clearLayers();
  Object.keys(markerById).forEach((k) => delete markerById[k]);
  if (tagIndex !== null) {
    const orte = TAGE[tagIndex].punkte.map((p) => p.ort && ortById[p.ort]).filter(Boolean);
    orte.forEach((ort, i) => {
      markerById[ort.id] = L.marker([ort.lat, ort.lng], { icon: markerIcon(ort.kat, i + 1) })
        .bindPopup(popupHtml(ort), POPUP_OPT).addTo(markerSchicht);
    });
    L.polyline(orte.map((o) => [o.lat, o.lng]), { color: '#B5482F', weight: 4, opacity: .6, dashArray: '8 8' }).addTo(markerSchicht);
    return orte;
  }
  const orte = alleOrte().filter((o) => kartenFilter.has(o.kat));
  orte.forEach((ort) => {
    markerById[ort.id] = L.marker([ort.lat, ort.lng], { icon: markerIcon(ort.kat) })
      .bindPopup(popupHtml(ort), POPUP_OPT).addTo(markerSchicht);
  });
  return orte;
}
function allesZeigen(orte = alleOrte()) {
  if (orte.length) karte.fitBounds(L.latLngBounds(orte.map((o) => [o.lat, o.lng])), { padding: [30, 30] });
}

function seiteKarte(param) {
  if (!karteVorbereiten()) {
    // Leaflet noch nicht geladen (langsames Netz) → kurz warten
    $('#karte').innerHTML = '<p class="klein" style="padding:20px">Karte wird geladen …</p>';
    setTimeout(() => { if (location.hash.startsWith('#karte')) zeigen(); }, 500);
    return;
  }
  setTimeout(() => {
    karte.invalidateSize();
    const tagMatch = /^tag(\d)$/.exec(param || '');
    if (tagMatch) {
      const idx = Number(tagMatch[1]) - 1;
      allesZeigen(markerZeichnen(idx));
      $('#karte-hinweis').textContent = `Tag ${idx + 1}: Die Zahlen zeigen die Reihenfolge.`;
      return;
    }
    $('#karte-hinweis').textContent = 'Tippt auf eine Markierung für Infos und den Weg dorthin.';
    markerZeichnen();
    const ort = param && (ortById[param] || (param === 'hotel' && hotelOrt()));
    if (ort) {
      if (!markerById[ort.id]) { kartenFilter.add(ort.kat); markerZeichnen(); }
      // Etwas nach Norden versetzt, damit das Info-Fenster über der Markierung ganz zu sehen ist
      karte.setView([ort.lat + 0.0011, ort.lng], 17, { animate: false });
      markerById[ort.id]?.openPopup();
    } else if (!seiteKarte.schonGezeigt) {
      allesZeigen();
    }
    seiteKarte.schonGezeigt = true;
  }, 30);
}

/* ================================================================
   Seite: ORTE
   ================================================================ */
function seiteOrte(param) {
  const favoriten = new Set(speicher.lesen('favoriten', []));
  const filter = param || 'alle';
  const filterListe = [
    ['alle', '✨ Alle'],
    ...Object.entries(KATEGORIEN).filter(([id]) => id !== 'hotel').map(([id, k]) => [id, `${k.emoji} ${k.name}`]),
    ['favoriten', '❤️ Gemerkt']
  ];
  let orte = ORTE.filter((o) => filter === 'alle' || (filter === 'favoriten' ? favoriten.has(o.id) : o.kat === filter));
  if (position) orte = [...orte].sort((a, b) => distanz(position, a) - distanz(position, b));

  inhalt.innerHTML = `
    <div class="chips">
      ${filterListe.map(([id, name]) => `<a class="chip ${id === filter ? 'chip--aktiv' : ''}" href="#orte/${id}">${h(name)}</a>`).join('')}
    </div>
    ${filter === 'cafe' ? `<div class="karte-box karte-box--hinweis"><p><strong>☕ Espresso-Pass:</strong> ${espressoStand().erledigt} von ${espressoStand().gesamt} probiert.
      Tippt nach dem Besuch auf „Probiert!“.</p></div>` : ''}
    <button class="knopf knopf--hell knopf--voll-breit" type="button" id="orte-naehe">
      📍 ${position ? 'Entfernungen aktualisieren' : 'Was ist in meiner Nähe?'}</button>
    ${orte.length ? '' : `<p class="karte-box karte-box--hinweis">${filter === 'favoriten'
      ? 'Noch nichts gemerkt. Tippt bei einem Ort auf ♡, dann erscheint er hier.' : 'Hier ist noch nichts eingetragen.'}</p>`}
    ${filter === 'alle' && !position
      ? Object.entries(KATEGORIEN).filter(([id]) => id !== 'hotel').map(([id, k]) => {
        const gruppe = orte.filter((o) => o.kat === id);
        return gruppe.length ? `<h2 class="abschnitt">${k.emoji} ${h(k.name)}</h2>${gruppe.map((o) => ortKarte(o, favoriten.has(o.id))).join('')}` : '';
      }).join('')
      : orte.map((o) => ortKarte(o, favoriten.has(o.id))).join('')}
    <p class="klein mitte">Restaurants & Öffnungszeiten sind Vorschläge: Schaut vor dem Hingehen am besten kurz in Google Maps nach.</p>`;

  $('#orte-naehe').addEventListener('click', async () => {
    try { await standortHolen(); zeigen(); meldung('Sortiert nach Entfernung'); } catch (err) { meldung(err.message); }
  });
}

function ortKarte(o, fav) {
  const k = KATEGORIEN[o.kat];
  const weit = position ? `<span class="entfernung">📍 ${entfernungText(distanz(position, o))} · ca. ${gehzeit(distanz(position, o))}</span>` : '';
  return `
    <article class="ort">
      <div class="ort__kopf">
        <span class="ort__emoji" style="--farbe:${k.farbe}" aria-hidden="true">${k.emoji}</span>
        <div class="ort__titel">
          <h3>${h(o.name)}</h3>
          <p class="klein">${h(k.name)}${o.preis ? ` · ${h(o.preis)}` : ''}${o.dauer ? ` · ${h(o.dauer)}` : ''}</p>
          ${weit}
        </div>
        <button class="herz" type="button" data-fav="${o.id}" aria-pressed="${fav}" aria-label="${fav ? 'Nicht mehr merken' : 'Merken'}">${fav ? '❤️' : '♡'}</button>
      </div>
      <p>${h(o.text)}</p>
      ${o.tipp ? `<p class="tipp">💡 ${h(o.tipp)}</p>` : ''}
      <div class="knopf-reihe">
        ${o.espresso ? `<button class="knopf ${espressoSet().has(o.id) ? 'knopf--voll' : 'knopf--hell'}" type="button" data-espresso="${o.id}"
          aria-pressed="${espressoSet().has(o.id)}">${espressoSet().has(o.id) ? '☕ Probiert!' : '○ Probiert?'}</button>` : ''}
        <a class="knopf knopf--hell" href="#karte/${o.id}">🗺️ Karte</a>
        <a class="knopf knopf--hell" href="${mapsWeg(o)}" target="_blank" rel="noopener">🧭 Weg</a>
        <a class="knopf knopf--hell" href="${mapsSuche(o)}" target="_blank" rel="noopener">⭐ Bewertungen</a>
        ${o.link ? `<a class="knopf knopf--hell" href="${h(o.link)}" target="_blank" rel="noopener">🎟️ Webseite</a>` : ''}
      </div>
    </article>`;
}

/* ---------- Espresso-Pass ---------- */
const espressoOrte = () => ORTE.filter((o) => o.espresso);
const espressoSet = () => new Set(speicher.lesen('espresso', []));
function espressoStand() {
  const set = espressoSet();
  return { gesamt: espressoOrte().length, erledigt: espressoOrte().filter((o) => set.has(o.id)).length };
}
inhalt.addEventListener('click', (e) => {
  const b = e.target.closest('[data-espresso]');
  if (!b) return;
  const set = espressoSet();
  const id = b.dataset.espresso;
  if (set.has(id)) set.delete(id); else set.add(id);
  speicher.schreiben('espresso', [...set]);
  if (set.has(id)) {
    const st = espressoStand();
    meldung(st.erledigt === st.gesamt ? 'Espresso-Pass voll! Ihr seid echte Römer ☕🎉' : 'Salute! ☕');
  }
  const scroll = window.scrollY; zeigen(); window.scrollTo(0, scroll);
});

inhalt.addEventListener('click', (e) => {
  const b = e.target.closest('[data-fav]');
  if (!b) return;
  const set = new Set(speicher.lesen('favoriten', []));
  const id = b.dataset.fav;
  if (set.has(id)) set.delete(id); else { set.add(id); meldung('Gemerkt ❤️'); }
  speicher.schreiben('favoriten', [...set]);
  const scroll = window.scrollY;
  zeigen();
  window.scrollTo(0, scroll);
});

/* ================================================================
   Seite: KOFFER (Packliste)
   ================================================================ */
function kofferListe() {
  const eigene = speicher.lesen('eigeneSachen', []);
  const gruppen = PACKLISTE.map((g) => ({ ...g, sachen: g.sachen.map((s) => ({ name: s, id: `${g.gruppe}:${s}` })) }));
  if (eigene.length) {
    gruppen.push({ gruppe: 'Meine Sachen', emoji: '⭐', eigene: true, sachen: eigene.map((s) => ({ name: s, id: `eigen:${s}` })) });
  }
  return gruppen;
}
function kofferStand() {
  const gepackt = new Set(speicher.lesen('gepackt', []));
  const alle = [...kofferListe().flatMap((g) => g.sachen), ...vorbereitungListe()];
  return { gesamt: alle.length, erledigt: alle.filter((s) => gepackt.has(s.id)).length };
}
const vorbereitungListe = () => VORBEREITUNG.map((v) => ({ name: v, id: `vorher:${v}` }));

function packZeile(s, gepackt, eigene) {
  return `
    <li>
      <label class="pack ${gepackt.has(s.id) ? 'pack--drin' : ''}">
        <input type="checkbox" data-pack="${h(s.id)}" ${gepackt.has(s.id) ? 'checked' : ''}>
        <span class="pack__haken" aria-hidden="true"></span>
        <span class="pack__name">${h(s.name)}</span>
      </label>
      ${eigene ? `<button class="weg-knopf" type="button" data-entfernen="${h(s.name)}" aria-label="${h(s.name)} entfernen">✕</button>` : ''}
    </li>`;
}

function seiteKoffer() {
  const gepackt = new Set(speicher.lesen('gepackt', []));
  const stand = kofferStand();
  const fertig = stand.gesamt > 0 && stand.erledigt === stand.gesamt;

  inhalt.innerHTML = `
    <div class="karte-box">
      <p><strong>${stand.erledigt} von ${stand.gesamt} Punkten abgehakt</strong>${fertig ? ' 🎉' : ''}</p>
      <span class="balken" role="progressbar" aria-valuemin="0" aria-valuemax="${stand.gesamt}" aria-valuenow="${stand.erledigt}">
        <span style="width:${stand.gesamt ? (stand.erledigt / stand.gesamt) * 100 : 0}%"></span></span>
      ${fertig ? '<p class="klein">Alles erledigt und alles drin! Jetzt nur noch den Koffer schließen. 😊</p>' : ''}
    </div>

    <section class="pack-gruppe">
      <h2 class="abschnitt">📋 Vor der Reise erledigen</h2>
      <ul class="pack-liste">
        ${vorbereitungListe().map((s) => packZeile(s, gepackt, false)).join('')}
      </ul>
    </section>

    <h2 class="abschnitt abschnitt--gross">🧳 Koffer</h2>

    <form class="eingabe" id="koffer-form" autocomplete="off" aria-label="Eigene Sache für den Koffer">
      <label class="visually-hidden" for="koffer-neu">Eigene Sache hinzufügen</label>
      <input id="koffer-neu" type="text" maxlength="60" placeholder="Etwas ergänzen, z. B. Lesebrille" enterkeyhint="done">
      <button class="knopf knopf--voll" type="submit">＋</button>
    </form>

    ${kofferListe().map((g) => `
      <section class="pack-gruppe">
        <h2 class="abschnitt">${g.emoji} ${h(g.gruppe)}</h2>
        <ul class="pack-liste">
          ${g.sachen.map((s) => packZeile(s, gepackt, g.eigene)).join('')}
        </ul>
      </section>`).join('')}

    <div class="knopf-reihe knopf-reihe--mitte">
      <button class="knopf knopf--hell" type="button" id="koffer-teilen">💬 Fehlendes teilen</button>
      <button class="knopf knopf--hell" type="button" id="koffer-reset">↺ Alles auspacken</button>
    </div>`;

  inhalt.querySelectorAll('[data-pack]').forEach((cb) => cb.addEventListener('change', () => {
    const set = new Set(speicher.lesen('gepackt', []));
    if (cb.checked) set.add(cb.dataset.pack); else set.delete(cb.dataset.pack);
    speicher.schreiben('gepackt', [...set]);
    const scroll = window.scrollY; zeigen(); window.scrollTo(0, scroll);
  }));
  inhalt.querySelectorAll('[data-entfernen]').forEach((b) => b.addEventListener('click', () => {
    speicher.schreiben('eigeneSachen', speicher.lesen('eigeneSachen', []).filter((s) => s !== b.dataset.entfernen));
    zeigen();
  }));
  $('#koffer-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#koffer-neu').value.trim();
    if (!name) return;
    const eigene = speicher.lesen('eigeneSachen', []);
    if (!eigene.includes(name)) eigene.push(name);
    speicher.schreiben('eigeneSachen', eigene);
    meldung(`„${name}“ steht jetzt auf der Liste`);
    zeigen();
  });
  $('#koffer-reset').addEventListener('click', () => {
    const vorher = speicher.lesen('gepackt', []);
    speicher.schreiben('gepackt', []);
    zeigen();
    rueckgaengig('Alle Haken entfernt.', () => { speicher.schreiben('gepackt', vorher); zeigen(); });
  });
  $('#koffer-teilen').addEventListener('click', () => {
    const fehlt = [...vorbereitungListe(), ...kofferListe().flatMap((g) => g.sachen)].filter((s) => !new Set(speicher.lesen('gepackt', [])).has(s.id));
    const text = fehlt.length
      ? `🧳 Für Rom noch offen:\n${fehlt.map((s) => `• ${s.name}`).join('\n')}`
      : '🧳 Alles erledigt und gepackt für Rom! 🎉';
    if (navigator.share) navigator.share({ text }).catch(() => {});
    else window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  });
}

/** Meldung mit "Rückgängig"-Knopf. */
function rueckgaengig(text, aktion) {
  const el = $('#meldung');
  el.innerHTML = `${h(text)} <button type="button" class="meldung__knopf">Rückgängig</button>`;
  el.hidden = false;
  el.querySelector('button').addEventListener('click', () => { el.hidden = true; aktion(); }, { once: true });
  clearTimeout(meldung.t);
  meldung.t = setTimeout(() => { el.hidden = true; }, 6000);
}

/* ================================================================
   Seite: ITALIENISCH
   ================================================================ */
function sprechen(text) {
  if (!('speechSynthesis' in window)) { meldung('Vorlesen geht auf diesem Gerät leider nicht.'); return; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'it-IT';
  u.rate = 0.8;
  const stimme = speechSynthesis.getVoices().find((v) => v.lang?.toLowerCase().startsWith('it'));
  if (stimme) u.voice = stimme;
  speechSynthesis.speak(u);
}

function seiteSprache() {
  inhalt.innerHTML = `
    <p class="klein">Tippt auf 🔊, dann liest das Handy den Satz auf Italienisch vor. Ihr könnt ihn auch einfach dem Kellner zeigen!</p>
    ${SPRACHE.map((g) => `
      <h2 class="abschnitt">${h(g.gruppe)}</h2>
      ${g.saetze.map((s) => `
        <div class="satz">
          <div class="satz__text">
            <p class="satz__it" lang="it">${h(s.it)}</p>
            <p class="satz__aus">„${h(s.aus)}“</p>
            <p class="satz__de">${h(s.de)}</p>
          </div>
          <button class="vorlesen" type="button" data-sprich="${h(s.it)}" aria-label="Vorlesen: ${h(s.it)}">🔊</button>
        </div>`).join('')}`).join('')}`;
  inhalt.querySelectorAll('[data-sprich]').forEach((b) => b.addEventListener('click', () => sprechen(b.dataset.sprich)));
}

/* ================================================================
   Seite: GUT ZU WISSEN
   ================================================================ */
function seiteWissen() {
  inhalt.innerHTML = WISSEN.map((w) => `
    <div class="karte-box">
      <h3 class="box-titel">${w.emoji} ${h(w.titel)}</h3>
      <p>${h(w.text)}</p>
    </div>`).join('');
}

/* ================================================================
   Seite: HILFE & NOTFALL
   ================================================================ */
function seiteHilfe() {
  const hotel = REISE.hotel;
  inhalt.innerHTML = `
    <div class="karte-box karte-box--taxi">
      <h2 class="box-titel">🚕 Taxi-Karte</h2>
      <p class="klein">Zeigt dem Taxifahrer einfach diesen Bildschirm:</p>
      <p class="taxi-satz" lang="it">Ci porti a questo indirizzo, per favore:</p>
      ${hatHotel()
        ? `<p class="taxi-adresse">${h(hotel.name)}<br>${h(hotel.adresse)}</p>`
        : '<p class="taxi-adresse">(Hotel-Adresse wird noch eingetragen)</p>'}
    </div>
    ${hotelOrt() ? `<a class="knopf knopf--voll knopf--voll-breit" href="${mapsWeg(hotelOrt())}" target="_blank" rel="noopener">🧭 Wir haben uns verlaufen: Weg zum Hotel</a>` : ''}

    <h2 class="abschnitt">Wichtige Nummern</h2>
    ${NOTFALL.map((n) => `
      <a class="nummer" href="tel:${h(n.tel.replace(/\s/g, ''))}">
        <span><strong>${h(n.name)}</strong>${n.info ? `<br><span class="klein">${h(n.info)}</span>` : ''}</span>
        <span class="nummer__tel">📞 ${h(n.tel)}</span>
      </a>`).join('')}
    ${hotel.telefon ? `<a class="nummer" href="tel:${h(hotel.telefon.replace(/\s/g, ''))}"><span><strong>Hotel</strong></span><span class="nummer__tel">📞 ${h(hotel.telefon)}</span></a>` : ''}

    ${REISE.kontakte.length ? `<h2 class="abschnitt">Familie</h2>
      ${REISE.kontakte.map((k) => `<a class="nummer" href="tel:${h(k.tel.replace(/\s/g, ''))}"><span><strong>${h(k.name)}</strong></span><span class="nummer__tel">📞 Anrufen</span></a>`).join('')}` : ''}

    <div class="karte-box karte-box--hinweis">
      <p><strong>Karte verloren?</strong> Sofort über 116 116 sperren lassen (aus dem Ausland: +49 116 116).</p>
      <p><strong>Ausweis verloren?</strong> Bei der Polizei melden, dann zur Deutschen Botschaft für einen Ersatz-Ausweis.</p>
    </div>`;
}

/* ================================================================
   Seite: TAGEBUCH
   ================================================================ */
function seiteTagebuch() {
  const buch = speicher.lesen('tagebuch', {});
  inhalt.innerHTML = `
    <p class="klein">Was war heute am schönsten? Texte und Fotos werden automatisch auf diesem Handy gespeichert.</p>
    ${TAGE.map((t, i) => `
      <section class="karte-box">
        <h2 class="box-titel">${h(tagName(i, true))} · ${h(t.titel)}</h2>
        <div class="sterne" role="group" aria-label="Wie schön war der Tag?">
          ${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="stern ${(buch[i]?.sterne || 0) >= n ? 'stern--an' : ''}"
            data-tag="${i}" data-sterne="${n}" aria-label="${n} von 5 Sternen">★</button>`).join('')}
        </div>
        <label class="visually-hidden" for="buch-${i}">Notizen ${h(tagName(i))}</label>
        <textarea id="buch-${i}" class="notiz" data-tag="${i}" rows="5"
          placeholder="Heute haben wir …">${h(buch[i]?.text || '')}</textarea>
        <div class="fotos" id="fotos-${i}" aria-label="Fotos"></div>
        <label class="knopf knopf--hell foto-knopf">
          📷 Fotos hinzufügen
          <input type="file" accept="image/*" multiple data-foto-tag="${i}" class="visually-hidden">
        </label>
      </section>`).join('')}
    <button class="knopf knopf--hell knopf--voll-breit" type="button" id="buch-teilen">💬 Tagebuch teilen</button>`;

  const speichern = (i, teil) => {
    const b = speicher.lesen('tagebuch', {});
    b[i] = { ...(b[i] || {}), ...teil };
    speicher.schreiben('tagebuch', b);
  };
  inhalt.querySelectorAll('.notiz').forEach((ta) => ta.addEventListener('input', () => speichern(ta.dataset.tag, { text: ta.value })));
  inhalt.querySelectorAll('.stern').forEach((s) => s.addEventListener('click', () => {
    speichern(s.dataset.tag, { sterne: Number(s.dataset.sterne) });
    const scroll = window.scrollY; zeigen(); window.scrollTo(0, scroll);
  }));
  TAGE.forEach((_, i) => fotosZeigen(i));
  inhalt.querySelectorAll('[data-foto-tag]').forEach((input) => input.addEventListener('change', async () => {
    const tag = input.dataset.fotoTag;
    const dateien = [...input.files];
    input.value = '';
    if (!dateien.length) return;
    meldung(dateien.length === 1 ? 'Foto wird gespeichert …' : `${dateien.length} Fotos werden gespeichert …`);
    try {
      for (const d of dateien) await fotoSpeichern(tag, await fotoVerkleinern(d));
      meldung('Gespeichert 📷');
    } catch (err) {
      console.warn(err);
      meldung('Das Foto konnte nicht gespeichert werden.');
    }
    fotosZeigen(tag);
  }));

  $('#buch-teilen').addEventListener('click', () => {
    const b = speicher.lesen('tagebuch', {});
    const text = TAGE.map((t, i) => b[i]?.text
      ? `${tagName(i, true)} ${'★'.repeat(b[i].sterne || 0)}\n${b[i].text}` : '').filter(Boolean).join('\n\n');
    if (!text) { meldung('Noch nichts geschrieben.'); return; }
    const voll = `📔 Rom-Tagebuch\n\n${text}`;
    if (navigator.share) navigator.share({ text: voll }).catch(() => {});
    else window.open(`https://wa.me/?text=${encodeURIComponent(voll)}`, '_blank', 'noopener');
  });
}

/** Fotos eines Tages als Vorschaubilder anzeigen. */
const fotoUrls = [];
async function fotosZeigen(tag) {
  const box = $(`#fotos-${tag}`);
  if (!box) return;
  let fotos = [];
  try { fotos = await fotosVonTag(tag); } catch { return; }
  fotoUrls.splice(0).forEach((u) => URL.revokeObjectURL(u));
  box.innerHTML = '';
  fotos.forEach((foto) => {
    const url = URL.createObjectURL(foto.blob);
    fotoUrls.push(url);
    const knopf = document.createElement('button');
    knopf.type = 'button';
    knopf.className = 'foto';
    knopf.setAttribute('aria-label', 'Foto groß anzeigen');
    const img = document.createElement('img');
    img.src = url; img.alt = ''; img.loading = 'lazy';
    knopf.append(img);
    knopf.addEventListener('click', () => fotoGross(foto, url, tag));
    box.append(knopf);
  });
}

/** Foto bildschirmfüllend, mit Teilen und Löschen. */
function fotoGross(foto, url, tag) {
  const ebene = document.createElement('div');
  ebene.className = 'foto-gross';
  ebene.setAttribute('role', 'dialog');
  ebene.setAttribute('aria-label', 'Foto');
  ebene.innerHTML = `
    <img src="${url}" alt="">
    <div class="knopf-reihe knopf-reihe--mitte">
      <button type="button" class="knopf knopf--hell" data-was="teilen">💬 Teilen</button>
      <button type="button" class="knopf knopf--gefahr" data-was="loeschen">🗑️ Löschen</button>
      <button type="button" class="knopf knopf--voll" data-was="zu">✕ Schließen</button>
    </div>`;
  const zu = () => ebene.remove();
  ebene.addEventListener('click', async (e) => {
    const was = e.target.closest('[data-was]')?.dataset.was;
    if (was === 'zu' || e.target === ebene) zu();
    if (was === 'teilen') {
      const datei = new File([foto.blob], 'rom.jpg', { type: 'image/jpeg' });
      if (navigator.canShare?.({ files: [datei] })) navigator.share({ files: [datei], text: 'Grüße aus Rom! 🇮🇹' }).catch(() => {});
      else meldung('Teilen geht auf diesem Gerät leider nicht.');
    }
    if (was === 'loeschen') {
      const b = e.target.closest('[data-was]');
      if (b.dataset.sicher !== '1') { b.dataset.sicher = '1'; b.textContent = 'Wirklich löschen?'; return; }
      await fotoLoeschen(foto.id);
      zu(); fotosZeigen(tag); meldung('Foto gelöscht');
    }
  });
  document.body.append(ebene);
}

/* ================================================================
   Seite: EINSTELLUNGEN
   ================================================================ */
function seiteEinstellungen() {
  const aktiv = speicher.lesen('schrift', 'gross');
  inhalt.innerHTML = `
    <section class="karte-box">
      <h2 class="box-titel">🔠 Schriftgröße</h2>
      <div class="knopf-reihe">
        ${SCHRIFTEN.map((s) => `<button type="button" class="knopf ${s.id === aktiv ? 'knopf--voll' : 'knopf--hell'}"
          data-schrift="${s.id}" aria-pressed="${s.id === aktiv}">${h(s.name)}</button>`).join('')}
      </div>
    </section>
    <section class="karte-box">
      <h2 class="box-titel">📲 Als App auf den Startbildschirm</h2>
      <p><strong>iPhone:</strong> In Safari unten auf <em>Teilen</em> (Quadrat mit Pfeil) tippen, dann <em>Zum Home-Bildschirm</em>.</p>
      <p><strong>Android:</strong> In Chrome oben rechts auf die drei Punkte, dann <em>Zum Startbildschirm hinzufügen</em>.</p>
      <p class="klein">Danach funktioniert die App auch ohne Internet (außer Karte und Wetter).</p>
    </section>
    <section class="karte-box">
      <h2 class="box-titel">🧹 Zurücksetzen</h2>
      <div class="knopf-reihe">
        <button type="button" class="knopf knopf--hell" id="reset-plan">Haken im Plan entfernen</button>
        <button type="button" class="knopf knopf--gefahr" id="reset-alles">Alles löschen</button>
      </div>
    </section>
    <p class="fuss">Version ${APP_VERSION}</p>`;

  inhalt.querySelectorAll('[data-schrift]').forEach((b) => b.addEventListener('click', () => {
    speicher.schreiben('schrift', b.dataset.schrift);
    schriftAnwenden(); zeigen();
  }));
  $('#reset-plan').addEventListener('click', () => {
    const vorher = speicher.lesen('erledigt', []);
    speicher.schreiben('erledigt', []);
    rueckgaengig('Plan-Haken entfernt.', () => speicher.schreiben('erledigt', vorher));
  });
  $('#reset-alles').addEventListener('click', () => {
    const btn = $('#reset-alles');
    if (btn.dataset.sicher !== '1') {
      btn.dataset.sicher = '1';
      btn.textContent = 'Wirklich alles löschen? Nochmal tippen';
      return;
    }
    speicher.loeschenAlles();
    schriftAnwenden();
    meldung('Alles gelöscht.');
    location.hash = '#heute';
  });
}

/* ================================================================
   Router
   ================================================================ */
const SEITEN = {
  heute: seiteHeute, plan: seitePlan, karte: seiteKarte, orte: seiteOrte, koffer: seiteKoffer,
  sprache: seiteSprache, wissen: seiteWissen, hilfe: seiteHilfe, tagebuch: seiteTagebuch,
  einstellungen: seiteEinstellungen, muenze: seiteMuenze
};
// Unterseiten, die im Menü zu "Heute" gehören
const MENUE_ZUORDNUNG = { sprache: 'heute', wissen: 'heute', hilfe: 'heute', tagebuch: 'heute', einstellungen: 'heute', muenze: 'heute' };

const ZURUECK_NAMEN = { heute: 'zu Heute', plan: 'zum Plan', orte: 'zu den Orten', koffer: 'zu den Listen' };
const scrollMerker = {};
let herkunft = null;   // Seite, von der man kam (für "← Zurück")

window.addEventListener('hashchange', (e) => {
  const alt = new URL(e.oldURL).hash || '#heute';
  scrollMerker[alt] = window.scrollY;
  herkunft = alt;
});

let letzteSeite = null;
function zeigen() {
  const [roh, param] = location.hash.replace(/^#/, '').split('/');
  const seite = SEITEN[roh] ? roh : 'heute';
  const istKarte = seite === 'karte';

  $('#karte-seite').hidden = !istKarte;
  inhalt.hidden = istKarte;
  document.body.classList.toggle('auf-karte', istKarte);

  const menue = MENUE_ZUORDNUNG[seite] || seite;
  document.querySelectorAll('.leiste__punkt').forEach((a) => {
    const aktiv = a.dataset.seite === menue;
    a.classList.toggle('leiste__punkt--aktiv', aktiv);
    if (aktiv) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });

  kopfAktualisieren(seite);
  SEITEN[seite](param ? decodeURIComponent(param) : undefined);

  // "← Zurück": Unterseiten führen zu Heute, die Karte (mit Ort/Tag) dorthin, woher man kam
  const herkunftSeite = (herkunft || '').replace(/^#/, '').split('/')[0];
  if (MENUE_ZUORDNUNG[seite]) {
    inhalt.insertAdjacentHTML('afterbegin', '<a class="zurueck" href="#heute">← Zurück zu Heute</a>');
  }
  const kz = $('#karte-zurueck');
  kz.hidden = !(istKarte && param && ZURUECK_NAMEN[herkunftSeite]);
  if (!kz.hidden) kz.textContent = `← Zurück ${ZURUECK_NAMEN[herkunftSeite]}`;

  // Scroll-Position: Kommt man von der Karte oder einer Unterseite zurück, steht man wieder an derselben Stelle.
  const kamVonDetail = herkunftSeite === 'karte' || MENUE_ZUORDNUNG[herkunftSeite];
  const hash = location.hash || '#heute';
  if (kamVonDetail && scrollMerker[hash] != null && letzteSeite !== `${seite}/${param}`) {
    requestAnimationFrame(() => window.scrollTo(0, scrollMerker[hash]));
  } else if (letzteSeite !== `${seite}/${param}` && letzteSeite?.split('/')[0] !== seite) {
    window.scrollTo(0, 0);
  }
  letzteSeite = `${seite}/${param}`;
}

$('#karte-zurueck').addEventListener('click', () => {
  if (herkunft) history.back(); else location.hash = '#plan';
});

window.addEventListener('hashchange', zeigen);
// Kopfzeile (Begrüßung) und "Als Nächstes" alle paar Minuten auffrischen
setInterval(() => { if (!location.hash || location.hash === '#heute') zeigen(); }, 5 * 60 * 1000);

schriftAnwenden();
zeigen();
window.__appStarted = true;

/* ---------- Neue Version verfügbar ---------- */
const startZeit = Date.now();
if ('serviceWorker' in navigator) {
  let schonGeladen = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (schonGeladen) return;
    schonGeladen = true;
    // Direkt nach dem Öffnen still neu laden, sonst freundlich fragen (kein ungeplantes Springen)
    if (Date.now() - startZeit < 8000) { location.reload(); return; }
    const el = $('#meldung');
    el.innerHTML = 'Es gibt eine neue Version der App. <button type="button" class="meldung__knopf">Jetzt laden</button>';
    el.hidden = false;
    el.querySelector('button').addEventListener('click', () => location.reload(), { once: true });
  });
}

/* ---------- Service Worker (Offline & "App" auf dem Startbildschirm) ---------- */
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').then((reg) => {
      // Beim Zurückkehren in die App nach einer neuen Version schauen
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
    }).catch((err) => console.warn('[SW]', err));
  });
}
