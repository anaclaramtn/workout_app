// Backup em arquivo (dias marcados, fichas editadas e preferências), lembrete de backup
// e pedido de armazenamento permanente ao navegador.
import { allKeys, createStore, readJSON, writeJSON } from '../../core/storage.js';
import { diffDays, today } from '../../core/dates.js';

const OURS = /^(d:\d{4}-\d{2}-\d{2}|ficha:|pref:)/;
const INFO = 'pref:backup';

/** Quando o app começou a ser usado neste aparelho, último backup e até quando o lembrete foi adiado. */
export const backupInfo = createStore(INFO, () => ({ desde: today(), ultimo: null, adiadoAte: null }));

/** Grava a data de início no primeiro uso (o padrão só vira registro quando é salvo). */
export function initBackupInfo() {
  if (!backupInfo.isCustom()) backupInfo.update(() => {});
}

export function exportBackup() {
  const data = {};
  for (const k of allKeys()) if (OURS.test(k) && k !== INFO) data[k] = readJSON(k);
  const blob = new Blob([JSON.stringify({ app: 'everyday', v: 1, data }, null, 1)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `everyday-backup-${today()}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  backupInfo.update((b) => { b.ultimo = today(); b.adiadoAte = null; });
}

/** Lê o arquivo e grava as chaves. Devolve quantas foram restauradas. */
export async function importBackup(file) {
  const json = JSON.parse(await file.text());
  // 'meu-dia': backups salvos antes da troca de nome continuam valendo
  if (!['everyday', 'meu-dia'].includes(json?.app) || typeof json.data !== 'object') throw new Error('Arquivo não é um backup do Everyday.');
  let n = 0;
  for (const [k, v] of Object.entries(json.data)) {
    if (OURS.test(k) && k !== INFO && v && typeof v === 'object') {
      writeJSON(k, v);
      n++;
    }
  }
  return n;
}

/* ---------- Lembrete ---------- */

export const REMINDER_DAYS = 14;

/** Há algo que valha guardar? (algum dia marcado ou ficha editada) */
const hasData = () => allKeys().some((k) => /^(d:|ficha:)/.test(k));

/** Dias desde o último backup (ou desde o primeiro uso), quando o lembrete deve aparecer; senão null. */
export function backupDue(info = backupInfo.get(), hoje = today()) {
  if (info.adiadoAte && hoje < info.adiadoAte) return null;
  const desde = diffDays(hoje, info.ultimo || info.desde);
  return desde >= REMINDER_DAYS && hasData() ? desde : null;
}

export function snoozeBackup(dias = 3) {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  const ate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  backupInfo.update((b) => { b.adiadoAte = ate; });
}

/* ---------- Armazenamento permanente ---------- */

/**
 * Pede ao navegador para não apagar os dados do app quando faltar espaço.
 * Devolve true (protegido), false (o navegador recusou) ou null (não suportado).
 */
export async function requestPersistence() {
  try {
    if (!navigator.storage?.persist) return null;
    if (await navigator.storage.persisted()) return true;
    return await navigator.storage.persist();
  } catch {
    return null;
  }
}

export async function persistenceStatus() {
  try {
    return navigator.storage?.persisted ? await navigator.storage.persisted() : null;
  } catch {
    return null;
  }
}
