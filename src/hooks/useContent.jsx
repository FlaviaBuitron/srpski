import React, { createContext, useContext, useEffect, useState } from 'react';
import { loadAllContent } from '../services/content.js';

const ContentContext = createContext(null);

export function ContentProvider({ children }) {
  const [state, setState] = useState({ loading: true, error: null, content: null });
  useEffect(() => {
    loadAllContent()
      .then((content) => setState({ loading: false, error: null, content }))
      .catch((error) => setState({ loading: false, error, content: null }));
  }, []);
  if (state.loading) return <div className="page-loading">Cargando…</div>;
  if (state.error)
    return (
      <div className="page-loading">
        <p>No se pudo cargar el contenido del curso.</p>
        <p className="muted">{String(state.error.message)}</p>
      </div>
    );
  return <ContentContext.Provider value={state.content}>{children}</ContentContext.Provider>;
}

export function useContent() {
  return useContext(ContentContext);
}
