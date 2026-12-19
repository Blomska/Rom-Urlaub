/**
 * fotos.js – Fotos fürs Reisetagebuch
 * ------------------------------------------------------------------
 * Fotos werden verkleinert (max. 1600 px, JPEG) und in der IndexedDB
 * des Browsers gespeichert – nur auf diesem Handy. Die Originale bleiben
 * ganz normal in der Galerie des Handys.
 * ------------------------------------------------------------------
 */

const DB_NAME = 'rom-tagebuch';
const STORE = 'fotos';
let dbPromise = null;

function db() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const store = req.result.createObjectStore(STORE, { keyPath: 'id' });
        store.createIndex('tag', 'tag');
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    // Browser bitten, die Fotos nicht automatisch zu löschen
    navigator.storage?.persist?.().catch(() => {});
  }
  return dbPromise;
}

function anfrage(modus, aktion) {
  return db().then((d) => new Promise((resolve, reject) => {
    const tx = d.transaction(STORE, modus);
    const req = aktion(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(req?.result);
    tx.onerror = () => reject(tx.error);
  }));
}

/** Alle Fotos eines Reisetags, älteste zuerst. */
export async function fotosVonTag(tag) {
  const liste = await anfrage('readonly', (s) => s.index('tag').getAll(Number(tag)));
  return (liste || []).sort((a, b) => a.zeit - b.zeit);
}

export function fotoSpeichern(tag, blob) {
  const foto = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, tag: Number(tag), zeit: Date.now(), blob };
  return anfrage('readwrite', (s) => s.put(foto)).then(() => foto);
}

export function fotoLoeschen(id) {
  return anfrage('readwrite', (s) => s.delete(id));
}

/** Verkleinert ein Foto aus der Kamera/Galerie auf max. 1600 px (spart Platz). */
export async function fotoVerkleinern(datei, max = 1600) {
  const bild = await createImageBitmap(datei, { imageOrientation: 'from-image' }).catch(() => createImageBitmap(datei));
  const faktor = Math.min(1, max / Math.max(bild.width, bild.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bild.width * faktor);
  canvas.height = Math.round(bild.height * faktor);
  canvas.getContext('2d').drawImage(bild, 0, 0, canvas.width, canvas.height);
  bild.close?.();
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b || datei), 'image/jpeg', 0.82));
}
