import { useContent } from '../hooks/useContent.jsx';
import { useProgress } from '../hooks/useProgress.jsx';
import { allWords } from '../services/content.js';
import { collectReview } from '../utils/review.js';
import { navigate } from '../router.js';
import AudioButton from '../components/AudioButton.jsx';

export default function Review() {
  const content = useContent();
  const { progress } = useProgress();
  const r = collectReview(content, progress, { maxWords: 999, maxItems: 999 });
  const due = r.dueWords.length + r.dueItems.length;
  const byKey = Object.fromEntries(allWords(content).map((w) => [w.key, w]));
  const hard = Object.entries(progress.words)
    .filter(([k, e]) => byKey[k] && e.wrong > 0)
    .sort((a, b) => b[1].wrong - a[1].wrong)
    .slice(0, 10);

  return (
    <div className="review-page">
      <h1>Repasar</h1>
      <p className="muted lead">
        Repetición espaciada: lo que fallas vuelve pronto; lo que dominas aparece cada vez más espaciado (1, 3, 7, 14, 30 días…).
      </p>

      <div className="review-hero">
        <div>
          <div className="big-number">{due}</div>
          <div className="muted">
            pendientes hoy · {r.dueWords.length} palabra{r.dueWords.length === 1 ? '' : 's'} y {r.dueItems.length} frase{r.dueItems.length === 1 ? '' : 's'}
          </div>
        </div>
        {due > 0 ? (
          <button type="button" className="btn btn-primary btn-xl" onClick={() => navigate('/repasar/sesion')}>
            Empezar repaso
          </button>
        ) : r.seenCount > 0 ? (
          <div className="review-empty">
            <p>¡Todo al día! Puedes practicar igualmente tus palabras más débiles.</p>
            <button type="button" className="btn btn-outline btn-lg" onClick={() => navigate('/repasar/sesion')}>
              Práctica libre
            </button>
          </div>
        ) : (
          <div className="review-empty">
            <p>Aún no has estudiado palabras. Completa tu primera lección y aparecerán aquí.</p>
            <a className="btn btn-primary btn-lg" href="#/">Ir a aprender</a>
          </div>
        )}
      </div>

      {hard.length > 0 && (
        <>
          <h2>Palabras que más te cuestan</h2>
          <ul className="hard-list">
            {hard.map(([k, e]) => (
              <li key={k}>
                <AudioButton text={byKey[k].sr} size="sm" />
                <span className="sr-text strong">{byKey[k].sr}</span>
                <span className="es-text">{byKey[k].es}</span>
                <span className="small red">{e.wrong} fallo{e.wrong === 1 ? '' : 's'}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
