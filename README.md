# Srpski · Aprende serbio desde español

Plataforma personal para aprender serbio (alfabeto latino) desde español. Funciona en el navegador, sin registro: el progreso se guarda en `localStorage`.

## Cómo usarla

```bash
npm install        # solo la primera vez
npm run dev        # abre http://localhost:5173
```

Versión compilada (opcional): `npm run build` y luego `npm run preview` (http://localhost:4173).

## Estructura

```
public/content/            ← contenido del curso (JSON, editable sin tocar código)
  index.json               ← niveles y lista de unidades
  grammar.json             ← temas de gramática con ejercicios
  a1/u01-saludos.json …    ← unidades del nivel A1
src/
  components/              ← reproductor de lecciones, ejercicios, audio, cabecera…
  pages/                   ← Inicio, Aprender, Unidad, Vocabulario, Gramática, Repasar, Mi progreso
  hooks/                   ← progreso (localStorage), contenido, voces
  services/                ← almacenamiento, repetición espaciada, síntesis de voz, carga de contenido
  utils/                   ← generación de lecciones, corrección de respuestas
  styles/                  ← CSS propio
```

## Añadir una unidad

1. Copia un archivo de `public/content/a1/` y cambia `id`, `number`, textos, `vocab`, `lessons`…
2. Añade su ruta a `units` en `public/content/index.json`.
3. Ejecuta `npm run audio` para crear los audios nuevos y recarga la página.

Para activar un nivel nuevo (A2, B1, B2), cambia su `status` a `"available"` y añade `units`.

### Tipos de lección
`vocab` (palabras nuevas + ejercicios generados), `expressions` (expresiones + diálogo), `grammar`, `practice`, `test` (evaluación; con `"scope": "level"` mezcla todo el nivel).

### Tipos de ejercicio
| type | Campos principales |
|---|---|
| `choice` | `question`, `text`, `textLang`, `options`, `answer` (índice) |
| `fill` | `text` con `___`, `es`, `options` + `answer` (texto) o solo `answer` (se escribe) |
| `order` | `es`, `answers` (la 1.ª genera las fichas), `distractors` |
| `translate` | `from` (`sr`/`es`), `text`, `answers`, `distractors` |
| `write` | `es`, `answers` |
| `listen` | `sr`, `options` + `answer`, o `"mode": "type"` (dictado) |
| `dialogue` | `lines` + `blank` (réplica a completar) o `ask` (pregunta), `options`, `answer` |

En los datos, la opción correcta puede ir en cualquier posición: la app baraja las opciones al mostrarlas.
Las respuestas escritas ignoran mayúsculas y puntuación, pero exigen č, ć, š, ž, đ.

## Audio
La web incluye un MP3 por cada texto en serbio (`public/audio/`), generado con la voz de Microsoft `sr-RS-SophieNeural` mediante [`edge-tts`](https://github.com/rany2/edge-tts), una herramienta no oficial. Si falta un audio, se usa la voz serbia del navegador, si la hay.

Después de añadir o cambiar contenido (necesita [`uv`](https://docs.astral.sh/uv/) e internet):

```bash
npm run audio                                      # crea los audios que falten
npm run audio -- --voice=sr-RS-NicholasNeural      # cambia a la voz masculina
npm run audio -- --samples                         # muestras de las dos voces en muestras-voz/
npm test                                           # comprueba que no falta ninguno
```

## Pasar el progreso a otro dispositivo
En «Mi progreso», pulsa **Exportar**, lleva el archivo al otro dispositivo y pulsa **Importar** allí. Sustituye el progreso de ese dispositivo.

## Publicación
Cada subida a la rama `main` ejecuta las pruebas, compila y publica la web en GitHub Pages (`.github/workflows/deploy.yml`).

## En el iPhone
Abre la dirección en Safari → Compartir → **Añadir a pantalla de inicio** → deja activado **Abrir como app web** → **Añadir**.
