import { useMemo, useState } from 'react';
import { shuffle } from '../../utils/random.js';
import { speak } from '../../services/speech.js';
import { useVoices } from '../../hooks/useVoices.js';
import { Question } from './common.jsx';

/** Relacionar parejas (palabra ↔ traducción o imagen). Se evalúa sola al completar todas. */
export default function MatchExercise({ ex, onChange, answered }) {
  const { available, settings } = useVoices();
  const left = useMemo(() => shuffle(ex.pairs.map((p, i) => ({ i, t: p[0] }))), [ex]);
  const right = useMemo(() => shuffle(ex.pairs.map((p, i) => ({ i, t: p[1], label: p[2] }))), [ex]);
  const [selL, setSelL] = useState(null);
  const [selR, setSelR] = useState(null);
  const [done, setDone] = useState([]);
  const [wrong, setWrong] = useState(null);
  const [mistakes, setMistakes] = useState(0);

  const tryPair = (l, r) => {
    if (l === null || r === null) return;
    if (l === r) {
      const next = [...done, l];
      setDone(next);
      if (next.length === ex.pairs.length) onChange({ mistakes, complete: true });
    } else {
      setMistakes((m) => m + 1);
      setWrong([l, r]);
      setTimeout(() => setWrong(null), 600);
    }
    setSelL(null);
    setSelR(null);
  };

  const cls = (side, i) => {
    if (done.includes(i)) return 'is-matched';
    if (wrong && wrong[side === 'l' ? 0 : 1] === i) return 'is-wrong';
    if ((side === 'l' ? selL : selR) === i) return 'is-selected';
    return '';
  };

  return (
    <div className="ex ex-match">
      <Question>{ex.question || 'Relaciona las parejas'}</Question>
      <div className="match-grid">
        <div className="match-col">
          {left.map(({ i, t }) => (
            <button
              key={i}
              type="button"
              className={`option match-item ${cls('l', i)}`}
              disabled={answered || done.includes(i)}
              onClick={() => {
                if (available) speak(t, settings);
                setSelL(i);
                tryPair(i, selR);
              }}
            >
              <span className="sr-text">{t}</span>
            </button>
          ))}
        </div>
        <div className="match-col">
          {right.map(({ i, t, label }) => (
            <button
              key={i}
              type="button"
              className={`option match-item ${ex.rightIsImage ? 'is-image' : ''} ${cls('r', i)}`}
              disabled={answered || done.includes(i)}
              onClick={() => {
                setSelR(i);
                tryPair(selL, i);
              }}
              title={ex.rightIsImage ? undefined : label}
            >
              {ex.rightIsImage ? (
                <>
                  <span className="match-emoji">{t}</span>
                  {done.includes(i) && <span className="match-label">{label}</span>}
                </>
              ) : (
                t
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
