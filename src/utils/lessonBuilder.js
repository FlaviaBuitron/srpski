// Convierte los datos de una lección (JSON) en una secuencia de pasos para el reproductor.
import { pick, sample, shuffle } from './random.js';

const withKey = (unit, w) => ({ ...w, key: `${unit.id}:${w.id}`, unitId: unit.id });

function distractors(word, pool, n, field) {
  // Nunca usar como distractor una palabra con la misma forma o el mismo significado (p. ej. sto = cien / mesa).
  const valid = (w) => w.key !== word.key && w[field] !== word[field] && w.sr.toLowerCase() !== word.sr.toLowerCase() && w.es !== word.es;
  const same = pool.filter((w) => valid(w) && w.cat === word.cat);
  const other = pool.filter((w) => valid(w) && w.cat !== word.cat);
  const chosen = [...shuffle(same), ...shuffle(other)];
  const seen = new Set([word[field]]);
  const out = [];
  for (const w of chosen) {
    if (seen.has(w[field])) continue;
    seen.add(w[field]);
    out.push(w);
    if (out.length === n) break;
  }
  return out;
}

function choiceFrom(word, pool, field) {
  const opts = shuffle([word, ...distractors(word, pool, 3, field)]);
  return { opts, answer: opts.findIndex((o) => o.key === word.key) };
}

/** Ejercicios generados automáticamente a partir del vocabulario. */
export function vocabExercise(word, pool, kind) {
  const k = kind || pick(['sr-es', 'es-sr', 'write', 'listen', ...(word.img ? ['picture'] : [])]);
  if (k === 'picture' && word.img) {
    const imgPool = pool.filter((w) => w.img);
    const { opts, answer } = choiceFrom(word, imgPool, 'img');
    return { type: 'picture', question: 'Selecciona la imagen correcta', text: word.sr, options: opts.map((o) => ({ img: o.img, label: o.es })), answer, wordKey: word.key };
  }
  if (k === 'es-sr') {
    const { opts, answer } = choiceFrom(word, pool, 'sr');
    return { type: 'choice', question: '¿Cómo se dice en serbio?', text: word.es, textLang: 'es', options: opts.map((o) => o.sr), optionsLang: 'sr', answer, wordKey: word.key };
  }
  if (k === 'write') {
    return { type: 'write', question: 'Escribe en serbio', es: word.es, img: word.img, answers: [word.sr, ...(word.alt || [])], wordKey: word.key };
  }
  if (k === 'listen') {
    const { opts, answer } = choiceFrom(word, pool, 'sr');
    return { type: 'listen', question: '¿Qué has escuchado?', sr: word.sr, options: opts.map((o) => o.sr), answer, wordKey: word.key };
  }
  const { opts, answer } = choiceFrom(word, pool, 'es');
  return { type: 'choice', question: '¿Qué significa?', text: word.sr, textLang: 'sr', options: opts.map((o) => o.es), answer, wordKey: word.key };
}

export function matchExercise(words) {
  const useImg = words.every((w) => w.img);
  return {
    type: 'match',
    question: useImg ? 'Relaciona cada imagen con su palabra' : 'Relaciona las parejas',
    pairs: words.map((w) => [w.sr, useImg ? `${w.img}` : w.es, w.es]),
    rightIsImage: useImg,
    wordKeys: words.map((w) => w.key),
  };
}

/** Baraja las opciones (en los datos la correcta suele ir primero) y recalcula el índice. */
function shuffleOptions(e) {
  if (!Array.isArray(e.options) || e.keepOrder) return e;
  const order = shuffle(e.options.map((_, i) => i));
  const options = order.map((i) => e.options[i]);
  if (typeof e.answer === 'number') return { ...e, options, answer: order.indexOf(e.answer) };
  return { ...e, options };
}

const ex = (exercise, ref) => ({ kind: 'exercise', ex: shuffleOptions(exercise), ref });

function authored(unit, lesson) {
  return (lesson.exercises || []).map((e, i) => ex(e, `${unit.id}/${lesson.id}#${i}`));
}

export function unitWords(unit) {
  return unit.vocab.map((w) => withKey(unit, w));
}

export function buildLessonSteps(unit, lesson, coursePool, levelUnits = [unit]) {
  const words = unitWords(unit);
  const pool = words.length >= 6 ? words : [...words, ...coursePool];
  const steps = [];

  if (lesson.type === 'vocab') {
    const ids = lesson.words || unit.vocab.map((w) => w.id);
    const lw = ids.map((id) => words.find((w) => w.id === id)).filter(Boolean);
    for (let i = 0; i < lw.length; i += 4) {
      const group = lw.slice(i, i + 4);
      group.forEach((w) => steps.push({ kind: 'teach-word', word: w }));
      const practice = group.map((w, j) => ex(vocabExercise(w, pool, j % 2 ? 'sr-es' : w.img ? 'picture' : 'es-sr')));
      if (group.length >= 3) practice.push(ex(matchExercise(group)));
      steps.push(...shuffle(practice));
    }
    sample(lw, Math.min(3, lw.length)).forEach((w) => steps.push(ex(vocabExercise(w, pool, 'write'))));
    sample(lw, Math.min(2, lw.length)).forEach((w) => steps.push(ex(vocabExercise(w, pool, 'listen'))));
    steps.push(...authored(unit, lesson));
    return { steps, introduce: lw.map((w) => w.key) };
  }

  if (lesson.type === 'expressions') {
    const idx = lesson.expressions || unit.expressions.map((_, i) => i);
    idx.forEach((i) => unit.expressions[i] && steps.push({ kind: 'teach-expr', expr: unit.expressions[i] }));
    const dlg = unit.dialogues?.find((d) => d.id === lesson.dialogue);
    if (dlg) steps.push({ kind: 'dialogue-read', dialogue: dlg });
    steps.push(...authored(unit, lesson));
    return { steps, introduce: [] };
  }

  if (lesson.type === 'grammar') {
    const idx = lesson.grammar || unit.grammar.map((_, i) => i);
    idx.forEach((i) => unit.grammar[i] && steps.push({ kind: 'grammar', section: unit.grammar[i], topicRefs: unit.grammarRefs || [] }));
    steps.push(...authored(unit, lesson));
    return { steps, introduce: [] };
  }

  if (lesson.type === 'test') {
    // Evaluación de unidad, o del nivel completo si scope = "level".
    const units = lesson.scope === 'level' ? levelUnits : [unit];
    const total = lesson.count || 15;
    const all = units.flatMap((u) => u.lessons.filter((l) => l.type !== 'test').flatMap((l) => authored(u, l)));
    const testWords = units.flatMap(unitWords);
    const nVocab = Math.round(total / 3);
    const chosen = sample(all, total - nVocab);
    const kinds = ['write', 'es-sr', 'listen', 'sr-es'];
    const vocab = sample(testWords, nVocab).map((w, i) => ex(vocabExercise(w, testWords.length >= 6 ? testWords : pool, kinds[i % kinds.length])));
    steps.push(...shuffle([...chosen, ...vocab, ...authored(unit, lesson)]));
    return { steps, introduce: [] };
  }

  // practice / listening / dialogue lessons: solo ejercicios escritos a mano
  const dlg = unit.dialogues?.find((d) => d.id === lesson.dialogue);
  if (dlg) steps.push({ kind: 'dialogue-read', dialogue: dlg });
  steps.push(...authored(unit, lesson));
  return { steps, introduce: [] };
}

/** Sesión de práctica de un tema de gramática. */
export function buildGrammarSteps(topic) {
  return shuffle((topic.exercises || []).map((e, i) => ex(e, `g:${topic.id}#${i}`)));
}

/** Sesión de repaso con repetición espaciada. */
export function buildReviewSteps({ dueWords, dueItems, pool }) {
  const steps = dueWords.map((w) => ex(vocabExercise(w, pool)));
  dueItems.forEach(({ ex: e, ref }) => steps.push(ex(e, ref)));
  return shuffle(steps);
}
