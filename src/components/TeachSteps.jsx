import { useEffect, useState } from 'react';
import AudioButton from './AudioButton.jsx';
import Avatar from './Avatar.jsx';
import GrammarBlocks from './GrammarBlocks.jsx';
import { speak } from '../services/speech.js';
import { useVoices } from '../hooks/useVoices.js';

const GENDER = { m: 'masculino', f: 'femenino', n: 'neutro', pl: 'plural' };

function useAutoPlay(text) {
  const { available, settings } = useVoices();
  useEffect(() => {
    if (available && text) speak(text, settings);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);
}

export function TeachWord({ word }) {
  useAutoPlay(word.sr);
  return (
    <div className="teach">
      <div className="teach-tag">Palabra nueva</div>
      {word.img && <div className="teach-emoji" aria-hidden="true">{word.img}</div>}
      <div className="teach-word">
        <AudioButton text={word.sr} />
        <span className="ex-main-text is-sr">{word.sr}</span>
      </div>
      <div className="teach-es">
        {word.es}
        {word.g && <span className="gender-pill">{GENDER[word.g]}</span>}
      </div>
      {word.note && <p className="teach-note">{word.note}</p>}
      {word.ex && (
        <div className="teach-example">
          <AudioButton text={word.ex.sr} size="sm" />
          <div>
            <div className="sr-text">{word.ex.sr}</div>
            <div className="es-text">{word.ex.es}</div>
          </div>
        </div>
      )}
    </div>
  );
}

export function TeachExpression({ expr }) {
  useAutoPlay(expr.sr);
  return (
    <div className="teach">
      <div className="teach-tag">Expresión útil</div>
      <div className="teach-word">
        <AudioButton text={expr.sr} />
        <span className="ex-main-text is-sr">{expr.sr}</span>
      </div>
      <div className="teach-es">{expr.es}</div>
      {expr.note && <p className="teach-note">{expr.note}</p>}
    </div>
  );
}

export function DialogueRead({ dialogue }) {
  const [showEs, setShowEs] = useState(true);
  const speakers = [...new Set(dialogue.lines.map((l) => l.who))];
  return (
    <div className="teach teach-dialogue">
      <div className="teach-tag">Diálogo</div>
      <h2 className="teach-title">{dialogue.title}</h2>
      {dialogue.setting && <p className="dlg-setting">{dialogue.setting}</p>}
      <div className="dlg-tools">
        <AudioButton texts={dialogue.lines.map((l) => l.sr)} label="Escuchar todo" />
        <button type="button" className="btn-link" onClick={() => setShowEs((s) => !s)}>
          {showEs ? 'Ocultar traducción' : 'Mostrar traducción'}
        </button>
      </div>
      <div className="dialogue">
        {dialogue.lines.map((l, i) => (
          <div key={i} className={`dlg-line ${speakers.indexOf(l.who) % 2 === 0 ? 'left' : 'right'}`}>
            <Avatar name={l.who} size={44} />
            <div className="dlg-bubble">
              <div className="dlg-who">{l.who}</div>
              <div className="dlg-text">
                <AudioButton text={l.sr} size="sm" />
                <span className="sr-text">{l.sr}</span>
              </div>
              {showEs && <div className="dlg-es">{l.es}</div>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function GrammarCard({ section, topicRefs = [] }) {
  return (
    <div className="teach teach-grammar">
      <div className="teach-tag">Gramática</div>
      <h2 className="teach-title">{section.title}</h2>
      <GrammarBlocks blocks={section.blocks} />
      {section.topic && (
        <a className="btn-link" href={`#/gramatica/${section.topic}`} target="_blank" rel="noreferrer">
          Ver la explicación completa en Gramática ↗
        </a>
      )}
    </div>
  );
}
