// Sistema sencillo de repetición espaciada (tipo Leitner).
// Caja 0 = fallada (repasar hoy); cada acierto sube una caja y aleja el próximo repaso.
export const INTERVALS_DAYS = [0, 1, 3, 7, 14, 30, 60];
export const LEARNED_BOX = 4;
const DAY = 24 * 60 * 60 * 1000;

export function today() {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}

export function schedule(entry = {}, correct, now = Date.now()) {
  const e = { box: 0, right: 0, wrong: 0, ...entry };
  if (correct) {
    e.right += 1;
    e.box = Math.min(e.box + 1, INTERVALS_DAYS.length - 1);
  } else {
    e.wrong += 1;
    e.box = 0;
  }
  // Las falladas vuelven en unos minutos; las acertadas, en días.
  e.due = correct ? now + INTERVALS_DAYS[e.box] * DAY - 60 * 60 * 1000 : now + 5 * 60 * 1000;
  e.lastAt = now;
  return e;
}

export function isDue(entry, now = Date.now()) {
  return entry && typeof entry.due === 'number' && entry.due <= now;
}

/** Prioridad: más fallos y más antigüedad primero. */
export function priority(entry, now = Date.now()) {
  return (entry.wrong - entry.right * 0.5) * 10 + (now - entry.due) / DAY - entry.box * 2;
}
