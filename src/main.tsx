import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { App } from '@/app';
import { getEnvironment } from '@/shared/config/env';
import { installGlobalErrorHandlers } from '@/shared/observability/install-global-error-handlers';

import '@knadh/oat/oat.min.css';
import '@knadh/oat/oat.min.js';
import '@/app/styles/global.css';

const removeGlobalErrorHandlers = installGlobalErrorHandlers();

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    removeGlobalErrorHandlers();
  });
}

getEnvironment();

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root element was not found.');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
