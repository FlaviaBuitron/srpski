import { useContent } from '../hooks/useContent.jsx';
import { useProgress, wordStatus } from '../hooks/useProgress.jsx';
import { useVoices } from '../hooks/useVoices.js';
import { formatMinutes, levelStats, streak, unitStats } from '../utils/progressCalc.js';
import BackupSection from '../components/BackupSection.jsx';
import { speakTest } from '../services/speech.js';
import { TEST_PHRASE } from '../utils/spokenTexts.js';
import { useState } from 'react';

export default function ProgressPage() {
  const content = useContent();
  const { progress, updateSettings, resetProgress } = useProgress();
  const voices = useVoices();
  const [testStatus, setTestStatus] = useState('');
  const s = progress.stats;
  const acc = s.answers ? Math.round((s.correct / s.answers) * 100) : 0;
  const learned = Object.values(progress.words).filter((e) => wordStatus(e) === 'learned').length;
  const pending = Object.values(progress.words).filter((e) => wordStatus(e) === 'pending').length;
  const lessonsDone = Object.values(progress.lessons).filter((l) => l.done).length;
  const unitsDone = Object.values(progress.units).filter((u) => u.testPassed).length;
  const days = Object.keys(s.days).length;
  const a1 = content.index.levels.find((l) => l.id === 'a1');
  // Con audios grabados no hace falta elegir voz del navegador.
  const voiceList = voices.recorded ? [] : voices.serbian.length ? voices.serbian : progress.settings.allowFallbackVoice ? voices.fallback : [];

  const last14 = [...Array(14)].map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (13 - i));
    const key = d.toISOString().slice(0, 10);
    return { key, label: d.toLocaleDateString('es-ES', { weekday: 'narrow' }), n: s.days[key]?.answers || 0 };
  });
  const maxN = Math.max(10, ...last14.map((d) => d.n));

  return (
    <div className="progress-page">
      <h1>Mi progreso</h1>

      <div className="kpis">
        <Kpi label="Unidades completadas" value={unitsDone} />
        <Kpi label="Lecciones realizadas" value={lessonsDone} />
        <Kpi label="Palabras aprendidas" value={learned} sub={`${pending} pendientes`} />
        <Kpi label="Porcentaje de aciertos" value={`${acc}%`} sub={`${s.correct} de ${s.answers} respuestas`} />
        <Kpi label="Tiempo de estudio" value={formatMinutes(s.timeMs)} sub={`${days} día${days === 1 ? '' : 's'} de estudio`} />
        <Kpi label="Racha actual" value={`${streak(progress)} ${streak(progress) === 1 ? 'día' : 'días'}`} />
      </div>

      <div className="progress-cols">
        <section className="side-card">
          <h2>Progreso por nivel</h2>
          {content.index.levels.map((l) => {
            const st = l.status === 'available' ? levelStats(content, progress, l.id) : null;
            return (
              <div key={l.id} className="level-row">
                <b className="level-code">{l.code}</b>
                <div className="bar">
                  <div className="bar-fill" style={{ width: `${st ? st.pct : 0}%` }} />
                </div>
                <span className="small muted level-val">{st ? `${st.pct}%` : 'en preparación'}</span>
              </div>
            );
          })}

          <h3 className="mt">Unidades A1</h3>
          <table className="units-table">
            <tbody>
              {a1.unitIds.map((id) => {
                const u = content.units[id];
                const st = unitStats(progress, u);
                return (
                  <tr key={id}>
                    <td>{u.number}. <a href={`#/unidad/${id}`}>{u.title}</a></td>
                    <td className="small muted">{st.done}/{st.total} lecciones</td>
                    <td className="small">{st.completed ? <span className="green">✓ Evaluación {Math.round(st.testBest * 100)}%</span> : st.testBest ? <span className="amber">Evaluación {Math.round(st.testBest * 100)}%</span> : '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>

        <section className="side-card">
          <h2>Actividad · últimos 14 días</h2>
          <div className="activity" aria-label="Respuestas por día">
            {last14.map((d) => (
              <div key={d.key} className="act-col" title={`${d.key}: ${d.n} respuestas`}>
                <div className="act-bar" style={{ height: `${(d.n / maxN) * 100}%` }} />
                <span className="act-label">{d.label}</span>
              </div>
            ))}
          </div>

          <h2 className="mt">Preferencias</h2>
          <label className="field">
            <span>Tu nombre (para el saludo)</span>
            <input value={progress.settings.name} onChange={(e) => updateSettings({ name: e.target.value })} placeholder="Opcional" />
          </label>

          <div className="field">
            <span>Audio</span>
            {voices.recorded ? (
              <p className="small green">Audio en serbio incluido en la web.</p>
            ) : !voices.supported ? (
              <p className="notice">Tu navegador no admite síntesis de voz. El audio no está disponible.</p>
            ) : voices.serbian.length ? (
              <p className="small green">Voz serbia disponible ({voices.serbian.length}).</p>
            ) : (
              <div className="notice">
                Tu navegador no tiene una voz en serbio, así que el audio no está disponible. Microsoft Edge incluye voces serbias en línea
                («Serbian (Latin, Serbia)»); Chrome normalmente no las tiene. Abre la plataforma en Edge para escuchar el audio.
                {voices.fallback.length > 0 && (
                  <label className="check">
                    <input type="checkbox" checked={progress.settings.allowFallbackVoice} onChange={(e) => updateSettings({ allowFallbackVoice: e.target.checked })} />
                    Usar una voz croata/bosnia como alternativa (pronunciación muy cercana, no idéntica)
                  </label>
                )}
              </div>
            )}
          </div>
          {voiceList.length > 0 && (
            <>
              <label className="field">
                <span>Voz</span>
                <select value={voices.voice?.voiceURI || ''} onChange={(e) => updateSettings({ voiceURI: e.target.value })}>
                  {voiceList.map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </select>
              </label>
              {voices.voice && /^sr/i.test(voices.voice.lang) && (
                <label className="field">
                  <span>Modo de lectura de la voz</span>
                  <select value={progress.settings.speechScript || 'auto'} onChange={(e) => updateSettings({ speechScript: e.target.value })}>
                    <option value="auto">Automático (recomendado)</option>
                    <option value="cyrillic">Conversión interna (para voces que leen con acento inglés)</option>
                    <option value="latin">Texto latino directo</option>
                  </select>
                  <small className="muted">
                    Algunas voces serbias solo pronuncian bien si reciben el texto convertido internamente. En pantalla todo sigue en alfabeto
                    latino. Si la voz suena con acento inglés o no lee bien č, ć, š, ž, đ, prueba otra opción con «Probar voz».
                  </small>
                </label>
              )}
            </>
          )}
          {(voices.recorded || voiceList.length > 0) && (
            <>
              <label className="field">
                <span>Velocidad: {progress.settings.rate.toFixed(2)}</span>
                <input type="range" min="0.5" max="1.2" step="0.05" value={progress.settings.rate} onChange={(e) => updateSettings({ rate: Number(e.target.value) })} />
              </label>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => speakTest(TEST_PHRASE, progress.settings, setTestStatus)}>
                {voices.recorded ? 'Probar audio' : 'Probar voz'}
              </button>
              {testStatus && <p className="small muted" role="status">{testStatus}</p>}
            </>
          )}

          <BackupSection />

          <h2 className="mt">Reiniciar</h2>
          <p className="small muted">Borra lecciones, estadísticas y repasos de este navegador. Tus preferencias se conservan.</p>
          <button
            type="button"
            className="btn btn-danger-outline"
            onClick={() => {
              if (window.confirm('¿Seguro que quieres borrar todo tu progreso? Esta acción no se puede deshacer.')) resetProgress();
            }}
          >
            Reiniciar progreso
          </button>
        </section>
      </div>
    </div>
  );
}

function Kpi({ label, value, sub }) {
  return (
    <div className="kpi">
      <div className="kpi-value">{value}</div>
      <div className="kpi-label">{label}</div>
      {sub && <div className="kpi-sub">{sub}</div>}
    </div>
  );
}
