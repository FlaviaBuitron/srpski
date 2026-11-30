// Copia del progreso en un archivo, para pasarlo de un dispositivo a otro.
import { normalizeProgress } from '../services/storage.js';

const DEVICE_SETTINGS = ['voiceURI', 'speechScript', 'allowFallbackVoice'];

export function backupFileName(now) {
  const two = (n) => String(n).padStart(2, '0');
  return `srpski-progreso-${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}.json`;
}

export function serializeProgress(progress, now) {
  return JSON.stringify({ app: 'srpski', kind: 'progress', version: 1, exportedAt: now.toISOString(), progress });
}

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isValue = (v) => typeof v === 'boolean' || Number.isFinite(v);
/** Mapa de entradas cuyos campos son todos números o booleanos. */
const isTable = (t) => isObject(t) && Object.values(t).every((e) => isObject(e) && Object.values(e).every(isValue));

function isProgress(p) {
  if (!isObject(p) || !isObject(p.settings) || !isObject(p.stats)) return false;
  if (![p.lessons, p.units, p.words, p.items, p.stats.days].every(isTable)) return false;
  if (![p.stats.answers, p.stats.correct, p.stats.timeMs].every(Number.isFinite)) return false;
  if (p.lastLesson !== null && typeof p.lastLesson !== 'string') return false;
  const { settings } = normalizeProgress({});
  return Object.entries(p.settings).every(([k, v]) => !(k in settings) || (typeof v === typeof settings[k] && (typeof v !== 'number' || Number.isFinite(v))));
}

export function parseBackup(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = null;
  }
  if (data?.app !== 'srpski' || data.kind !== 'progress') throw new Error('Este archivo no es una copia de progreso de Srpski.');
  if (data.version !== 1) throw new Error('Esta copia de progreso es de una versión que la web no reconoce.');
  if (!isProgress(data.progress)) throw new Error('La copia de progreso está dañada y no se ha importado.');
  return normalizeProgress(data.progress);
}

/** El progreso importado sustituye al actual; la elección de voz es propia de cada dispositivo. */
export function mergeImported(current, imported) {
  const settings = { ...imported.settings };
  DEVICE_SETTINGS.forEach((k) => (settings[k] = current.settings[k]));
  return { ...imported, settings };
}
