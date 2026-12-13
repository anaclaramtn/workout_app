import { Undo } from '../../ui/icons.jsx';
import { EdSection } from '../../ui/form.jsx';
import { BackupButtons } from './BackupButtons.jsx';

/**
 * Fim dos editores: situação da ficha (padrão ou editada), voltar ao padrão e backup.
 * `store` é a ficha desta tela; `origem` diz de onde vem o padrão.
 */
export function DataCard({ store, nome, origem }) {
  store.use(); // re-renderiza quando a ficha muda
  const custom = store.isCustom();

  const restore = () => {
    if (window.confirm(`Voltar ${nome} para o padrão? As suas alterações nesta ficha serão perdidas.`)) store.reset();
  };

  return (
    <EdSection title="Ficha e backup">
      <p className="ed-status">
        {custom
          ? `Você editou ${nome}. As alterações ficam salvas neste aparelho.`
          : `Usando ${nome} padrão${origem ? `, de ${origem}` : ''}. Ao editar, ela passa a ficar salva neste aparelho.`}
      </p>
      <div className="ed-actions">
        <BackupButtons />
        {custom && (
          <button type="button" className="add-btn danger" onClick={restore}>
            <Undo size={18} /> Voltar ao padrão
          </button>
        )}
      </div>
    </EdSection>
  );
}
