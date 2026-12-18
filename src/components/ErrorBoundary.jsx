import { Component } from 'react';
import { links } from '../data/profile.js';

// If anything in the page crashes while rendering, show this instead of a blank screen.
// It lives outside the animated app, so it doesn't depend on any of the code that failed.
export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.error(error);
    document.getElementById('boot')?.remove();
    document.documentElement.style.overflow = '';
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="crash">
        <p className="mono">Error · page crashed</p>
        <h1>Something broke on my side</h1>
        <p>That’s my fault, not yours. Reloading usually fixes it, and my résumé is still available below.</p>
        <nav>
          <a className="btn btn-solid" href="/">Reload the site</a>
          <a className="btn" href={links.resume} target="_blank" rel="noopener noreferrer">Résumé (PDF)</a>
          <a className="btn" href={`mailto:${links.email}`}>Email me</a>
        </nav>
      </main>
    );
  }
}
