import { useContent } from '../hooks/useContent.jsx';
import { useProgress } from '../hooks/useProgress.jsx';
import { lessonDone, unitStats } from '../utils/progressCalc.js';
import { navigate } from '../router.js';
import AudioButton from '../components/AudioButton.jsx';
import { ChevronLeft } from '../components/Icons.jsx';
import { LESSON_LABEL } from './labels.js';

export default function UnitPage({ unitId }) {
  const content = useContent();
  const { progress } = useProgress();
  const unit = content.units[unitId];
  if (!unit) return <p>Unidad no encontrada. <a href="#/aprender">Volver</a></p>;
  const st = unitStats(progress, unit);
  const firstPending = unit.lessons.find((l) => !lessonDone(progress, unit.id, l.id)) || unit.lessons[unit.lessons.length - 1];
  const topics = (unit.grammarRefs || []).map((id) => content.grammar.topics.find((t) => t.id === id)).filter(Boolean);

  return (
    <div className="unit-page">
      <a href="#/aprender" className="back-link">
        <ChevronLeft size={18} /> Aprender
      </a>
      <div className="unit-hero">
        <div className="unit-hero-icon" aria-hidden="true">{unit.icon}</div>
        <div className="unit-hero-text">
          <div className="eyebrow">A1 · Unidad {unit.number}</div>
          <h1>{unit.title}</h1>
          <p className="lead">{unit.intro}</p>
          {st.completed && <span className="pill pill-green">Unidad superada · {Math.round(st.testBest * 100)}%</span>}
        </div>
        <button type="button" className="btn btn-primary btn-xl" onClick={() => navigate(`/leccion/${unit.id}/${firstPending.id}`)}>
          {st.done === 0 ? 'Empezar' : st.done === st.total ? 'Repetir' : 'Continuar'}
        </button>
      </div>

      <div className="unit-cols">
        <div>
          <h2>Lecciones</h2>
          <ol className="lesson-list">
            {unit.lessons.map((l, i) => {
              const rec = progress.lessons[`${unit.id}/${l.id}`];
              return (
                <li key={l.id}>
                  <a href={`#/leccion/${unit.id}/${l.id}`} className={`lesson-row ${rec?.done ? 'done' : ''}`}>
                    <span className={`lesson-dot ${l.type}`}>{rec?.done ? '✓' : i + 1}</span>
                    <span className="lesson-text">
                      <span className="lesson-type">{LESSON_LABEL[l.type]}</span>
                      <span className="lesson-title">{l.title}</span>
                    </span>
                    {rec?.done && <span className="small muted">{Math.round(rec.best * 100)}%</span>}
                    <span className="btn btn-outline btn-sm">{rec?.done ? 'Repetir' : 'Empezar'}</span>
                  </a>
                </li>
              );
            })}
          </ol>

          <h2>Objetivos</h2>
          <ul className="goals">
            {unit.goals.map((g, i) => (
              <li key={i}>{g}</li>
            ))}
          </ul>
        </div>

        <aside>
          <div className="side-card">
            <h3>Expresiones clave</h3>
            <ul className="mini-list">
              {unit.expressions.slice(0, 6).map((e, i) => (
                <li key={i}>
                  <AudioButton text={e.sr} size="sm" />
                  <span>
                    <span className="sr-text">{e.sr}</span>
                    <span className="es-text">{e.es}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div className="side-card">
            <h3>Vocabulario</h3>
            <p className="muted small">{unit.vocab.length} palabras en esta unidad.</p>
            <a className="btn-link" href={`#/vocabulario?unidad=${unit.id}`}>Ver vocabulario de la unidad →</a>
          </div>
          {topics.length > 0 && (
            <div className="side-card">
              <h3>Gramática relacionada</h3>
              <ul className="link-list">
                {topics.map((t) => (
                  <li key={t.id}>
                    <a href={`#/gramatica/${t.id}`}>{t.title}</a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
