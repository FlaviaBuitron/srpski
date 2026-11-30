import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { clearProgress, emptyProgress, loadProgress, saveProgress } from '../services/storage.js';
import { mergeImported } from '../utils/backup.js';
import { LEARNED_BOX, isDue, schedule, today } from '../services/srs.js';

const ProgressContext = createContext(null);
const DAY = 24 * 60 * 60 * 1000;

export function wordStatus(entry) {
  if (!entry) return 'new';
  return entry.box >= LEARNED_BOX ? 'learned' : 'pending';
}

export function ProgressProvider({ children }) {
  const [progress, setProgress] = useState(loadProgress);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const update = useCallback((fn) => setProgress((p) => fn(structuredClone(p))), []);

  const recordAnswer = useCallback(
    ({ correct, wordKey, ref, timeMs = 0 }) =>
      update((p) => {
        const now = Date.now();
        const day = today();
        p.stats.answers += 1;
        if (correct) p.stats.correct += 1;
        p.stats.timeMs += timeMs;
        const d = (p.stats.days[day] ||= { answers: 0, correct: 0, timeMs: 0 });
        d.answers += 1;
        if (correct) d.correct += 1;
        d.timeMs += timeMs;
        if (wordKey) p.words[wordKey] = schedule(p.words[wordKey], correct, now);
        // Los ejercicios de frases solo entran en el repaso si se fallan alguna vez.
        if (ref && (!correct || p.items[ref])) p.items[ref] = schedule(p.items[ref], correct, now);
        return p;
      }),
    [update]
  );

  const recordTime = useCallback(
    (timeMs) =>
      update((p) => {
        const day = today();
        p.stats.timeMs += timeMs;
        const d = (p.stats.days[day] ||= { answers: 0, correct: 0, timeMs: 0 });
        d.timeMs += timeMs;
        return p;
      }),
    [update]
  );

  const introduceWords = useCallback(
    (keys) =>
      update((p) => {
        const now = Date.now();
        keys.forEach((k) => {
          if (!p.words[k]) p.words[k] = { box: 1, right: 0, wrong: 0, due: now + DAY, seenAt: now };
        });
        return p;
      }),
    [update]
  );

  const setWordStatus = useCallback(
    (key, status) =>
      update((p) => {
        const now = Date.now();
        const e = p.words[key] || { box: 0, right: 0, wrong: 0, seenAt: now };
        if (status === 'learned') {
          e.box = Math.max(e.box, LEARNED_BOX);
          e.due = now + 14 * DAY;
        } else {
          e.box = 0;
          e.due = now;
        }
        p.words[key] = e;
        return p;
      }),
    [update]
  );

  const completeLesson = useCallback(
    (unitId, lessonId, score, isTest) =>
      update((p) => {
        const key = `${unitId}/${lessonId}`;
        const prev = p.lessons[key] || { attempts: 0, best: 0 };
        p.lessons[key] = { done: true, attempts: prev.attempts + 1, best: Math.max(prev.best, score), lastAt: Date.now() };
        if (isTest) {
          const u = p.units[unitId] || { testPassed: false, testBest: 0 };
          u.testBest = Math.max(u.testBest, score);
          if (score >= 0.7) u.testPassed = true;
          p.units[unitId] = u;
        }
        return p;
      }),
    [update]
  );

  const setLastLesson = useCallback((key) => update((p) => ({ ...p, lastLesson: key })), [update]);
  const updateSettings = useCallback((patch) => update((p) => ({ ...p, settings: { ...p.settings, ...patch } })), [update]);
  const importProgress = useCallback((imported) => setProgress((p) => mergeImported(p, imported)), []);
  const resetProgress = useCallback(() => {
    clearProgress();
    setProgress((p) => ({ ...emptyProgress(), settings: p.settings }));
  }, []);

  const dueCount = useMemo(() => {
    const now = Date.now();
    return (
      Object.values(progress.words).filter((e) => isDue(e, now)).length +
      Object.values(progress.items).filter((e) => isDue(e, now)).length
    );
  }, [progress]);

  const value = {
    progress,
    dueCount,
    recordAnswer,
    recordTime,
    introduceWords,
    setWordStatus,
    completeLesson,
    setLastLesson,
    updateSettings,
    resetProgress,
    importProgress,
  };
  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  return useContext(ProgressContext);
}
