import { MainText, OptionList, Question } from './common.jsx';
import Avatar from '../Avatar.jsx';

export default function ChoiceExercise({ ex, value, onChange, answered }) {
  return (
    <div className="ex ex-choice">
      <Question>{ex.question || 'Elige la respuesta correcta'}</Question>
      {ex.text && (
        <div className={ex.who ? 'speaker-row' : ''}>
          {ex.who && <Avatar name={ex.who} size={72} />}
          <div className={ex.who ? 'bubble' : ''}>
            <MainText text={ex.text} lang={ex.textLang || 'sr'} />
          </div>
        </div>
      )}
      {ex.hint && <p className="ex-hint">{ex.hint}</p>}
      <OptionList options={ex.options} value={value} onChange={onChange} answered={answered} correctIndex={ex.answer} lang={ex.optionsLang || (ex.textLang === 'es' ? 'sr' : 'es')} />
    </div>
  );
}
