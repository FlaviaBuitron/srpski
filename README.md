# Srpski · Aprende serbio desde español

Plataforma personal para aprender serbio (alfabeto latino) desde español. Funciona en el navegador, sin servidor ni registro: el progreso se guarda en `localStorage`.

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
3. Recarga la página. No hace falta recompilar (en la versión compilada, edita `dist/content/`).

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
Usa la API SpeechSynthesis del navegador con una voz serbia (`sr`). Microsoft Edge incluye voces serbias en línea; Chrome normalmente no. Sin voz serbia, la app lo indica y los ejercicios de audio muestran el texto.
