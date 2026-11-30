// Comparación de respuestas: ignora mayúsculas, puntuación y espacios,
// pero respeta las letras serbias č, ć, š, ž, đ.
const PUNCT = /[.,!?¿¡;:"“”„«»()…\-–—]/g;

export function normalize(text) {
  return (text || '')
    .normalize('NFC')
    .toLowerCase()
    .replace(/[’`´]/g, "'")
    .replace(PUNCT, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Para español somos indulgentes con las tildes.
export function normalizeEs(text) {
  return normalize(text).normalize('NFD').replace(/[̀-ͯ]/g, '').normalize('NFC');
}

// Quita diacríticos serbios para detectar "casi aciertos".
export function stripSerbian(text) {
  return normalize(text)
    .replace(/dž/g, 'dz')
    .replace(/đ/g, 'dj')
    .replace(/[čć]/g, 'c')
    .replace(/š/g, 's')
    .replace(/ž/g, 'z');
}

/**
 * Comprueba una respuesta frente a una lista de respuestas válidas.
 * Devuelve { correct, nearMiss } — nearMiss indica que solo fallan los diacríticos.
 */
export function checkAnswer(given, answers, lang = 'sr') {
  const norm = lang === 'es' ? normalizeEs : normalize;
  const g = norm(given);
  if (!g) return { correct: false, nearMiss: false };
  if (answers.some((a) => norm(a) === g)) return { correct: true, nearMiss: false };
  if (lang === 'sr') {
    const gs = stripSerbian(given);
    if (answers.some((a) => stripSerbian(a) === gs)) return { correct: false, nearMiss: true };
  }
  return { correct: false, nearMiss: false };
}

/** Divide una frase en fichas para ejercicios de ordenar palabras. */
export function tokenize(sentence) {
  return (sentence || '')
    .replace(/[.,!?¿¡;:"“”„«»…]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}
