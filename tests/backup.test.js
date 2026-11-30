import test from 'node:test';
import assert from 'node:assert/strict';
import { backupFileName, mergeImported, parseBackup, serializeProgress } from '../src/utils/backup.js';
import { emptyProgress } from '../src/services/storage.js';

const now = new Date(2026, 10, 30, 10, 0);
function sample() {
  const p = emptyProgress();
  p.settings.name = 'Ana';
  p.words['u01:a'] = { box: 2, right: 3, wrong: 1, due: 123, seenAt: 100 };
  p.lessons['u01/l1'] = { done: true, attempts: 1, best: 0.9, lastAt: 100 };
  p.units.u01 = { testPassed: true, testBest: 0.8 };
  p.items['g:x#0'] = { box: 1, due: 5, right: 0, wrong: 1 };
  p.stats = { answers: 4, correct: 3, timeMs: 5000, days: { '2026-11-30': { answers: 4, correct: 3, timeMs: 5000 } } };
  p.lastLesson = 'u01/l1';
  return p;
}
const wrap = (progress, extra = {}) => JSON.stringify({ app: 'srpski', kind: 'progress', version: 1, progress, ...extra });

test('exportar e importar devuelve el mismo progreso', () => {
  assert.deepEqual(parseBackup(serializeProgress(sample(), now)), sample());
});

test('el nombre del archivo lleva la fecha local', () => {
  assert.equal(backupFileName(now), 'srpski-progreso-2026-11-30.json');
});

test('rechaza archivos ajenos, rotos o con datos corruptos', () => {
  const corrupt = (change) => {
    const p = sample();
    change(p);
    return wrap(p);
  };
  const bad = [
    '',
    'hola',
    'null',
    '[]',
    '{"nombre":"otra cosa"}',
    wrap(sample(), { version: 2 }),
    wrap(sample(), { app: 'otra' }),
    wrap(null),
    wrap({}),
    corrupt((p) => (p.words = [])),
    corrupt((p) => (p.lessons = 'x')),
    corrupt((p) => (p.words['u01:a'] = null)),
    corrupt((p) => (p.words['u01:a'].box = 'dos')),
    corrupt((p) => (p.stats.answers = null)),
    corrupt((p) => (p.stats.days['2026-11-30'] = 7)),
    corrupt((p) => (p.settings = null)),
    corrupt((p) => (p.settings.rate = 'rápido')),
    corrupt((p) => (p.settings.name = 5)),
    corrupt((p) => (p.lastLesson = {})),
  ];
  for (const text of bad) assert.throws(() => parseBackup(text), /copia de progreso/, text.slice(0, 60));
});

test('importar sustituye el progreso pero conserva la voz de este dispositivo', () => {
  const current = sample();
  current.words['u02:b'] = { box: 1, right: 0, wrong: 0, due: 1, seenAt: 1 };
  Object.assign(current.settings, { voiceURI: 'local', speechScript: 'latin', allowFallbackVoice: true });
  const imported = sample();
  Object.assign(imported.settings, { name: 'Eva', rate: 1, voiceURI: 'ajena' });
  const merged = mergeImported(current, imported);
  assert.deepEqual(Object.keys(merged.words), ['u01:a']);
  assert.deepEqual(merged.settings, { name: 'Eva', rate: 1, voiceURI: 'local', speechScript: 'latin', allowFallbackVoice: true });
});
