import { useContent } from '../hooks/useContent.jsx';
import { useProgress, wordStatus } from '../hooks/useProgress.jsx';
import { formatMinutes, levelStats, nextLesson, streak, unitStats } from '../utils/progressCalc.js';
import { navigate } from '../router.js';
import { ArrowRight } from '../components/Icons.jsx';
import { LESSON_LABEL } from './labels.js';
import { useVoices } from '../hooks/useVoices.js';

function greeting() {
  const h = new Date().getHours();
  if (h < 11) return ['Dobro jutro', 'Buenos días'];
  if (h < 19) return ['Dobar dan', 'Buenas tardes'];
  return ['Dobro veče', 'Buenas noches'];
}

export default function Home() {
  const content = useContent();
  const { progress, dueCount } = useProgress();
  const { available: audioOk } = useVoices();
  const [sr, es] = greeting();
  const name = progress.settings.name;
  const next = nextLesson(content, progress);
  const a1 = levelStats(content, progress, 'a1');
  const a1Level = content.index.levels.find((l) => l.id === 'a1');
  const learned = Object.values(progress.words).filter((e) => wordStatus(e) === 'learned').length;
  const acc = progress.stats.answers ? Math.round((progress.stats.correct / progress.stats.answers) * 100) : 0;
  const curUnit = next?.unit;
  const cur = curUnit ? unitStats(progress, curUnit) : null;

  return (
    <div className="home">
      <section className="home-main">
        <div className="hello">
          <h1>
            <span className="purple">{sr}{name ? `, ${name}` : ''}!</span>
          </h1>
          <p className="muted">{es}. Nivel actual: <b>A1 · Principiante</b></p>
        </div>

        {next ? (
          <div className="continue-card">
            <div className="continue-info">
              <div className="eyebrow">
                Unidad {curUnit.number} · {curUnit.title}
              </div>
              <h2>{next.lesson.title}</h2>
              <p className="muted">{LESSON_LABEL[next.lesson.type]}</p>
              <div className="bar">
                <div className="bar-fill" style={{ width: `${cur.pct}%` }} />
              </div>
              <div className="small muted">
                {cur.done} de {cur.total} lecciones de esta unidad
              </div>
            </div>
            <button type="button" className="btn btn-primary btn-xl" onClick={() => navigate(`/leccion/${curUnit.id}/${next.lesson.id}`)}>
              {progress.stats.answers ? 'Continuar' : 'Empezar'} <ArrowRight />
            </button>
          </div>
        ) : (
          <div className="continue-card">
            <div className="continue-info">
              <div className="eyebrow">Nivel A1</div>
              <h2>¡Has completado el curso A1!</h2>
              <p className="muted">Sigue repasando para no olvidar lo aprendido.</p>
            </div>
            <button type="button" className="btn btn-primary btn-xl" onClick={() => navigate('/repasar')}>
              Repasar <ArrowRight />
            </button>
          </div>
        )}

        <div className="section-head">
          <h2>Unidades · A1</h2>
          <a href="#/aprender" className="btn-link">Ver curso completo →</a>
        </div>
        <ol className="unit-list">
          {a1Level.unitIds.map((id) => {
            const u = content.units[id];
            const st = unitStats(progress, u);
            return (
              <li key={id}>
                <a href={`#/unidad/${id}`} className={`unit-row ${curUnit?.id === id ? 'is-current' : ''}`}>
                  <span className={`unit-num ${st.completed ? 'done' : ''}`}>{st.completed ? '✓' : u.number}</span>
                  <span className="unit-icon" aria-hidden="true">{u.icon}</span>
                  <span className="unit-text">
                    <span className="unit-title">{u.title}</span>
                    <span className="unit-sub">{u.subtitle}</span>
                  </span>
                  <span className="unit-progress">
                    <span className="bar small-bar">
                      <span className="bar-fill" style={{ width: `${st.pct}%` }} />
                    </span>
                    <span className="small muted">{st.done}/{st.total}</span>
                  </span>
                </a>
              </li>
            );
          })}
        </ol>
      </section>

      <aside className="home-side">
        <div className="side-card">
          <h3>Tu progreso</h3>
          <div className="level-line">
            <span>A1</span>
            <div className="bar">
              <div className="bar-fill" style={{ width: `${a1.pct}%` }} />
            </div>
            <b>{a1.pct}%</b>
          </div>
          <dl className="stats-grid">
            <div><dt>Lecciones</dt><dd>{a1.lessonsDone}</dd></div>
            <div><dt>Unidades</dt><dd>{a1.unitsDone}/{a1.units}</dd></div>
            <div><dt>Palabras aprendidas</dt><dd>{learned}</dd></div>
            <div><dt>Aciertos</dt><dd>{acc}%</dd></div>
            <div><dt>Tiempo de estudio</dt><dd>{formatMinutes(progress.stats.timeMs)}</dd></div>
            <div><dt>Racha</dt><dd>{streak(progress)} {streak(progress) === 1 ? 'día' : 'días'}</dd></div>
          </dl>
          <a href="#/progreso" className="btn-link">Ver mi progreso →</a>
        </div>

        <div className="side-card review-card">
          <h3>Repasar</h3>
          <p className="muted">
            {dueCount > 0 ? (
              <>Tienes <b>{dueCount}</b> elemento{dueCount === 1 ? '' : 's'} para repasar hoy.</>
            ) : (
              'No tienes repasos pendientes ahora mismo.'
            )}
          </p>
          <button type="button" className="btn btn-outline" onClick={() => navigate(dueCount ? '/repasar/sesion' : '/repasar')}>
            {dueCount ? 'Repasar ahora' : 'Ir a Repasar'}
          </button>
        </div>

        {!audioOk && (
          <div className="notice small audio-note">
            <b>Audio no disponible.</b> Este navegador no tiene una voz en serbio. Los ejercicios funcionan igual (se muestra el texto).{' '}
            <a href="#/progreso">Cómo activarlo</a>
          </div>
        )}

        <div className="side-links">
          <a href="#/vocabulario" className="side-link">
            <span className="side-link-icon" aria-hidden="true">Aa</span>
            <span>
              <b>Vocabulario</b>
              <span className="muted small">Palabras y expresiones por tema</span>
            </span>
          </a>
          <a href="#/gramatica" className="side-link">
            <span className="side-link-icon" aria-hidden="true">§</span>
            <span>
              <b>Gramática</b>
              <span className="muted small">Casos, verbos, tablas y ejemplos</span>
            </span>
          </a>
        </div>
      </aside>
    </div>
  );
}
