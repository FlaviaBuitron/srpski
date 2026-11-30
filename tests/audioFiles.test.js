import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { collectSpokenTexts } from '../src/utils/spokenTexts.js';

const read = (p) => JSON.parse(readFileSync(new URL(`../public/${p}`, import.meta.url), 'utf8'));

test('cada texto del curso tiene su audio', () => {
  const index = read('content/index.json');
  const files = ['grammar.json', ...index.levels.flatMap((l) => l.units || [])];
  const manifest = read('audio/manifest.json');
  const missing = collectSpokenTexts(files.map((f) => read(`content/${f}`))).filter((t) => {
    const file = manifest.files[t];
    const url = new URL(`../public/audio/${file}`, import.meta.url);
    return !file || !existsSync(url) || statSync(url).size === 0;
  });
  assert.deepEqual(missing, [], 'ejecuta «npm run audio»');
});
