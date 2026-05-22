import { Component } from 'react';

export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="glass p-8 m-4 text-center max-w-lg mx-auto">
          <p className="font-display text-[var(--red)] text-lg mb-2">SYSTEM ERROR</p>
          <p className="font-mono text-xs mb-4" style={{ color: 'var(--muted)' }}>
            {this.state.error.message}
          </p>
          <button
            type="button"
            className="btn-primary w-auto px-6"
            onClick={() => {
              this.setState({ error: null });
              window.location.reload();
            }}
          >
            RELOAD DASHBOARD
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
