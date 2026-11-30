import { useRef, useState } from 'react';
import { useProgress } from '../hooks/useProgress.jsx';
import { backupFileName, parseBackup, serializeProgress } from '../utils/backup.js';

function download(file) {
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Exportar e importar el progreso para pasarlo entre dispositivos. */
export default function BackupSection() {
  const { progress, importProgress } = useProgress();
  const [status, setStatus] = useState('');
  const input = useRef(null);

  const exportFile = async () => {
    const now = new Date();
    const file = new File([serializeProgress(progress, now)], backupFileName(now), { type: 'application/json' });
    // En el móvil, el menú de compartir permite guardar en Archivos, enviar por correo, AirDrop…
    if (window.matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
        setStatus('Progreso exportado.');
        return;
      } catch (e) {
        if (e?.name === 'AbortError') return setStatus('');
      }
    }
    download(file);
    setStatus(`Archivo creado: ${file.name}`);
  };

  const importFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = ''; // permite volver a elegir el mismo archivo
    if (!file) return;
    try {
      const imported = parseBackup(await file.text());
      const words = Object.keys(imported.words).length;
      const answers = imported.stats.answers;
      if (window.confirm(`El archivo contiene ${words} palabras vistas y ${answers} respuestas. Sustituirá todo el progreso de este dispositivo. ¿Importar?`)) {
        importProgress(imported);
        setStatus('Progreso importado.');
      }
    } catch (e) {
      setStatus(e.message);
    }
  };

  return (
    <>
      <h2 className="mt">Pasar a otro dispositivo</h2>
      <p className="small muted">
        Exporta tu progreso a un archivo y, en el otro dispositivo, impórtalo. Importar sustituye el progreso que haya allí.
      </p>
      <div className="backup-actions">
        <button type="button" className="btn btn-outline btn-sm" onClick={exportFile}>
          Exportar
        </button>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => input.current.click()}>
          Importar
        </button>
        <input ref={input} type="file" accept=".json,application/json" onChange={importFile} hidden />
      </div>
      {status && <p className="small muted" role="status">{status}</p>}
    </>
  );
}
