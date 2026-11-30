import { useMemo, useState } from 'react';
import { shuffle } from '../../utils/random.js';
import { tokenize } from '../../utils/answers.js';

/** Fichas de palabras para ordenar o traducir. value = array de palabras elegidas. */
export default function WordBank({ sentence, distractors = [], onChange, answered, status }) {
  const tiles = useMemo(
    () => shuffle([...tokenize(sentence), ...distractors].map((w, i) => ({ id: i, w }))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sentence]
  );
  const [chosen, setChosen] = useState([]);
  const update = (next) => {
    setChosen(next);
    onChange(next.map((id) => tiles.find((t) => t.id === id).w));
  };
  return (
    <div className="wordbank">
      <div className={`wb-line ${status || ''}`}>
        {chosen.length === 0 && <span className="wb-placeholder">Toca las palabras en orden</span>}
        {chosen.map((id) => (
          <button key={id} type="button" className="tile" disabled={answered} onClick={() => update(chosen.filter((c) => c !== id))}>
            {tiles.find((t) => t.id === id).w}
          </button>
        ))}
      </div>
      <div className="wb-pool">
        {tiles.map((t) => {
          const used = chosen.includes(t.id);
          return (
            <button key={t.id} type="button" className={`tile ${used ? 'is-used' : ''}`} disabled={answered || used} onClick={() => update([...chosen, t.id])}>
              {t.w}
            </button>
          );
        })}
      </div>
    </div>
  );
}
