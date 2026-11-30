const CHARS = ['č', 'ć', 'š', 'ž', 'đ', 'dž'];

/** Botones para insertar letras serbias en el campo de texto activo. */
export default function SpecialChars({ inputRef, value, onChange, disabled }) {
  const insert = (ch) => {
    const el = inputRef.current;
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? value.length;
    const next = value.slice(0, start) + ch + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      if (!el) return;
      el.focus();
      el.setSelectionRange(start + ch.length, start + ch.length);
    });
  };
  return (
    <div className="special-chars" aria-label="Letras serbias">
      {CHARS.map((c) => (
        <button key={c} type="button" className="char-btn" onMouseDown={(e) => e.preventDefault()} onClick={() => insert(c)} disabled={disabled}>
          {c}
        </button>
      ))}
    </div>
  );
}
