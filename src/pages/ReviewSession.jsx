import { useMemo, useState } from 'react';
import { useContent } from '../hooks/useContent.jsx';
import { useProgress } from '../hooks/useProgress.jsx';
import { collectReview } from '../utils/review.js';
import { buildReviewSteps } from '../utils/lessonBuilder.js';
import { navigate } from '../router.js';
import SessionPlayer from '../components/SessionPlayer.jsx';

export default function ReviewSession() {
  const content = useContent();
  const { progress } = useProgress();
  // Se calcula una sola vez al abrir la sesión.
  const [initial] = useState(progress);
  const steps = useMemo(() => buildReviewSteps(collectReview(content, initial, { practiceIfEmpty: true })), [content, initial]);
  if (!steps.length)
    return (
      <main className="page">
        <p>No hay nada que repasar todavía. <a href="#/">Volver al inicio</a></p>
      </main>
    );
  return <SessionPlayer title="Repaso" doneLabel="¡Repaso terminado!" steps={steps} onExit={() => navigate('/repasar')} onFinish={() => navigate('/repasar')} />;
}
