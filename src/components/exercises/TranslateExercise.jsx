import Avatar from '../Avatar.jsx';
import { MainText, Question } from './common.jsx';
import TextInput from './TextInput.jsx';
import WordBank from './WordBank.jsx';

/** Traducción serbio→español (fichas) o español→serbio (escritura o fichas). */
export default function TranslateExercise({ ex, value, onChange, answered, result }) {
  const toEs = ex.from === 'sr';
  const status = answered ? (result?.correct ? 'is-correct' : 'is-wrong') : '';
  const useBank = toEs ? ex.bank !== false : ex.bank === true;
  return (
    <div className="ex ex-translate">
      <Question>{ex.question || (toEs ? 'Traduce al español' : 'Traduce al serbio')}</Question>
      <div className="speaker-row">
        <Avatar name={ex.who || (toEs ? 'Marko' : 'Ana')} size={72} />
        <div className="bubble">
          <MainText text={ex.text} lang={toEs ? 'sr' : 'es'} autoPlay={toEs} />
        </div>
      </div>
      {useBank ? (
        <WordBank sentence={ex.answers[0]} distractors={ex.distractors} onChange={onChange} answered={answered} status={status} />
      ) : (
        <TextInput value={value} onChange={onChange} answered={answered} status={status} serbian={!toEs} placeholder={toEs ? 'Escribe en español…' : 'Escribe en serbio…'} />
      )}
    </div>
  );
}
