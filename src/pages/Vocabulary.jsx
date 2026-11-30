import { useMemo, useState } from 'react';
import { useContent } from '../hooks/useContent.jsx';
import { useProgress, wordStatus } from '../hooks/useProgress.jsx';
import { allWords } from '../services/content.js';
import { normalizeEs, stripSerbian } from '../utils/answers.js';
import AudioButton from '../components/AudioButton.jsx';
import { STATUS_LABEL } from './labels.js';

function queryParam(name) {
  const q = window.location.hash.split('?')[1] || '';
  return new URLSearchParams(q).get(name) || '';
}

export default function Vocabulary() {
  const content = useContent();
  const { progress, setWordStatus } = useProgress();
  const words = useMemo(() => allWords(content), [content]);
  const [search, setSearch] = useState('');
  const [unit, setUnit] = useState(queryParam('unidad'));
  const [cat, setCat] = useState('');
  const [status, setStatus] = useState('');

  const cats = useMemo(() => [...new Set(words.filter((w) => !unit || w.unitId === unit).map((w) => w.cat))].sort(), [words, unit]);
  const q = stripSerbian(search);
  const filtered = words.filter((w) => {
    if (unit && w.unitId !== unit) return false;
    if (cat && w.cat !== cat) return false;
    const st = wordStatus(progress.words[w.key]);
    if (status && st !== status) return false;
    if (q && !stripSerbian(w.sr).includes(q) && !normalizeEs(w.es).includes(normalizeEs(search))) return false;
    return true;
  });
  const counts = words.reduce((acc, w) => {
    const st = wordStatus(progress.words[w.key]);
    acc[st] = (acc[st] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="vocab-page">
      <h1>Vocabulario</h1>
      <p className="muted lead">
        {words.length} palabras · <b className="green">{counts.learned || 0} aprendidas</b> · <b className="amber">{counts.pending || 0} pendientes</b> · {counts.new || 0} nuevas
      </p>

      <div className="filters">
        <input className="search" type="search" placeholder="Buscar en serbio o en español…" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={unit} onChange={(e) => { setUnit(e.target.value); setCat(''); }}>
          <option value="">Todas las unidades</option>
          {Object.values(content.units).map((u) => (
            <option key={u.id} value={u.id}>
              {u.number}. {u.title}
            </option>
          ))}
        </select>
        <select value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="">Todas las categorías</option>
          {cats.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Cualquier estado</option>
          <option value="new">Nuevas</option>
          <option value="pending">Pendientes</option>
          <option value="learned">Aprendidas</option>
        </select>
      </div>

      <table className="vocab-table">
        <thead>
          <tr>
            <th className="col-audio" />
            <th>Serbio</th>
            <th>Español</th>
            <th>Categoría</th>
            <th>Ejemplo</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((w) => {
            const st = wordStatus(progress.words[w.key]);
            return (
              <tr key={w.key}>
                <td><AudioButton text={w.sr} size="sm" /></td>
                <td>
                  <span className="sr-text strong">{w.sr}</span>
                  {w.g && <span className="g-mark">{w.g === 'pl' ? 'pl.' : w.g}</span>}
                </td>
                <td>{w.es}</td>
                <td><span className="cat">{w.cat}</span></td>
                <td className="ex-cell">
                  {w.ex && (
                    <>
                      <span className="sr-text">{w.ex.sr}</span>
                      <span className="es-text">{w.ex.es}</span>
                    </>
                  )}
                </td>
                <td>
                  <div className="status-toggle">
                    <span className={`status-pill ${st}`}>{STATUS_LABEL[st]}</span>
                    {st === 'learned' ? (
                      <button type="button" className="btn-mini" onClick={() => setWordStatus(w.key, 'pending')}>Marcar pendiente</button>
                    ) : (
                      <button type="button" className="btn-mini" onClick={() => setWordStatus(w.key, 'learned')}>Marcar aprendida</button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {filtered.length === 0 && <p className="muted empty">No hay palabras con esos filtros.</p>}
      <p className="muted small">Abreviaturas de género: m = masculino, f = femenino, n = neutro, pl. = solo plural.</p>
    </div>
  );
}
