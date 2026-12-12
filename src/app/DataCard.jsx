import { useRef } from 'react';
import { exportBackup, importBackup } from '../core/backup.js';
import { Download, Undo, Upload } from '../ui/icons.jsx';
import { EdSection } from '../ui/form.jsx';

/**
 * Situação da ficha (padrão ou editada), restaurar o padrão e backup em arquivo.
 * `store` é a ficha desta tela; `origem` diz de onde vem o padrão.
 */
export function DataCard({ store, nome, origem }) {
  const file = useRef(null);
  store.use(); // re-renderiza quando a ficha muda
  const custom = store.isCustom();

  const restore = () => {
    if (window.confirm(`Voltar a ${nome} para o padrão? As suas alterações nesta ficha serão perdidas.`)) store.reset();
  };

  const onFile = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    try {
      const n = await importBackup(f);
      window.alert(`Backup restaurado (${n} registros).`);
      location.reload();
    } catch (err) {
      window.alert(err.message || 'Não foi possível ler o arquivo.');
    }
  };

  return (
    <EdSection title="Ficha e backup">
      <p className="ed-status">
        {custom
          ? `Você editou ${nome}. As alterações ficam salvas neste aparelho.`
          : `Usando ${nome} padrão, de ${origem}. Ao editar, ela passa a ficar salva neste aparelho.`}
      </p>
      <div className="ed-actions">
        <button type="button" className="add-btn" onClick={exportBackup}>
          <Download size={18} /> Salvar backup
        </button>
        <button type="button" className="add-btn" onClick={() => file.current?.click()}>
          <Upload size={18} /> Restaurar backup
        </button>
        {custom && (
          <button type="button" className="add-btn danger" onClick={restore}>
            <Undo size={18} /> Voltar ao padrão
          </button>
        )}
      </div>
      <p className="sec-hint">O backup guarda as duas fichas e tudo o que você marcou em cada dia.</p>
      <input ref={file} type="file" accept="application/json,.json" hidden onChange={onFile} />
    </EdSection>
  );
}
