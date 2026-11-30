import AudioButton from '../AudioButton.jsx';
import { Question } from './common.jsx';
import TextInput from './TextInput.jsx';

/** Completar huecos. El texto usa "___" para el hueco. */
export default function FillExercise({ ex, value, onChange, answered, result }) {
  const [before, after] = ex.text.split(/_{2,}/);
  const answerText = typeof ex.answer === 'string' ? ex.answer : ex.options?.[ex.answer];
  const filled = ex.options ? (value !== null && value !== undefined ? ex.options[value] : '') : value || '';
  const status = answered ? (result?.correct ? 'is-correct' : 'is-wrong') : '';
  return (
    <div className="ex ex-fill">
      <Question>{ex.question || 'Completa la frase'}</Question>
      <div className="ex-main">
        <AudioButton text={ex.text.replace(/_{2,}/, answerText)} />
        <span className="ex-main-text is-sr">
          {before}
          <span className={`gap ${filled ? 'has-value' : ''} ${status}`}>{filled || ' '}</span>
          {after}
        </span>
      </div>
      {ex.es && <p className="ex-translation">{ex.es}</p>}
      {ex.options ? (
        <div className="chips">
          {ex.options.map((o, i) => {
            let st = '';
            if (answered) st = o === answerText ? 'is-correct' : i === value ? 'is-wrong' : 'is-dim';
            else if (i === value) st = 'is-selected';
            return (
              <button key={i} type="button" className={`chip ${st}`} disabled={answered} onClick={() => onChange(i)}>
                {o}
              </button>
            );
          })}
        </div>
      ) : (
        <TextInput value={value} onChange={onChange} answered={answered} status={status} placeholder="Escribe la palabra que falta…" />
      )}
    </div>
  );
}
