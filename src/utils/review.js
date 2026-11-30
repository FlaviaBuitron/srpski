import { allWords, resolveExercise } from '../services/content.js';
import { isDue, priority } from '../services/srs.js';

/** Selecciona lo que toca repasar: palabras y ejercicios con fecha de repaso vencida. */
export function collectReview(content, progress, { maxWords = 12, maxItems = 6, practiceIfEmpty = false } = {}) {
  const now = Date.now();
  const words = allWords(content);
  const byKey = Object.fromEntries(words.map((w) => [w.key, w]));
  const seen = Object.entries(progress.words).filter(([k]) => byKey[k]);
  let dueWords = seen
    .filter(([, e]) => isDue(e, now))
    .sort((a, b) => priority(b[1], now) - priority(a[1], now))
    .slice(0, maxWords)
    .map(([k]) => byKey[k]);
  const dueItems = Object.entries(progress.items)
    .filter(([, e]) => isDue(e, now))
    .sort((a, b) => priority(b[1], now) - priority(a[1], now))
    .map(([ref]) => ({ ref, ex: resolveExercise(content, ref) }))
    .filter((x) => x.ex)
    .slice(0, maxItems);

  let extra = false;
  if (practiceIfEmpty && dueWords.length + dueItems.length === 0 && seen.length) {
    // Práctica libre: las palabras vistas más débiles.
    dueWords = seen
      .sort((a, b) => a[1].box - b[1].box || b[1].wrong - a[1].wrong)
      .slice(0, 10)
      .map(([k]) => byKey[k]);
    extra = true;
  }
  return { dueWords, dueItems, pool: words, extra, seenCount: seen.length };
}
