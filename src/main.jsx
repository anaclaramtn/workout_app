import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './app/App.jsx';
import './styles.css';
import { applyPrefs } from './features/settings/prefs.js';
import { initBackupInfo, requestPersistence } from './features/backup/backup.js';

// Tema e tamanho do texto antes do primeiro desenho, sem piscar
applyPrefs();
// Lembrete de backup conta a partir do primeiro uso; e pede para o navegador não apagar os dados
initBackupInfo();
requestPersistence();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
