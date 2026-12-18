import React from 'react';
import { createRoot } from 'react-dom/client';
import 'lenis/dist/lenis.css';
import './styles.css';
import App from './App.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';

// Scroll-driven sections read best from the top; don't restore a mid-page position on reload.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

console.log('%cLooking around? Good instinct. The page source has more to say.', 'color:#d9431a;font-family:monospace');

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>,
);
