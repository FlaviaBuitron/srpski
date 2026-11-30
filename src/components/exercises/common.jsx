import { useEffect } from 'react';
import AudioButton from '../AudioButton.jsx';
import { speak } from '../../services/speech.js';
import { useVoices } from '../../hooks/useVoices.js';

export function Question({ children }) {
  return <h2 className="ex-question">{children}</h2>;
}

/** Texto principal del ejercicio (morado). Si es serbio, con botón de audio. */
export function MainText({ text, lang = 'sr', autoPlay = false }) {
  const { available, settings } = useVoices();
  useEffect(() => {
    if (autoPlay && lang === 'sr' && available) speak(text, settings);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);
  return (
    <div className="ex-main">
      {lang === 'sr' && <AudioButton text={text} />}
      <span className={`ex-main-text ${lang === 'sr' ? 'is-sr' : 'is-es'}`}>{text}</span>
    </div>
  );
}

/** Lista de opciones con bordes azules redondeados. Teclas 1-4 para elegir. */
export function OptionList({ options, value, onChange, answered, correctIndex, lang, layout = 'list', render }) {
  const { available, settings } = useVoices();
  useEffect(() => {
    if (answered) return;
    const onKey = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      const n = Number(e.key);
      if (n >= 1 && n <= options.length) onChange(n - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [answered, options.length, onChange]);

  return (
    <div className={`options options-${layout}`}>
      {options.map((o, i) => {
        let state = '';
        if (answered) {
          if (i === correctIndex) state = 'is-correct';
          else if (i === value) state = 'is-wrong';
          else state = 'is-dim';
        } else if (i === value) state = 'is-selected';
        return (
          <button
            key={i}
            type="button"
            className={`option ${state}`}
            disabled={answered}
            onClick={() => {
              onChange(i);
              if (lang === 'sr' && available && typeof o === 'string') speak(o, settings);
            }}
          >
            <span className="option-key">{i + 1}</span>
            <span className="option-label">{render ? render(o, i) : o}</span>
          </button>
        );
      })}
    </div>
  );
}
