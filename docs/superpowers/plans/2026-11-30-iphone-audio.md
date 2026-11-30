# Srpski en el iPhone: plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans (ejecución en la propia sesión).

**Goal:** Dejar la web lista para publicar en GitHub Pages, con audio serbio incluido, icono de inicio y exportar/importar progreso.

**Architecture:** Un script genera un MP3 por texto serbio y un `manifest.json` (texto → archivo). `speech.js` reproduce el archivo y usa la voz del navegador solo si falta. El progreso se exporta e importa como JSON.

**Tech Stack:** React 19, Vite 7, `node --test`, `edge-tts` (vía `uv`), GitHub Actions.

**Spec:** `docs/superpowers/specs/2026-11-30-iphone-audio-design.md`

## Global Constraints

- Sin rediseñar la web; sin dependencias npm nuevas; coste cero.
- `base: './'` y rutas relativas (`import.meta.env.BASE_URL`).
- Textos de interfaz en español.
- Voces: `sr-RS-SophieNeural` (por defecto), `sr-RS-NicholasNeural`.
- Nada se publica sin confirmación.

## Review Focus

1. Textos con `**`, `·`, `→`, `—`, `/`: misma clave al generar y al reproducir; sin leer símbolos.
2. iOS bloquea el audio automático: no hay error ni se rompe la lección (tarea 2).
3. Pulsar varios audios seguidos o salir de un diálogo: la secuencia anterior se corta (tarea 2).
4. Falta un archivo o el manifiesto: se usa la voz del navegador; la web carga igual (tarea 2).
5. Importar un archivo ajeno, roto o parcialmente corrupto: se rechaza sin tocar el progreso (tarea 3).

---

### Task 1: Textos hablados y generación de audio

**Files:** Create `src/utils/spokenTexts.js`, `scripts/generate-audio.mjs`, `scripts/synthesize.py`, `tests/spokenTexts.test.js`, `tests/audioFiles.test.js`, `public/audio/`; modify `package.json`, `.gitignore`.

**Interfaces — Produces:**
- `audioKey(text: string): string` — sin `*`, NFC, espacios colapsados.
- `collectSpokenTexts(documents: object[]): string[]` — claves únicas ordenadas.
- `TEST_PHRASE: string` — frase de «Probar audio».
- `public/audio/manifest.json`: `{ "voice": string, "files": { [key]: "xxxxxxxxxxxxxxxx.mp3" } }`.

- [ ] Test: `audioKey('  **Da li**  si? ') === 'Da li si?'`; el recolector incluye todo `sr`, `text` serbio, opciones serbias (`choice`, `listen`, `dialogue` con `blank`), `pairs[][0]`, la frase `fill` rellena (índice o texto); excluye opciones en español.
- [ ] Ver fallar, implementar, ver pasar (`npm test`).
- [ ] `npm run audio` (`--voice`, `--samples`): nombre = sha1(`voz|texto enviado`)[:16]; texto enviado en cirílico con `toSpeechCyrillic`, símbolos `· → — /` convertidos en comas; genera solo los que faltan, reintenta, borra huérfanos, escribe el manifiesto al final y sale con error si falta alguno.
- [ ] Generar muestras en `muestras-voz/` (ambas voces, cirílico y latino).
- [ ] Generar todo. Test: cada texto recolectado del contenido real tiene archivo no vacío.
- [ ] Commit.

### Task 2: Reproducción

**Files:** Create `src/services/audio.js`, `tests/audio.test.js`; modify `speech.js`, `content.js`, `useVoices.js`, `ProgressPage.jsx`.

**Interfaces — Produces** (`audio.js`):
- `loadAudioManifest(fetcher?): Promise<void>` — nunca rechaza.
- `hasRecordedAudio(): boolean`, `audioUrl(text): string | null`
- `playFiles(urls: string[], rate: number, onError?: (index) => void): void`
- `stopAudio(): void`, `unlockAudioOnFirstTouch(doc?): void`
- `setAudioElementFactory(fn)` — para tests.

- [ ] Tests con elemento falso: reproduce con `playbackRate`; encadena al `ended`; una nueva llamada cancela la anterior; `NotAllowedError`/`AbortError` no llaman `onError`; otro error sí; manifiesto ausente → `audioUrl` devuelve `null`; `speak` sin archivo ni voz devuelve `false`.
- [ ] Implementar con un único elemento `Audio` compartido.
- [ ] `speak`/`speakSequence`: archivo primero; si falta, voz del navegador. `stopSpeech` para ambos. `available = hasRecordedAudio() || !!voice`.
- [ ] «Mi progreso»: con audio incluido muestra estado, velocidad y «Probar audio»; sin él, la interfaz actual.
- [ ] `npm test`, `npm run build`, commit.

### Task 3: Exportar e importar progreso

**Files:** Create `src/utils/backup.js`, `src/components/BackupSection.jsx`, `tests/backup.test.js`; modify `storage.js`, `useProgress.jsx`, `ProgressPage.jsx`.

**Interfaces — Produces:**
- `normalizeProgress(data): Progress` (`storage.js`).
- `serializeProgress(progress, now: Date): string`, `backupFileName(now: Date): string` (`srpski-progreso-AAAA-MM-DD.json`).
- `parseBackup(text: string): Progress` — lanza `Error` con mensaje en español.
- `mergeImported(current, imported): Progress` — todo lo importado, salvo `voiceURI`, `speechScript`, `allowFallbackVoice` del dispositivo actual.
- `importProgress(imported)` en el contexto.

- [ ] Tests: ida y vuelta idéntica; rechaza no-JSON, JSON ajeno, versión desconocida, mapas que no son objetos, entradas nulas, números no finitos.
- [ ] Implementar. En pantallas táctiles exportar con `navigator.share` (archivo) si `canShare`; si no, descarga. Cancelar compartir no es un error. Importar confirma antes de sustituir.
- [ ] `npm test`, commit.

### Task 4: iPhone y publicación

**Files:** Create `public/manifest.webmanifest`, `public/icons/{apple-touch-icon,icon-192,icon-512}.png`, `.github/workflows/deploy.yml`; modify `index.html`, `exercise.css`, `README.md`.

- [ ] Icono «Sr» azul `#1d6ff2`, cuadrado sin transparencia: 180, 192 y 512 px.
- [ ] Metadatos de app web; `.player` con `min-height: 100dvh` (y `100vh` de reserva).
- [ ] Workflow: `npm ci`, `npm test`, `npm run build`, publicar `dist/` en Pages.
- [ ] README: audio, exportar/importar, publicación.
- [ ] Commit.

### Task 5: Verificación de extremo a extremo

- [ ] En Chromium con tamaño de móvil, sobre `npm run preview`: recorrer todas las lecciones y prácticas; ninguna petición de audio falla, ninguna llamada a la voz del navegador, sin errores de consola ni desbordamiento horizontal.
- [ ] Exportar, reiniciar, importar y comparar.
- [ ] Corregir lo que salga, `npm test`, `npm run build`, commit.
