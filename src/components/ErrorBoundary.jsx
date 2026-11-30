import { Component } from 'react';

/** Evita la pantalla en blanco si algo falla: muestra el error y permite volver al inicio. */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidUpdate(prev) {
    if (prev.resetKey !== this.props.resetKey && this.state.error) this.setState({ error: null });
  }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="page-loading">
        <div>
          <h2>Algo ha fallado en esta pantalla</h2>
          <p className="muted">{String(this.state.error.message || this.state.error)}</p>
          <a className="btn btn-primary" href="#/">Volver al inicio</a>
        </div>
      </div>
    );
  }
}
