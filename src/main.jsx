import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from '@/App';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/700.css';
import '@/index.css';

const container = document.getElementById('root');
const app = (
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);

// scripts/prerender.mjs stamps each page with the route it was rendered for.
// Hydrate only when that matches the current URL. Unknown URLs are served the
// home page's HTML by the SPA fallback, so those get a fresh client render instead.
const normalise = (p) => p.replace(/\/+$/, '') || '/';
const prerenderedRoute = container.dataset.route;
const canHydrate =
  container.hasChildNodes() &&
  (prerenderedRoute === '*' || (prerenderedRoute && normalise(prerenderedRoute) === normalise(window.location.pathname)));

if (canHydrate) {
  ReactDOM.hydrateRoot(container, app);
} else {
  container.innerHTML = '';
  ReactDOM.createRoot(container).render(app);
}
