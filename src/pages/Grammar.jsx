import { useContent } from '../hooks/useContent.jsx';

export default function Grammar() {
  const { grammar } = useContent();
  return (
    <div className="grammar-page">
      <h1>Gramática</h1>
      <p className="muted lead">Explicaciones breves en español, con tablas, ejemplos en serbio y ejercicios para practicar.</p>
      {grammar.groups.map((g) => (
        <section key={g.id} className="grammar-group">
          <div className="section-head">
            <h2>{g.title}</h2>
            <span className={`pill diff-${g.difficulty}`}>{g.label}</span>
          </div>
          <div className="topic-grid">
            {grammar.topics
              .filter((t) => t.group === g.id)
              .map((t) => (
                <a key={t.id} href={`#/gramatica/${t.id}`} className="topic-card">
                  <span className="topic-title">{t.title}</span>
                  <span className="topic-sum">{t.summary}</span>
                  {t.exercises?.length > 0 && <span className="small blue">{t.exercises.length} ejercicios</span>}
                </a>
              ))}
          </div>
        </section>
      ))}
    </div>
  );
}
