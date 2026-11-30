/** Clave de un texto hablado: la misma al generar los audios y al reproducirlos. */
export function audioKey(text) {
  return String(text ?? '').replace(/\*/g, '').normalize('NFC').replace(/\s+/g, ' ').trim();
}
