const KEY = 'srpski.progress.v1';

export function emptyProgress() {
  return {
    version: 1,
    settings: { name: '', voiceURI: '', rate: 0.85, allowFallbackVoice: false, speechScript: 'auto' },
    lessons: {}, // "unitId/lessonId" -> { done, best, attempts, lastAt }
    units: {}, // unitId -> { testPassed, testBest }
    words: {}, // "unitId:wordId" -> { status, box, due, right, wrong, seenAt }
    items: {}, // exercise ref -> { box, due, right, wrong }
    stats: { answers: 0, correct: 0, timeMs: 0, days: {} },
    lastLesson: null,
  };
}

/** Completa los campos que falten en un progreso guardado. */
export function normalizeProgress(data) {
  const base = emptyProgress();
  return {
    ...base,
    ...data,
    settings: { ...base.settings, ...(data.settings || {}) },
    stats: { ...base.stats, ...(data.stats || {}) },
  };
}

export function loadProgress() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyProgress();
    return normalizeProgress(JSON.parse(raw));
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    /* storage full or unavailable: ignore */
  }
}

export function clearProgress() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
