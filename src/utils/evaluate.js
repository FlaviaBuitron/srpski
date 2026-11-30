import { checkAnswer } from './answers.js';

const optText = (o) => (typeof o === 'string' ? o : o.label);

/** Devuelve la(s) respuesta(s) aceptada(s) de un ejercicio. */
export function acceptedAnswers(ex) {
  if (ex.answers) return ex.answers;
  if (ex.type === 'listen' && ex.mode === 'type') return [ex.sr, ...(ex.alt || [])];
  if (ex.type === 'fill' && typeof ex.answer === 'string') return [ex.answer, ...(ex.alt || [])];
  return [];
}

export function answerLang(ex) {
  if (ex.type === 'translate') return ex.from === 'sr' ? 'es' : 'sr';
  return 'sr';
}

/** Texto de la solución que se muestra al fallar. */
export function solutionText(ex) {
  switch (ex.type) {
    case 'choice':
    case 'picture':
    case 'listen':
      if (ex.type === 'listen' && ex.mode === 'type') return ex.sr;
      return optText(ex.options[ex.answer]);
    case 'dialogue':
      return optText(ex.options[ex.answer]);
    case 'fill':
      return ex.text.replace(/_{2,}/, typeof ex.answer === 'string' ? ex.answer : ex.options[ex.answer]);
    case 'match':
      return '';
    default:
      return acceptedAnswers(ex)[0] || '';
  }
}

/**
 * Evalúa el valor introducido por el estudiante.
 * value: índice (opciones), texto (escritura) o array de fichas (ordenar).
 */
export function evaluate(ex, value) {
  const solution = solutionText(ex);
  if (ex.type === 'match') return { correct: value.mistakes === 0, solution, mistakes: value.mistakes };

  const usesOptions =
    ['choice', 'picture', 'dialogue'].includes(ex.type) ||
    (ex.type === 'listen' && ex.mode !== 'type') ||
    (ex.type === 'fill' && ex.options);

  if (usesOptions) {
    const correctIndex = typeof ex.answer === 'number' ? ex.answer : ex.options.indexOf(ex.answer);
    return { correct: value === correctIndex, solution };
  }

  const text = Array.isArray(value) ? value.join(' ') : value;
  const res = checkAnswer(text, acceptedAnswers(ex), answerLang(ex));
  return { ...res, solution };
}

/** Si el ejercicio está listo para comprobarse. */
export function hasValue(ex, value) {
  if (value === null || value === undefined) return false;
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === 'string') return value.trim().length > 0;
  return true;
}
