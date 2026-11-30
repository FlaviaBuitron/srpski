# Diseño: Srpski en el iPhone, con audio

Fecha: 2026-11-30 · Estado: aprobado

## Intención

Usar la web de aprender serbio desde un iPhone 17e mediante una URL, añadida a la
pantalla de inicio, con la pronunciación funcionando.

## Objetivos, no objetivos y antiobjetivos

- **Objetivos:** URL pública, audio en serbio en el iPhone y en el PC, icono en la pantalla de inicio.
- **Objetivos (progreso):** poder llevarlo de un dispositivo a otro exportando e importando.
  El uso principal será en el móvil.
- **No objetivos:** uso sin internet, sincronización automática, niveles o contenido nuevos.
- **Fallaría si:** el audio no suena en el iPhone, o hay que rehacer o rediseñar la web.

## Restricciones

- Conservar la web prácticamente como está (React + Vite).
- Coste cero y sin grabar audios a mano.
- El iPhone no ofrece voz serbia según la lista de Apple para iOS 27.

## Alternativas consideradas

| Opción | A favor | En contra | Decisión |
|---|---|---|---|
| Voz croata del iPhone | Sin cambios | Acento croata; sin comprobar en Safari | Descartada |
| Audios generados con `edge-tts` | Voz serbia, sin cuenta, igual en cualquier dispositivo | Herramienta no oficial; regenerar al añadir palabras | **Elegida** |
| Audios generados con Azure | Servicio oficial | Requiere cuenta y clave | Descartada |

## Decisiones

### Audio
- Un script genera un audio por cada texto serbio que la app puede reproducir (palabras,
  ejemplos, expresiones, diálogos, opciones y ejercicios, también los de gramática).
  Solo crea los que falten.
- Antes de generar todo, muestras de las voces serbias disponibles para elegir una.
  Las muestras deben comprobar č, ć, š, ž, đ; si el texto latino se lee mal, se envía
  en cirílico (la app ya tiene esa conversión en `src/services/speech.js`).
- Los audios se guardan junto a la web, en `public/`.
- La app reproduce el archivo. Si falta, usa la voz del navegador como hasta ahora.
- Se mantienen el botón lento, la velocidad ajustable y «Escuchar todo».
- Los avisos de «Audio no disponible» y los ajustes de «Mi progreso» se adaptan.
- Se envían a Microsoft únicamente las frases del curso.

### Progreso
- Se sigue guardando en cada dispositivo (`localStorage`).
- En «Mi progreso», botones «Exportar» (genera un archivo) e «Importar» (lo carga).
- Importar **sustituye** el progreso del dispositivo, sin combinar, y pide confirmación antes.
  Un archivo no válido se rechaza sin tocar nada.
- Debe funcionar en el iPhone abierto desde la pantalla de inicio, y en el portátil.
- Sincronización automática: descartada por ahora, porque requiere un servicio online y cuenta.

### iPhone
- Icono y datos para «Añadir a pantalla de inicio» como app web.
- Ajustar la altura de la pantalla de ejercicios en móvil.

### Publicación
- GitHub Pages con un **repositorio público** (código y contenido visibles), compilando
  automáticamente al subir cambios.
- Nada se sube sin confirmación previa.

## Cómo se comprueba

- Ningún texto reproducible se queda sin audio.
- La compilación funciona y el audio suena en el PC.
- En el iPhone: abrir la URL, añadirla a la pantalla de inicio y probar palabras, el
  botón lento, un diálogo completo y las frases que suenan solas (iOS puede bloquearlas
  hasta el primer toque).
- Progreso: exportar en el portátil, importar en el iPhone y al revés, y comprobar que coincide.

## Queda a criterio de quien lo construya

Formato y nombres de los archivos de audio, cómo se relaciona cada texto con su archivo,
diseño del icono y nombre del repositorio.
