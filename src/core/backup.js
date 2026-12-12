// Backup em arquivo: tudo o que o app guardou (dias marcados e fichas editadas).
import { allKeys, readJSON, writeJSON } from './storage.js';
import { today } from './dates.js';

const OURS = /^(d:\d{4}-\d{2}-\d{2}|ficha:|pref:)/;

export function exportBackup() {
  const data = {};
  for (const k of allKeys()) if (OURS.test(k)) data[k] = readJSON(k);
  const blob = new Blob([JSON.stringify({ app: 'meu-dia', v: 1, data }, null, 1)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `meu-dia-backup-${today()}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/** Lê o arquivo e grava as chaves. Devolve quantas foram restauradas. */
export async function importBackup(file) {
  const json = JSON.parse(await file.text());
  if (json?.app !== 'meu-dia' || typeof json.data !== 'object') throw new Error('Arquivo não é um backup do Meu dia.');
  let n = 0;
  for (const [k, v] of Object.entries(json.data)) {
    if (OURS.test(k) && v && typeof v === 'object') {
      writeJSON(k, v);
      n++;
    }
  }
  return n;
}
