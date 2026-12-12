import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './app/App.jsx';
import './styles.css';
import { applyPrefs } from './features/settings/prefs.js';

// Tema e tamanho do texto antes do primeiro desenho, sem piscar
applyPrefs();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
