import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './app/App.jsx';
import './styles.css';
import { applyPrefs } from './features/settings/prefs.js';
import { initBackupInfo, requestPersistence } from './features/backup/backup.js';
import { registerSW } from 'virtual:pwa-register';
import { initInstallIcons } from './app/installIcons.js';

// Tema e tamanho do texto antes do primeiro desenho, sem piscar
applyPrefs();
// Lembrete de backup conta a partir do primeiro uso; e pede para o navegador não apagar os dados
initBackupInfo();
requestPersistence();
// Ícone claro ou escuro conforme o tema do celular, para quem for instalar o app
initInstallIcons();

// App instalado: quando sai uma versão nova, ela é baixada e a página recarrega sozinha.
// Além da checagem do navegador, procura atualização sempre que o app volta para a tela.
registerSW({
  immediate: true,
  onRegisteredSW(_url, reg) {
    if (!reg) return;
    const check = () => navigator.onLine && reg.update().catch(() => {});
    document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && check());
    setInterval(check, 60 * 60 * 1000);
  },
});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
