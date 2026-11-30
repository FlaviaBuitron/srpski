import { useContent } from '../hooks/useContent.jsx';
import GrammarBlocks from '../components/GrammarBlocks.jsx';
import { ChevronLeft } from '../components/Icons.jsx';
import { navigate } from '../router.js';

export default function GrammarTopic({ topicId }) {
  const { grammar } = useContent();
  const i = grammar.topics.findIndex((t) => t.id === topicId);
  const topic = grammar.topics[i];
  if (!topic) return <p>Tema no encontrado. <a href="#/gramatica">Volver</a></p>;
  const prev = grammar.topics[i - 1];
  const next = grammar.topics[i + 1];
  const group = grammar.groups.find((g) => g.id === topic.group);
  return (
    <article className="topic-page">
      <a href="#/gramatica" className="back-link">
        <ChevronLeft size={18} /> Gramática
      </a>
      <div className="eyebrow">{group?.title}</div>
      <h1>{topic.title}</h1>
      <p className="lead">{topic.summary}</p>
      {topic.sections.map((s, k) => (
        <section key={k} className="topic-section">
          {s.title && <h2>{s.title}</h2>}
          <GrammarBlocks blocks={s.blocks} />
        </section>
      ))}
      {topic.exercises?.length > 0 && (
        <div className="practice-box">
          <div>
            <b>¿Lo practicamos?</b>
            <div className="muted small">{topic.exercises.length} ejercicios sobre este tema</div>
          </div>
          <button type="button" className="btn btn-primary btn-lg" onClick={() => navigate(`/gramatica/${topic.id}/practicar`)}>
            Practicar
          </button>
        </div>
      )}
      <nav className="topic-nav">
        {prev ? <a href={`#/gramatica/${prev.id}`}>← {prev.title}</a> : <span />}
        {next ? <a href={`#/gramatica/${next.id}`}>{next.title} →</a> : <span />}
      </nav>
    </article>
  );
}
