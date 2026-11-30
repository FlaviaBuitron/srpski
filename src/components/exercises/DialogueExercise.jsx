import { useEffect, useRef } from 'react';
import Avatar from '../Avatar.jsx';
import AudioButton from '../AudioButton.jsx';
import { OptionList, Question } from './common.jsx';

/** Diálogo: completar la réplica que falta o responder a una pregunta de comprensión. */
export default function DialogueExercise({ ex, value, onChange, answered }) {
  const speakers = [...new Set(ex.lines.map((l) => l.who))];
  const endRef = useRef(null);
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'nearest' });
  }, []);
  const hasBlank = typeof ex.blank === 'number';
  return (
    <div className="ex ex-dialogue">
      <Question>{ex.question || (hasBlank ? 'Completa el diálogo' : 'Lee el diálogo y responde')}</Question>
      {ex.setting && <p className="dlg-setting">{ex.setting}</p>}
      <div className="dialogue">
        {ex.lines.map((l, i) => {
          const side = speakers.indexOf(l.who) % 2 === 0 ? 'left' : 'right';
          const isBlank = hasBlank && i === ex.blank;
          const shown = isBlank && answered ? ex.options[ex.answer] : l.sr;
          return (
            <div key={i} className={`dlg-line ${side}`}>
              <Avatar name={l.who} size={44} />
              <div className={`dlg-bubble ${isBlank ? 'is-blank' : ''} ${isBlank && answered ? 'is-filled' : ''}`}>
                <div className="dlg-who">{l.who}</div>
                {isBlank && !answered ? (
                  <div className="dlg-gap">{value !== null && value !== undefined ? ex.options[value] : '…'}</div>
                ) : (
                  <div className="dlg-text">
                    <AudioButton text={shown} size="sm" />
                    <span className="sr-text">{shown}</span>
                  </div>
                )}
                {answered && l.es && <div className="dlg-es">{l.es}</div>}
              </div>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>
      {hasBlank || <p className="ex-prompt-strong">{ex.ask}</p>}
      <OptionList options={ex.options} value={value} onChange={onChange} answered={answered} correctIndex={ex.answer} lang={hasBlank ? 'sr' : 'es'} />
    </div>
  );
}
