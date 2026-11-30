import { ContentProvider } from './hooks/useContent.jsx';
import { ProgressProvider } from './hooks/useProgress.jsx';
import { matchRoute, useHashPath } from './router.js';
import Header from './components/Header.jsx';
import Home from './pages/Home.jsx';
import Learn from './pages/Learn.jsx';
import UnitPage from './pages/UnitPage.jsx';
import LessonPage from './pages/LessonPage.jsx';
import Vocabulary from './pages/Vocabulary.jsx';
import Grammar from './pages/Grammar.jsx';
import GrammarTopic from './pages/GrammarTopic.jsx';
import GrammarPractice from './pages/GrammarPractice.jsx';
import Review from './pages/Review.jsx';
import ReviewSession from './pages/ReviewSession.jsx';
import ProgressPage from './pages/ProgressPage.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';

const ROUTES = [
  ['/', Home],
  ['/aprender', Learn],
  ['/unidad/:unitId', UnitPage],
  ['/leccion/:unitId/:lessonId', LessonPage, true],
  ['/vocabulario', Vocabulary],
  ['/gramatica', Grammar],
  ['/gramatica/:topicId', GrammarTopic],
  ['/gramatica/:topicId/practicar', GrammarPractice, true],
  ['/repasar', Review],
  ['/repasar/sesion', ReviewSession, true],
  ['/progreso', ProgressPage],
];

function Router() {
  const path = useHashPath();
  return (
    <ErrorBoundary resetKey={path}>
      <Routes path={path} />
    </ErrorBoundary>
  );
}

function Routes({ path }) {
  for (const [pattern, Page, fullscreen] of ROUTES) {
    const params = matchRoute(pattern, path);
    if (params) {
      if (fullscreen) return <Page key={path} {...params} />;
      return (
        <>
          <Header path={path} />
          <main className="page">
            <Page key={path} {...params} />
          </main>
          <footer className="footer">Srpski · curso personal de serbio (alfabeto latino) · progreso guardado en este navegador</footer>
        </>
      );
    }
  }
  return (
    <>
      <Header path={path} />
      <main className="page">
        <h1>Página no encontrada</h1>
        <a href="#/">Volver al inicio</a>
      </main>
    </>
  );
}

export default function App() {
  return (
    <ProgressProvider>
      <ContentProvider>
        <Router />
      </ContentProvider>
    </ProgressProvider>
  );
}
