import AudioButton from './AudioButton.jsx';

/** Renderiza bloques de contenido gramatical: párrafos, tablas, ejemplos y notas. */
export default function GrammarBlocks({ blocks = [] }) {
  return (
    <div className="gblocks">
      {blocks.map((b, i) => {
        if (b.p) return <p key={i} className="g-p" dangerouslySetInnerHTML={{ __html: md(b.p) }} />;
        if (b.h) return <h3 key={i} className="g-h">{b.h}</h3>;
        if (b.tip) return <div key={i} className="g-tip" dangerouslySetInnerHTML={{ __html: md(b.tip) }} />;
        if (b.list)
          return (
            <ul key={i} className="g-list">
              {b.list.map((t, j) => (
                <li key={j} dangerouslySetInnerHTML={{ __html: md(t) }} />
              ))}
            </ul>
          );
        if (b.table)
          return (
            <div key={i} className="g-table-wrap">
              {b.table.caption && <div className="g-caption">{b.table.caption}</div>}
              <table className="g-table">
                <thead>
                  <tr>{b.table.head.map((h, j) => <th key={j}>{h}</th>)}</tr>
                </thead>
                <tbody>
                  {b.table.rows.map((r, j) => (
                    <tr key={j}>
                      {r.map((c, k) => (
                        <td key={k} dangerouslySetInnerHTML={{ __html: md(c) }} />
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        if (b.examples)
          return (
            <ul key={i} className="g-examples">
              {b.examples.map((e, j) => (
                <li key={j}>
                  <AudioButton text={e.sr.replace(/\*\*/g, '')} size="sm" />
                  <div>
                    <div className="sr-text" dangerouslySetInnerHTML={{ __html: md(e.sr) }} />
                    <div className="es-text">{e.es}</div>
                  </div>
                </li>
              ))}
            </ul>
          );
        return null;
      })}
    </div>
  );
}

// Markdown mínimo: **negrita** y *cursiva*. El contenido procede de nuestros JSON.
function md(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/\*(.+?)\*/g, '<i>$1</i>');
}
