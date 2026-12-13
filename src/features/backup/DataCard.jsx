import { Undo } from '../../ui/icons.jsx';
import { EdSection } from '../../ui/form.jsx';
import { BackupButtons } from './BackupButtons.jsx';

/**
 * Fim dos editores: situação da ficha (padrão ou editada), voltar ao padrão e backup.
 * `store` é a ficha desta tela; o padrão é a ficha vazia.
 */
export function DataCard({ store, nome }) {
  store.use(); // re-renderiza quando a ficha muda
  const custom = store.isCustom();

  const restore = () => {
    if (window.confirm(`Esvaziar ${nome} e começar do zero? Tudo o que você montou nesta ficha será apagado.`)) store.reset();
  };

  return (
    <EdSection title="Ficha e backup">
      <p className="ed-status">
        {custom
          ? `Você editou ${nome}. As alterações ficam salvas neste aparelho.`
          : `Usando ${nome} vazia. Ao editar, ela passa a ficar salva neste aparelho.`}
      </p>
      <div className="ed-actions">
        <BackupButtons />
        {custom && (
          <button type="button" className="add-btn danger" onClick={restore}>
            <Undo size={18} /> Esvaziar a ficha
          </button>
        )}
      </div>
    </EdSection>
  );
}
