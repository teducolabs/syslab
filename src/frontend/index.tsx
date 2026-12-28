import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-700.css';
import '@fontsource/inter/vietnamese-400.css';
import '@fontsource/inter/vietnamese-500.css';
import '@fontsource/inter/vietnamese-600.css';
import '@fontsource/inter/vietnamese-700.css';
import '@fontsource/jetbrains-mono/latin-400.css';
import '@fontsource/jetbrains-mono/latin-500.css';
import '@fontsource/jetbrains-mono/latin-600.css';
import 'reactflow/dist/style.css';
import './index.css';
import App from './App';
import { validateCatalog } from './catalog';
import { initAnalytics } from './services/analytics';
import { cleanupLegacyStorage } from './services/localStore';

cleanupLegacyStorage();
initAnalytics();

if (import.meta.env.DEV) {
  const catalogErrors = validateCatalog();
  if (catalogErrors.length > 0) {
    console.error('[catalog] Inconsistent catalog data:', catalogErrors);
  }
}

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
