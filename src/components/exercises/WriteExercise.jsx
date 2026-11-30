import { Question } from './common.jsx';
import TextInput from './TextInput.jsx';

export default function WriteExercise({ ex, value, onChange, answered, result }) {
  return (
    <div className="ex ex-write">
      <Question>{ex.question || 'Escribe en serbio'}</Question>
      <div className="ex-main">
        {ex.img && <span className="ex-emoji" aria-hidden="true">{ex.img}</span>}
        <span className="ex-main-text is-es">{ex.es}</span>
      </div>
      {ex.hint && <p className="ex-hint">{ex.hint}</p>}
      <TextInput value={value} onChange={onChange} answered={answered} status={answered ? (result?.correct ? 'is-correct' : 'is-wrong') : ''} />
    </div>
  );
}
