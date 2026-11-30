// Reúne todos los textos serbios que la app puede reproducir, para generar sus audios.
import { audioKey } from './audioKey.js';

export const TEST_PHRASE = 'Dobar dan! Kako ste? Ja učim srpski. Čaša, ćevapi, šuma, žaba, đak, džem, ljubav, njegov.';

/** Textos de un ejercicio que están en campos distintos de «sr». */
function exerciseTexts(e) {
  switch (e.type) {
    case 'choice': {
      const textLang = e.textLang || 'sr';
      const optionsLang = e.optionsLang || (e.textLang === 'es' ? 'sr' : 'es');
      return [...(e.text && textLang === 'sr' ? [e.text] : []), ...(optionsLang === 'sr' ? e.options || [] : [])];
    }
    case 'listen':
      return (e.optionsLang || 'sr') === 'sr' ? e.options || [] : [];
    case 'dialogue':
      return typeof e.blank === 'number' ? e.options || [] : [];
    case 'translate':
      return e.from === 'sr' ? [e.text] : [];
    case 'match':
      return (e.pairs || []).map((p) => p[0]);
    case 'fill': {
      const answer = typeof e.answer === 'string' ? e.answer : e.options?.[e.answer];
      return e.text && answer ? [e.text.replace(/_{2,}/, answer)] : [];
    }
    default:
      return [];
  }
}

export function collectSpokenTexts(documents) {
  const found = new Set();
  const add = (t) => {
    if (typeof t === 'string' && audioKey(t)) found.add(audioKey(t));
  };
  const walk = (node) => {
    if (Array.isArray(node)) return node.forEach(walk);
    if (!node || typeof node !== 'object') return;
    add(node.sr);
    exerciseTexts(node).forEach(add);
    Object.values(node).forEach(walk);
  };
  documents.forEach(walk);
  add(TEST_PHRASE);
  return [...found].sort();
}
