import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App';
import { preloadArabicCase } from './arCases';
import { basePath, langOf } from './lang';
import './styles.css';

const root = document.getElementById('root')!;
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);
// built pages already carry the rendered content (see scripts/prerender.mjs); the dev server serves an empty root
const start = () => {
  if (root.hasChildNodes()) hydrateRoot(root, app);
  else createRoot(root).render(app);
};
// an Arabic case study loads on its own: it is fetched first, so the page hydrates exactly as it was prerendered
if (langOf(location.pathname) === 'ar') preloadArabicCase(basePath(location.pathname)).then(start, start);
else start();

// Personal-use specimen, excluded from production builds.
if (import.meta.env.DEV) {
  for (const load of Object.values(import.meta.glob('./preview.local/type.css'))) void load();
}
