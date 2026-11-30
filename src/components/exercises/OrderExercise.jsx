import { Question } from './common.jsx';
import WordBank from './WordBank.jsx';

export default function OrderExercise({ ex, onChange, answered, result }) {
  const status = answered ? (result?.correct ? 'is-correct' : 'is-wrong') : '';
  return (
    <div className="ex ex-order">
      <Question>{ex.question || 'Ordena las palabras'}</Question>
      <div className="ex-main">
        <span className="ex-main-text is-es">{ex.es}</span>
      </div>
      <WordBank sentence={ex.answers[0]} distractors={ex.distractors} onChange={onChange} answered={answered} status={status} />
    </div>
  );
}
