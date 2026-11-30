import { useEffect, useRef } from 'react';
import SpecialChars from '../SpecialChars.jsx';

export default function TextInput({ value, onChange, answered, placeholder = 'Escribe en serbio…', status, serbian = true }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!answered) ref.current?.focus();
  }, [answered]);
  return (
    <div className="text-answer">
      <input
        ref={ref}
        className={`text-input ${status || ''}`}
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        disabled={answered}
        placeholder={placeholder}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        lang={serbian ? 'sr-Latn' : 'es'}
      />
      {serbian && <SpecialChars inputRef={ref} value={value || ''} onChange={onChange} disabled={answered} />}
    </div>
  );
}
