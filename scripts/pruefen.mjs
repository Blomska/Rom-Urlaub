#!/usr/bin/env node
/**
 * scripts/pruefen.mjs – Sicherheitsnetz vor dem Veröffentlichen
 * ------------------------------------------------------------------
 *     node scripts/pruefen.mjs _site
 *
 * Bricht mit Fehler ab, wenn
 *  1. eine Datei aus der App-Liste des Service Workers fehlt,
 *  2. ein Skript nicht lesbar ist (Tippfehler im Code),
 *  3. die Reisedaten unstimmig sind (Tagesplan verweist auf
 *     unbekannten Ort, doppelte IDs, Koordinaten außerhalb Roms …),
 *  4. ein Element fehlt, das app.js per ID sucht.
 * Dann bleibt die alte, funktionierende Version online.
 * ------------------------------------------------------------------
 */
import { readFile, access } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';

const SITE = resolve(process.argv[2] || '.');
const fehler = [];
const da = (p) => access(join(SITE, p)).then(() => true, () => false);

// 1. Service-Worker-Liste
const sw = await readFile(join(SITE, 'sw.js'), 'utf8');
const shell = [...(sw.match(/APP_SHELL\s*=\s*\[([\s\S]*?)\]/)?.[1] || '').matchAll(/'\.\/([^']*)'/g)].map((m) => m[1]).filter(Boolean);
for (const f of shell) if (!(await da(f))) fehler.push(`sw.js: ${f} fehlt`);

// 2. Syntax
for (const f of ['app.js', 'fotos.js', 'sw.js', 'daten/reise.js']) {
  try { execFileSync(process.execPath, ['--check', join(SITE, f)], { stdio: 'pipe' }); }
  catch (e) { fehler.push(`${f}: ${String(e.stderr).split('\n').slice(0, 5).join(' ')}`); }
}

// 3. Reisedaten
try {
  const d = await import(pathToFileURL(join(SITE, 'daten/reise.js')).href);
  const ids = new Set();
  for (const o of d.ORTE) {
    if (ids.has(o.id)) fehler.push(`Ort doppelt: ${o.id}`);
    ids.add(o.id);
    if (!d.KATEGORIEN[o.kat]) fehler.push(`Ort ${o.id}: unbekannte Kategorie "${o.kat}"`);
    if (!(o.lat > 41.6 && o.lat < 42.2 && o.lng > 12.2 && o.lng < 12.8)) fehler.push(`Ort ${o.id}: Koordinaten liegen nicht in Rom`);
  }
  d.TAGE.forEach((t, i) => t.punkte.forEach((p) => {
    if (p.ort && p.ort !== 'hotel' && !ids.has(p.ort)) fehler.push(`Tag ${i + 1} "${p.titel}": Ort "${p.ort}" gibt es nicht`);
  }));
  for (const k of ['start', 'ende']) {
    if (d.REISE[k] && !/^\d{4}-\d{2}-\d{2}$/.test(d.REISE[k])) fehler.push(`REISE.${k} muss wie 2027-04-16 aussehen`);
  }
} catch (e) { fehler.push(`daten/reise.js lässt sich nicht laden: ${e.message}`); }

// 4. IDs
const html = await readFile(join(SITE, 'index.html'), 'utf8');
const app = await readFile(join(SITE, 'app.js'), 'utf8');
const statischeIds = ['inhalt', 'meldung', 'kopf-gruss', 'kopf-titel', 'kopf-unter', 'karte-seite', 'karte', 'karte-filter', 'karte-alle', 'karte-ich', 'karte-hinweis', 'karte-zurueck'];
for (const id of statischeIds) {
  if (!html.includes(`id="${id}"`)) fehler.push(`index.html: id="${id}" fehlt`);
  if (!app.includes(id)) fehler.push(`app.js benutzt ${id} nicht mehr – Liste in pruefen.mjs anpassen`);
}

if (fehler.length) {
  console.error('❌ Nicht veröffentlicht:\n - ' + fehler.join('\n - '));
  process.exit(1);
}
console.log(`✅ Alles in Ordnung (${shell.length} App-Dateien geprüft).`);
