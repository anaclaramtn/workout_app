// Ícone do app instalado: claro ou escuro, conforme o tema do celular na hora de adicionar
// à tela inicial. O iPhone usa o apple-touch-icon; Android e computador, o manifest.
// Depois de instalado o ícone não muda mais (é preciso remover e adicionar de novo).
const escuro = window.matchMedia?.('(prefers-color-scheme: dark)');

function aplicar() {
  const dark = !!escuro?.matches;
  document.querySelector('link[rel="apple-touch-icon"]')
    ?.setAttribute('href', dark ? './apple-touch-icon-dark.png' : './apple-touch-icon.png');
  const m = document.querySelector('link[rel="manifest"]');
  if (m) m.setAttribute('href', dark ? './manifest-dark.webmanifest' : './manifest.webmanifest');
}

export function initInstallIcons() {
  aplicar();
  escuro?.addEventListener?.('change', aplicar);
}
