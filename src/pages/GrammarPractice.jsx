import { useMemo } from 'react';
import { useContent } from '../hooks/useContent.jsx';
import { buildGrammarSteps } from '../utils/lessonBuilder.js';
import { navigate } from '../router.js';
import SessionPlayer from '../components/SessionPlayer.jsx';

export default function GrammarPractice({ topicId }) {
  const content = useContent();
  const topic = content.grammar.topics.find((t) => t.id === topicId);
  const steps = useMemo(() => (topic ? buildGrammarSteps(topic) : []), [topic]);
  if (!topic || !steps.length)
    return (
      <main className="page">
        <p>No hay ejercicios para este tema. <a href="#/gramatica">Volver</a></p>
      </main>
    );
  return <SessionPlayer title={`Gramática · ${topic.title}`} doneLabel="¡Práctica terminada!" steps={steps} onExit={() => navigate(`/gramatica/${topicId}`)} onFinish={() => navigate(`/gramatica/${topicId}`)} />;
}
