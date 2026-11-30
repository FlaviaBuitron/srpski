import { useEffect } from 'react';
import { speak } from '../../services/speech.js';
import { useVoices } from '../../hooks/useVoices.js';
import AudioButton from '../AudioButton.jsx';
import { OptionList, Question } from './common.jsx';
import TextInput from './TextInput.jsx';

/** Comprensión auditiva. Sin voz serbia, se muestra el texto para no bloquear al estudiante. */
export default function ListenExercise({ ex, value, onChange, answered, result }) {
  const { available, settings } = useVoices();
  useEffect(() => {
    if (available) speak(ex.sr, settings);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ex.sr, available]);
  const typing = ex.mode === 'type';
  return (
    <div className="ex ex-listen">
      <Question>{ex.question || (typing ? 'Escribe lo que escuchas' : '¿Qué has escuchado?')}</Question>
      {available ? (
        <div className="listen-buttons">
          <AudioButton text={ex.sr} size="lg" />
          <AudioButton text={ex.sr} size="lg" slow />
        </div>
      ) : (
        <div className="audio-missing">
          <strong>Audio no disponible.</strong> Tu navegador no tiene una voz en serbio, así que lee la frase:
          <div className="ex-main-text is-sr">{ex.sr}</div>
        </div>
      )}
      {(answered || !available) && ex.es && <p className="ex-translation">{ex.es}</p>}
      {typing ? (
        <TextInput value={value} onChange={onChange} answered={answered} status={answered ? (result?.correct ? 'is-correct' : 'is-wrong') : ''} />
      ) : (
        <OptionList options={ex.options} value={value} onChange={onChange} answered={answered} correctIndex={ex.answer} lang={ex.optionsLang || 'sr'} />
      )}
    </div>
  );
}
