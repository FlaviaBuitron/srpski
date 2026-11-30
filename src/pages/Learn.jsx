import { useState } from 'react';
import { useContent } from '../hooks/useContent.jsx';
import { useProgress } from '../hooks/useProgress.jsx';
import { lessonDone, levelStats, unitStats } from '../utils/progressCalc.js';
import { LESSON_LABEL } from './labels.js';

export default function Learn() {
  const content = useContent();
  const { progress } = useProgress();
  const [levelId, setLevelId] = useState('a1');
  const level = content.index.levels.find((l) => l.id === levelId);

  return (
    <div className="learn">
      <h1>Aprender</h1>
      <p className="muted lead">Curso de serbio estándar en alfabeto latino, organizado por niveles del Marco Común Europeo.</p>
      <div className="tabs" role="tablist">
        {content.index.levels.map((l) => (
          <button key={l.id} type="button" role="tab" aria-selected={l.id === levelId} className={`tab ${l.id === levelId ? 'is-active' : ''}`} onClick={() => setLevelId(l.id)}>
            <b>{l.code}</b> {l.name}
            {l.status !== 'available' && <span className="soon">próximamente</span>}
          </button>
        ))}
      </div>

      {level.status === 'available' ? (
        <>
          <LevelSummary stats={levelStats(content, progress, level.id)} description={level.description} />
          <div className="course-units">
            {level.unitIds.map((id) => {
              const u = content.units[id];
              const st = unitStats(progress, u);
              return (
                <section key={id} className="course-unit">
                  <a href={`#/unidad/${id}`} className="course-unit-head">
                    <span className={`unit-num ${st.completed ? 'done' : ''}`}>{st.completed ? '✓' : u.number}</span>
                    <span>
                      <span className="unit-title">
                        {u.icon} {u.title}
                      </span>
                      <span className="unit-sub">{u.subtitle}</span>
                    </span>
                    <span className="small muted">{st.done}/{st.total}</span>
                  </a>
                  <ul className="lesson-chips">
                    {u.lessons.map((l) => (
                      <li key={l.id}>
                        <a href={`#/leccion/${id}/${l.id}`} title={LESSON_LABEL[l.type]} className={`lesson-chip ${lessonDone(progress, id, l.id) ? 'done' : ''} ${l.type === 'test' ? 'test' : ''}`}>
                          {lessonDone(progress, id, l.id) && '✓ '}
                          {l.type === 'test' ? 'Evaluación' : l.title}
                        </a>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
        </>
      ) : (
        <div className="planned">
          <div className="notice">
            <b>Nivel en preparación.</b> Este nivel todavía no tiene lecciones. Este es el temario previsto:
          </div>
          <ol className="planned-list">
            {level.planned.map((u, i) => (
              <li key={i}>
                <span className="unit-num muted-num">{i + 1}</span>
                <div>
                  <div className="unit-title">{u.title}</div>
                  <div className="unit-sub">{u.topics.join(' · ')}</div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}

function LevelSummary({ stats, description }) {
  return (
    <div className="level-summary">
      <p>{description}</p>
      <div className="level-line">
        <div className="bar">
          <div className="bar-fill" style={{ width: `${stats.pct}%` }} />
        </div>
        <b>{stats.pct}%</b>
      </div>
      <span className="small muted">
        {stats.lessonsDone} de {stats.lessons} lecciones · {stats.unitsDone} de {stats.units} unidades superadas
      </span>
    </div>
  );
}
