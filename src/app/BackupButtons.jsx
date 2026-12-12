import { useRef } from 'react';
import { exportBackup, importBackup } from '../core/backup.js';
import { Download, Upload } from '../ui/icons.jsx';

/** Salvar e restaurar o backup em arquivo (fichas, preferências e todos os dias marcados). */
export function BackupButtons() {
  const file = useRef(null);

  const onFile = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    if (!window.confirm('Restaurar este backup? Os dados atuais deste aparelho serão substituídos pelos do arquivo.')) return;
    try {
      const n = await importBackup(f);
      window.alert(`Backup restaurado (${n} registros).`);
      location.reload();
    } catch (err) {
      window.alert(err.message || 'Não foi possível ler o arquivo.');
    }
  };

  return (
    <>
      <button type="button" className="add-btn" onClick={exportBackup}>
        <Download size={18} /> Salvar backup
      </button>
      <button type="button" className="add-btn" onClick={() => file.current?.click()}>
        <Upload size={18} /> Restaurar backup
      </button>
      <input ref={file} type="file" accept="application/json,.json" hidden onChange={onFile} />
    </>
  );
}
