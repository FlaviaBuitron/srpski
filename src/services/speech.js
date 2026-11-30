// Audio: primero los archivos grabados (audio.js). Si falta alguno, la API SpeechSynthesis
// del navegador con una voz serbia (sr / sr-Latn-RS).
import { audioUrl, playFiles, stopAudio } from './audio.js';

const FALLBACK_LANGS = ['hr', 'bs', 'sh'];

let voicesCache = [];
const listeners = new Set();

function refresh() {
  if (!('speechSynthesis' in window)) return;
  voicesCache = window.speechSynthesis.getVoices() || [];
  listeners.forEach((fn) => fn(voicesCache));
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  refresh();
  window.speechSynthesis.addEventListener?.('voiceschanged', refresh);
  // Algunos navegadores cargan las voces tarde.
  setTimeout(refresh, 300);
  setTimeout(refresh, 1500);
}

export function onVoicesChanged(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function speechSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

const lang = (v) => (v.lang || '').toLowerCase().replace('_', '-');

export function serbianVoices() {
  return voicesCache.filter((v) => lang(v).startsWith('sr'));
}

export function fallbackVoices() {
  return voicesCache.filter((v) => FALLBACK_LANGS.some((l) => lang(v).startsWith(l)));
}

/** Devuelve la voz a usar según las preferencias, o null si no hay audio disponible. */
export function pickVoice(settings = {}) {
  const sr = serbianVoices();
  const pool = sr.length ? sr : settings.allowFallbackVoice ? fallbackVoices() : [];
  if (!pool.length) return null;
  const chosen = pool.find((v) => v.voiceURI === settings.voiceURI);
  if (chosen) return chosen;
  // Preferimos voces naturales (en línea) de Edge, que suenan mucho mejor.
  return pool.find((v) => /natural|online/i.test(v.name)) || pool[0];
}

// Muchas voces serbias del navegador (p. ej. «sr-RS» en Edge) solo leen bien el
// alfabeto cirílico: con texto latino pronuncian «č, ć, š, ž, đ» como si fuera inglés.
// Por eso, solo para el motor de voz, el texto se convierte internamente a cirílico.
// Nunca se muestra en pantalla. Los caracteres se generan por código Unicode.
const LATIN_TO_CYR = [
  ['dž', 0x040f], ['lj', 0x0409], ['nj', 0x040a],
  ['a', 0x0410], ['b', 0x0411], ['v', 0x0412], ['g', 0x0413], ['d', 0x0414], ['đ', 0x0402],
  ['e', 0x0415], ['ž', 0x0416], ['z', 0x0417], ['i', 0x0418], ['j', 0x0408], ['k', 0x041a],
  ['l', 0x041b], ['m', 0x041c], ['n', 0x041d], ['o', 0x041e], ['p', 0x041f], ['r', 0x0420],
  ['s', 0x0421], ['t', 0x0422], ['ć', 0x040b], ['u', 0x0423], ['f', 0x0424], ['h', 0x0425],
  ['c', 0x0426], ['č', 0x0427], ['š', 0x0428],
];
const LETTER_MAP = new Map();
for (const [lat, code] of LATIN_TO_CYR) {
  const upper = String.fromCharCode(code);
  LETTER_MAP.set(lat, upper.toLowerCase());
  LETTER_MAP.set(lat.toUpperCase(), upper); // DŽ, LJ, NJ
  if (lat.length === 2) LETTER_MAP.set(lat[0].toUpperCase() + lat[1], upper); // Dž, Lj, Nj
}
const LETTER_RE = /dž|lj|nj|[a-zđžćčš]/gi;

export function toSpeechCyrillic(text) {
  return text.replace(LETTER_RE, (m) => LETTER_MAP.get(m) ?? LETTER_MAP.get(m.toLowerCase()) ?? m);
}

const isLatinVoice = (voice) => /latn|latin/i.test(`${voice.lang} ${voice.name}`);
const isSerbianVoice = (voice) => lang(voice).startsWith('sr');

/** Decide si el texto se envía en cirílico al motor de voz. */
export function usesCyrillicSpeech(voice, settings = {}) {
  if (!voice || !isSerbianVoice(voice)) return false; // voces croatas/bosnias leen latino
  const mode = settings.speechScript || 'auto';
  if (mode === 'latin') return false;
  if (mode === 'cyrillic') return true;
  return !isLatinVoice(voice);
}

function utterance(text, voice, rate, settings) {
  const u = new SpeechSynthesisUtterance(usesCyrillicSpeech(voice, settings) ? toSpeechCyrillic(text) : text);
  u.lang = voice.lang;
  u.rate = rate;
  try {
    u.voice = voice;
  } catch {
    /* algunos navegadores rechazan la voz: se usa el idioma */
  }
  return u;
}

function stopSynthesis() {
  try {
    if (speechSupported()) window.speechSynthesis.cancel();
  } catch {
    /* ignorar */
  }
}

// El audio es complementario: cualquier fallo se ignora para no interrumpir la lección.
function synthesize(texts, settings, rate) {
  if (!speechSupported()) return false;
  const voice = pickVoice(settings);
  if (!voice) return false;
  try {
    stopAudio();
    window.speechSynthesis.cancel();
    texts.forEach((t) => window.speechSynthesis.speak(utterance(t, voice, rate, settings)));
    return true;
  } catch {
    return false;
  }
}

const speechRate = (settings, rate) => rate ?? settings.rate ?? 0.85;

export function speak(text, settings = {}, { rate } = {}) {
  if (!text) return false;
  const r = speechRate(settings, rate);
  const url = audioUrl(text);
  if (!url) return synthesize([text], settings, r);
  stopSynthesis();
  playFiles([url], r, () => synthesize([text], settings, r));
  return true;
}

/** Reproduce varias frases seguidas (diálogos). */
export function speakSequence(texts, settings = {}) {
  const r = speechRate(settings);
  const urls = texts.map(audioUrl);
  const found = urls.filter(Boolean);
  // Si falta alguna frase, mejor todo el diálogo con la misma voz del navegador.
  if (found.length < texts.length && synthesize(texts, settings, r)) return true;
  if (!found.length) return false;
  stopSynthesis();
  playFiles(found, r, (i) => synthesize(texts.slice(i), settings, r));
  return true;
}

/** Prueba de voz con diagnóstico visible: informa de qué pasa en cada fase. */
export function speakTest(text, settings = {}, onStatus = () => {}) {
  if (audioUrl(text)) {
    speak(text, settings);
    return onStatus('Reproduciendo el audio de prueba. Si no oyes nada, sube el volumen.');
  }
  if (!speechSupported()) return onStatus('Este navegador no admite síntesis de voz.');
  const voice = pickVoice(settings);
  if (!voice) return onStatus('No hay ninguna voz serbia seleccionable en este navegador.');
  onStatus(`Usando la voz «${voice.name}» (${voice.lang}). Escuchando…`);
  let started = false;
  try {
    window.speechSynthesis.cancel();
    const u = utterance(text, voice, settings.rate ?? 0.85, settings);
    u.onstart = () => {
      started = true;
      onStatus(`Reproduciendo con «${voice.name}».`);
    };
    u.onend = () => onStatus(`Listo. Si no has oído nada, revisa el volumen.`);
    u.onerror = (e) => onStatus(`Error de la voz: ${e.error || 'desconocido'}. Prueba otra voz o el otro modo de lectura.`);
    window.speechSynthesis.speak(u);
    setTimeout(() => {
      if (!started) onStatus(`La voz «${voice.name}» no ha arrancado. Prueba otra voz de la lista.`);
    }, 4000);
  } catch (err) {
    onStatus(`No se pudo reproducir: ${err?.message || err}`);
  }
}

export function stopSpeech() {
  stopAudio();
  stopSynthesis();
}
