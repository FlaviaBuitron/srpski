import { useProgress } from '../hooks/useProgress.jsx';

const NAV = [
  ['/', 'Inicio'],
  ['/aprender', 'Aprender'],
  ['/vocabulario', 'Vocabulario'],
  ['/gramatica', 'Gramática'],
  ['/repasar', 'Repasar'],
  ['/progreso', 'Mi progreso'],
];

export default function Header({ path }) {
  const { dueCount } = useProgress();
  const active = (p) => (p === '/' ? path === '/' : path.startsWith(p) || (p === '/aprender' && path.startsWith('/unidad')));
  return (
    <header className="header">
      <div className="header-inner">
        <a href="#/" className="logo" aria-label="Srpski, inicio">
          <span className="logo-mark">Sr</span>
          <span className="logo-text">
            srpski<span className="logo-dot">.</span>
          </span>
          <span className="logo-sub">aprende serbio</span>
        </a>
        <nav className="nav">
          {NAV.map(([p, label]) => (
            <a key={p} href={`#${p}`} className={`nav-link ${active(p) ? 'is-active' : ''}`}>
              {label}
              {p === '/repasar' && dueCount > 0 && <span className="badge">{dueCount}</span>}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
