// Audios grabados (public/audio). Se usa un único elemento <audio>: iOS solo deja sonar
// sin toque previo a un elemento que ya se haya reproducido tras un gesto.
import { audioKey } from '../utils/audioKey.js';

const base = import.meta.env?.BASE_URL || './';
const SILENCE = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQIAAACAgA==';

let files = {};
let createElement = () => new Audio();
let element = null;
let current = 0; // cambia con cada reproducción o parada; invalida las anteriores

const player = () => (element ||= createElement());

export function setAudioElementFactory(fn) {
  createElement = fn;
  element = null;
}

/** Carga la lista de audios. Nunca falla: sin ella se usa la voz del navegador. */
export async function loadAudioManifest(fetcher = globalThis.fetch) {
  try {
    const res = await fetcher(`${base}audio/manifest.json`, { cache: 'no-cache' });
    files = (res.ok && (await res.json()).files) || {};
  } catch {
    files = {};
  }
}

export function hasRecordedAudio() {
  return Object.keys(files).length > 0;
}

export function audioUrl(text) {
  const key = audioKey(text);
  return Object.hasOwn(files, key) ? `${base}audio/${files[key]}` : null;
}

/** Reproduce los archivos seguidos. onError(i) avisa de que el archivo i no se pudo reproducir. */
export function playFiles(urls, rate, onError) {
  const token = ++current;
  const audio = player();
  const play = (i) => {
    if (token !== current || i >= urls.length) return;
    audio.src = urls[i];
    // Al cambiar de archivo el navegador restablece la velocidad.
    audio.defaultPlaybackRate = rate;
    audio.playbackRate = rate;
    audio.onended = () => play(i + 1);
    audio.play()?.catch((e) => {
      // NotAllowedError: audio automático bloqueado. AbortError: lo sustituyó otro.
      if (token === current && e?.name !== 'NotAllowedError' && e?.name !== 'AbortError') onError?.(i);
    });
  };
  play(0);
}

export function stopAudio() {
  current += 1;
  element?.pause();
}

export function unlockAudioOnFirstTouch(doc = document) {
  doc.addEventListener(
    'click',
    () => {
      const audio = player();
      if (!audio.paused) return;
      audio.onended = null;
      audio.src = SILENCE;
      audio.play()?.catch(() => {});
    },
    { capture: true, once: true }
  );
}
