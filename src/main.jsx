import React, { startTransition } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

const rootEl = document.getElementById('root');
const isPrerendered =
  rootEl.firstElementChild && rootEl.firstElementChild.dataset.ssr === 'true';

if (isPrerendered) {
  startTransition(() => {
    ReactDOM.hydrateRoot(
      rootEl,
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );
  });
} else {
  ReactDOM.createRoot(rootEl).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}
