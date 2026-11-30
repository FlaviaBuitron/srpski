import { orderedLessons } from '../services/content.js';

/** Cálculos derivados del progreso: siguiente lección, porcentajes, etc. */
export function lessonDone(progress, unitId, lessonId) {
  return !!progress.lessons[`${unitId}/${lessonId}`]?.done;
}

export function unitStats(progress, unit) {
  const done = unit.lessons.filter((l) => lessonDone(progress, unit.id, l.id)).length;
  return {
    done,
    total: unit.lessons.length,
    pct: Math.round((done / unit.lessons.length) * 100),
    completed: !!progress.units[unit.id]?.testPassed,
    testBest: progress.units[unit.id]?.testBest || 0,
  };
}

export function nextLesson(content, progress) {
  const list = orderedLessons(content);
  const first = list.find(({ unit, lesson }) => !lessonDone(progress, unit.id, lesson.id));
  if (first) return first;
  // Si todas están hechas, la evaluación de una unidad no superada.
  return list.find(({ unit, lesson }) => lesson.type === 'test' && !progress.units[unit.id]?.testPassed) || null;
}

export function levelStats(content, progress, levelId) {
  const level = content.index.levels.find((l) => l.id === levelId);
  const units = (level.unitIds || []).map((id) => content.units[id]);
  const lessons = units.flatMap((u) => u.lessons.map((l) => [u.id, l.id]));
  const done = lessons.filter(([u, l]) => lessonDone(progress, u, l)).length;
  return {
    units: units.length,
    unitsDone: units.filter((u) => progress.units[u.id]?.testPassed).length,
    lessons: lessons.length,
    lessonsDone: done,
    pct: lessons.length ? Math.round((done / lessons.length) * 100) : 0,
  };
}

export function formatMinutes(ms) {
  const min = Math.round(ms / 60000);
  if (min < 60) return `${min} min`;
  return `${Math.floor(min / 60)} h ${min % 60} min`;
}

export function streak(progress) {
  const days = progress.stats.days;
  let n = 0;
  const d = new Date();
  if (!days[d.toISOString().slice(0, 10)]) d.setDate(d.getDate() - 1);
  while (days[d.toISOString().slice(0, 10)]) {
    n += 1;
    d.setDate(d.getDate() - 1);
  }
  return n;
}
