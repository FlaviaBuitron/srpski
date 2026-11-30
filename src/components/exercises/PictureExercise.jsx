import { MainText, OptionList, Question } from './common.jsx';

/** Asociación de imágenes: palabra serbia → imagen correcta. */
export default function PictureExercise({ ex, value, onChange, answered }) {
  return (
    <div className="ex ex-picture">
      <Question>{ex.question || 'Selecciona la imagen correcta'}</Question>
      <MainText text={ex.text} lang="sr" autoPlay />
      <OptionList
        options={ex.options}
        value={value}
        onChange={onChange}
        answered={answered}
        correctIndex={ex.answer}
        layout="grid"
        render={(o) => (
          <span className="pic">
            <span className="pic-img" aria-hidden="true">{o.img}</span>
            <span className={`pic-label ${answered ? '' : 'is-hidden'}`}>{o.label}</span>
          </span>
        )}
      />
    </div>
  );
}
