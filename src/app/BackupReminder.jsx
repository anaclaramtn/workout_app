import { backupDue, backupInfo, exportBackup, snoozeBackup } from '../core/backup.js';
import { Download } from '../ui/icons.jsx';

/** Aviso discreto quando faz tempo desde o último backup. "Depois" adia por 3 dias. */
export function BackupReminder() {
  const info = backupInfo.use();
  const dias = backupDue(info);
  if (dias == null) return null;

  return (
    <aside className="reminder" role="status">
      <p>
        <b>{info.ultimo ? `Último backup há ${dias} dias.` : 'Você ainda não salvou um backup.'}</b>{' '}
        Os dados ficam só neste aparelho.
      </p>
      <div className="reminder-actions">
        <button type="button" className="rem-later" onClick={() => snoozeBackup(3)}>Depois</button>
        <button type="button" className="rem-save" onClick={exportBackup}>
          <Download size={16} /> Salvar backup
        </button>
      </div>
    </aside>
  );
}
