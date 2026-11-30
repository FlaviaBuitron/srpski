import { loadAudioManifest } from './audio.js';

// Carga el contenido educativo desde /public/content (JSON).
// Al estar fuera del código, se puede añadir o editar una unidad sin recompilar.
const base = import.meta.env.BASE_URL || './';

async function getJSON(path) {
  const res = await fetch(`${base}content/${path}`, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`No se pudo cargar ${path} (${res.status})`);
  return res.json();
}

export async function loadAllContent() {
  const audio = loadAudioManifest();
  const index = await getJSON('index.json');
  const grammar = await getJSON('grammar.json');
  const units = {};
  for (const level of index.levels) {
    if (level.status !== 'available') continue;
    const loaded = await Promise.all(level.units.map((file) => getJSON(file)));
    level.unitIds = loaded.map((u) => u.id);
    loaded.forEach((u, i) => {
      u.level = level.id;
      u.order = i;
      units[u.id] = u;
    });
  }
  await audio;
  return { index, grammar, units };
}

/** Todas las palabras del curso con un id global "unidad:palabra". */
export function allWords(content) {
  const out = [];
  for (const level of content.index.levels) {
    for (const uid of level.unitIds || []) {
      const unit = content.units[uid];
      unit.vocab.forEach((w) => out.push({ ...w, key: `${uid}:${w.id}`, unitId: uid, unitTitle: unit.title, unitNumber: unit.number }));
    }
  }
  return out;
}

export function orderedLessons(content) {
  const list = [];
  for (const level of content.index.levels) {
    for (const uid of level.unitIds || []) {
      const unit = content.units[uid];
      unit.lessons.forEach((l) => list.push({ unit, lesson: l, key: `${uid}/${l.id}` }));
    }
  }
  return list;
}

/** Resuelve una referencia a un ejercicio guardado para repasarlo. */
export function resolveExercise(content, ref) {
  if (ref.startsWith('g:')) {
    const [tid, idx] = ref.slice(2).split('#');
    const topic = content.grammar.topics.find((t) => t.id === tid);
    return topic?.exercises?.[Number(idx)] || null;
  }
  const [path, idx] = ref.split('#');
  const [uid, lid] = path.split('/');
  const lesson = content.units[uid]?.lessons.find((l) => l.id === lid);
  return lesson?.exercises?.[Number(idx)] || null;
}
