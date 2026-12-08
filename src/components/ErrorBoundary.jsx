import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    if (import.meta.env.DEV) {
      console.error('Application error:', error, info);
    }
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <main className="error-fallback">
        <div className="wrap">
          <div className="error-card">
            <span className="work-kicker">Something went wrong</span>
            <h1>We hit an unexpected snag.</h1>
            <p className="case-lead">
              Please reload the page or return to the homepage. If the issue persists, reach us at shriram.hr@seenterprises.in.
            </p>
            <div className="error-actions">
              <button type="button" className="btn btn-solid" onClick={() => window.location.reload()}>
                Reload page
              </button>
              <a href="#/" className="btn btn-ghost" onClick={() => this.setState({ hasError: false })}>
                Back to home
              </a>
            </div>
          </div>
        </div>
      </main>
    );
  }
}
