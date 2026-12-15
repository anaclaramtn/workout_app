import { Download, MoreVertical, Plus, ShareIOS } from '../../ui/icons.jsx';
import { Sheet } from '../../ui/Sheet.jsx';
import { introStore, isInstalled, platform, promptInstall, useCanPrompt } from './install.js';

/** Ícone do botão do navegador, dentro da frase, para ajudar a achar. */
const I = ({ children }) => <i className="install-ico" aria-hidden="true">{children}</i>;

/** Passo a passo para cada aparelho. */
const STEPS = {
  'ios-safari': [
    <>Toque em <b>Compartilhar</b> <I><ShareIOS size={15} /></I> na barra do Safari</>,
    <>Role e toque em <I><Plus size={15} /></I> <b>Adicionar à Tela de Início</b></>,
    <>Toque em <b>Adicionar</b>, no canto de cima</>,
  ],
  'ios-outro': [
    <>Toque em <b>Compartilhar</b> <I><ShareIOS size={15} /></I>, ao lado do endereço do site</>,
    <>Toque em <I><Plus size={15} /></I> <b>Adicionar à Tela de Início</b></>,
    <>Toque em <b>Adicionar</b></>,
  ],
  android: [
    <>Toque no menu <I><MoreVertical size={15} /></I> do navegador, no canto de cima</>,
    <>Toque em <b>Instalar app</b> (ou <b>Adicionar à tela inicial</b>)</>,
    <>Confirme em <b>Instalar</b></>,
  ],
  'android-samsung': [
    <>Toque no menu do navegador, na barra de baixo</>,
    <>Toque em <b>Adicionar página a</b> e depois em <b>Tela inicial</b></>,
  ],
  'desktop-chrome': [
    <>Clique no menu <I><MoreVertical size={15} /></I> do Chrome, no canto de cima à direita</>,
    <>Vá em <b>Transmitir, salvar e compartilhar</b></>,
    <>Clique em <b>Instalar página como app</b> e confirme em <b>Instalar</b></>,
  ],
  'desktop-edge': [
    <>Clique no menu <b>…</b> do Edge, no canto de cima à direita</>,
    <>Vá em <b>Apps</b> e clique em <b>Instalar este site como um app</b></>,
    <>Confirme em <b>Instalar</b></>,
  ],
  'desktop-safari': [<>No menu <b>Arquivo</b>, escolha <b>Adicionar ao Dock</b></>],
  'desktop-outro': [<>Este navegador não instala apps. Abra o site no <b>Chrome</b>, no <b>Edge</b> ou no <b>Safari</b> para instalar.</>],
};

const TITLE = {
  ios: 'Coloque o Everyday na tela de início do iPhone',
  android: 'Coloque o Everyday na tela inicial do celular',
  desktop: 'Instale o Everyday no computador',
};

/** Por que instalar e o passo a passo deste aparelho (ou o botão Instalar, quando o navegador deixa). */
function InstallHowTo({ canPrompt }) {
  const p = platform();
  return (
    <>
      <p className="install-why">Abre em tela cheia, como um app, e funciona sem internet.</p>
      {canPrompt ? (
        <p className="install-why">É só tocar em Instalar.</p>
      ) : (
        <ol className="install-steps">
          {STEPS[p].map((txt, i) => <li key={i}>{txt}</li>)}
        </ol>
      )}
    </>
  );
}

/**
 * Aviso na tela inicial enquanto o app está aberto no navegador: como instalar neste aparelho.
 * Some quando o app é instalado ou quando a pessoa toca em "Agora não".
 */
export function InstallCard() {
  const intro = introStore.use();
  const canPrompt = useCanPrompt();
  if (isInstalled() || intro.instalar) return null;

  const tipo = platform().split('-')[0];
  const close = () => introStore.update((x) => { x.instalar = true; });

  return (
    <aside className="reminder install" aria-label="Instalar o app">
      <p className="install-title"><b>{TITLE[tipo]}</b></p>
      <InstallHowTo canPrompt={canPrompt} />
      <div className="reminder-actions">
        <button type="button" className="rem-later" onClick={close}>Agora não</button>
        {canPrompt && (
          <button type="button" className="rem-save" onClick={() => promptInstall().then((ok) => ok && close())}>
            <Download size={16} /> Instalar
          </button>
        )}
      </div>
    </aside>
  );
}

/** O mesmo passo a passo numa janela, aberta em Configurações → Sobre → Como instalar o app. */
export function InstallSheet({ onClose }) {
  const canPrompt = useCanPrompt();
  const tipo = platform().split('-')[0];
  return (
    <Sheet title="Instalar o app" sub={TITLE[tipo]} onClose={onClose} className="install-sheet">
      {(close) => (
        <div className="install">
          <InstallHowTo canPrompt={canPrompt} />
          {canPrompt && (
            <button type="button" className="cta" onClick={() => promptInstall().then((ok) => ok && close())}>
              <Download size={18} /> Instalar
            </button>
          )}
        </div>
      )}
    </Sheet>
  );
}
