import { useCallback, useEffect, useRef, useState } from 'react';
import { EXERCISES } from './exercises/index.js';
import { DialogueRead, GrammarCard, TeachExpression, TeachWord } from './TeachSteps.jsx';
import { evaluate, hasValue } from '../utils/evaluate.js';
import { useProgress } from '../hooks/useProgress.jsx';
import { stopSpeech } from '../services/speech.js';
import { CheckIcon, CloseIcon, XIcon } from './Icons.jsx';

const TYPED = new Set(['write', 'translate', 'order']);

/**
 * Reproductor de sesiones: lecciones, evaluaciones, prácticas de gramática y repasos.
 * Los ejercicios fallados se repiten una vez al final (salvo en evaluaciones).
 */
export default function SessionPlayer({ title, steps: initialSteps, isTest = false, doneLabel = '¡Lección completada!', onFinish, onExit }) {
  const { recordAnswer, recordTime } = useProgress();
  const [steps, setSteps] = useState(initialSteps);
  const [index, setIndex] = useState(0);
  const [value, setValue] = useState(null);
  const [result, setResult] = useState(null);
  const [results, setResults] = useState([]); // primer intento de cada ejercicio
  const [finished, setFinished] = useState(false);
  const lastTs = useRef(Date.now());

  const step = steps[index];
  const isExercise = step?.kind === 'exercise';
  const ex = isExercise ? step.ex : null;
  const total = steps.length;

  const check = useCallback(
    (forcedValue, gaveUp = false) => {
      if (!isExercise || result) return;
      const v = forcedValue !== undefined ? forcedValue : value;
      const r = gaveUp ? { correct: false, solution: evaluate(ex, '').solution, gaveUp: true } : evaluate(ex, v);
      setResult(r);
      const now = Date.now();
      const timeMs = Math.min(now - lastTs.current, 90_000);
      lastTs.current = now;
      recordAnswer({ correct: r.correct, wordKey: ex.wordKey, ref: step.ref, timeMs });
      if (!step.retry) setResults((rs) => [...rs, r.correct]);
      if (!r.correct && !isTest && !step.retry) setSteps((s) => [...s, { ...step, retry: true }]);
    },
    [isExercise, result, value, ex, step, recordAnswer, isTest]
  );

  const next = useCallback(() => {
    stopSpeech();
    if (!isExercise) {
      // Tiempo dedicado a leer explicaciones y palabras nuevas (máx. 90 s por paso).
      const now = Date.now();
      recordTime(Math.min(now - lastTs.current, 90_000));
      lastTs.current = now;
    }
    if (index + 1 >= steps.length) {
      setFinished(true);
      return;
    }
    setIndex((i) => i + 1);
    setValue(null);
    setResult(null);
  }, [index, steps.length, isExercise, recordTime]);

  // El ejercicio de parejas se comprueba solo al completarse.
  useEffect(() => {
    if (ex?.type === 'match' && value?.complete && !result) check(value);
  }, [ex, value, result, check]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Enter' || finished) return;
      e.preventDefault();
      if (!isExercise || result) next();
      else if (hasValue(ex, value)) check();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isExercise, result, next, check, ex, value, finished]);

  useEffect(() => () => stopSpeech(), []);

  const exit = () => {
    if (index === 0 || finished || window.confirm('¿Salir de la lección? Perderás el avance de esta sesión.')) onExit();
  };

  if (finished) {
    const correct = results.filter(Boolean).length;
    const score = results.length ? correct / results.length : 1;
    return <FinishScreen title={title} correct={correct} total={results.length} score={score} isTest={isTest} doneLabel={doneLabel} onDone={() => onFinish(score)} />;
  }

  const Comp = ex ? EXERCISES[ex.type] : null;
  const pct = Math.round((index / total) * 100);

  return (
    <div className="player">
      <div className="player-top">
        <button type="button" className="icon-btn" onClick={exit} aria-label="Salir" title="Salir">
          <CloseIcon size={24} />
        </button>
        <div className="progress-track" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <div className="progress-fill" style={{ width: `${Math.max(pct, 2)}%` }} />
        </div>
        <span className="player-count">
          {index + 1}/{total}
        </span>
      </div>

      <div className="player-body">
        {step.retry && <div className="retry-tag">Repaso de un error</div>}
        <div className="player-stage" key={index}>
          {step.kind === 'teach-word' && <TeachWord word={step.word} />}
          {step.kind === 'teach-expr' && <TeachExpression expr={step.expr} />}
          {step.kind === 'dialogue-read' && <DialogueRead dialogue={step.dialogue} />}
          {step.kind === 'grammar' && <GrammarCard section={step.section} />}
          {Comp && <Comp ex={ex} value={value} onChange={setValue} answered={!!result} result={result} />}
          {ex && !Comp && <p>Tipo de ejercicio desconocido: {ex.type}</p>}
        </div>
      </div>

      <div className={`feedback-bar ${result ? (result.correct ? 'is-correct' : 'is-wrong') : ''}`}>
        <div className="feedback-inner">
          <div className="feedback-msg">
            {result && (
              <>
                <span className="feedback-icon">{result.correct ? <CheckIcon size={26} /> : <XIcon size={26} />}</span>
                <div>
                  <div className="feedback-title">
                    {result.correct ? '¡Correcto!' : ex.type === 'match' ? `Completado con ${result.mistakes} error${result.mistakes === 1 ? '' : 'es'}` : result.gaveUp ? 'Esta es la solución:' : 'Respuesta correcta:'}
                  </div>
                  {!result.correct && result.solution && <div className="feedback-solution">{result.solution}</div>}
                  {result.correct && ex.type === 'translate' && ex.from === 'es' && <div className="feedback-solution">{ex.answers[0]}</div>}
                  {result.nearMiss && <div className="feedback-explain">¡Casi! Revisa las letras especiales: č, ć, š, ž, đ, dž.</div>}
                  {ex.explain && (!result.correct || ex.alwaysExplain) && <div className="feedback-explain">{ex.explain}</div>}
                </div>
              </>
            )}
          </div>
          <div className="feedback-actions">
            {isExercise && !result && TYPED.has(ex.type) && (
              <button type="button" className="btn btn-ghost" onClick={() => check(null, true)}>
                No lo sé
              </button>
            )}
            {isExercise && !result ? (
              ex.type !== 'match' && (
                <button type="button" className="btn btn-primary btn-lg" disabled={!hasValue(ex, value)} onClick={() => check()}>
                  Comprobar
                </button>
              )
            ) : (
              <button type="button" className={`btn btn-lg ${result ? (result.correct ? 'btn-success' : 'btn-danger') : 'btn-primary'}`} onClick={next} autoFocus>
                Continuar
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function FinishScreen({ title, correct, total, score, isTest, doneLabel, onDone }) {
  const pct = Math.round(score * 100);
  const passed = !isTest || score >= 0.7;
  return (
    <div className="player finish">
      <div className="finish-card">
        <div className={`finish-ring ${passed ? 'ok' : 'ko'}`}>{pct}%</div>
        <h1>{isTest ? (passed ? '¡Evaluación superada!' : 'Casi lo tienes') : doneLabel}</h1>
        <p className="muted">{title}</p>
        <p>
          {total > 0 ? (
            <>
              Aciertos a la primera: <b>{correct}</b> de <b>{total}</b>
            </>
          ) : (
            'Sin ejercicios en esta sesión.'
          )}
        </p>
        {isTest && !passed && <p className="muted">Necesitas un 70 % para superar la unidad. Repasa y vuelve a intentarlo.</p>}
        <button type="button" className="btn btn-primary btn-lg" onClick={onDone} autoFocus>
          Continuar
        </button>
      </div>
    </div>
  );
}
