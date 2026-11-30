// Genera un MP3 por cada texto serbio del curso (voz de Microsoft vía edge-tts).
//   npm run audio                  → crea los audios que falten
//   npm run audio -- --voice=sr-RS-NicholasNeural
//   npm run audio -- --samples     → muestras de las voces en muestras-voz/
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { toSpeechCyrillic } from '../src/services/speech.js';
import { collectSpokenTexts, TEST_PHRASE } from '../src/utils/spokenTexts.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const content = join(root, 'public/content');
const outDir = join(root, 'public/audio');
const manifestPath = join(outDir, 'manifest.json');
const VOICES = ['sr-RS-SophieNeural', 'sr-RS-NicholasNeural'];

const readJSON = (path) => JSON.parse(readFileSync(path, 'utf8'));
const previous = existsSync(manifestPath) ? readJSON(manifestPath) : null;
const args = process.argv.slice(2);
const voice = args.find((a) => a.startsWith('--voice='))?.slice(8) || previous?.voice || VOICES[0];

/** Texto que se envía al motor de voz: sin símbolos y en cirílico. */
const forSpeech = (text) => toSpeechCyrillic(text.replace(/\s*(?:[·→—]|\s\/\s)\s*/g, ', '));

function synthesize(jobs) {
  const run = spawnSync('uv', ['run', '--quiet', '--with', 'edge-tts', 'python', join(root, 'scripts/synthesize.py')], {
    input: JSON.stringify(jobs),
    stdio: ['pipe', 'inherit', 'inherit'],
  });
  if (run.error) throw new Error(`No se pudo ejecutar «uv» (https://docs.astral.sh/uv/): ${run.error.message}`);
  return run.status === 0;
}

if (args.includes('--samples')) {
  const dir = join(root, 'muestras-voz');
  mkdirSync(dir, { recursive: true });
  const jobs = VOICES.map((v) => ({ voice: v, text: forSpeech(TEST_PHRASE), path: join(dir, `${v}.mp3`) }));
  process.exit(synthesize(jobs) ? 0 : 1);
}

const index = readJSON(join(content, 'index.json'));
const files = ['grammar.json', ...index.levels.flatMap((l) => l.units || [])];
const texts = collectSpokenTexts(files.map((f) => readJSON(join(content, f))));

mkdirSync(outDir, { recursive: true });
const entries = texts.map((key) => {
  const tts = forSpeech(key);
  const file = `${createHash('sha1').update(`${voice}|${tts}`).digest('hex').slice(0, 16)}.mp3`;
  return { key, file, voice, text: tts, path: join(outDir, file) };
});
const ready = (e) => existsSync(e.path) && statSync(e.path).size > 0;
const missing = [...new Map(entries.filter((e) => !ready(e)).map((e) => [e.file, e])).values()];
console.log(`${texts.length} textos · ${missing.length} audios por crear · voz ${voice}`);
if (missing.length && !synthesize(missing)) {
  console.error('Faltan audios. Vuelve a ejecutar «npm run audio» para completarlos.');
  process.exit(1);
}

const wanted = new Set(entries.map((e) => e.file));
for (const f of readdirSync(outDir)) if (f.endsWith('.mp3') && !wanted.has(f)) rmSync(join(outDir, f));
writeFileSync(manifestPath, `${JSON.stringify({ voice, files: Object.fromEntries(entries.map((e) => [e.key, e.file])) }, null, 1)}\n`);
console.log('Listo.');
