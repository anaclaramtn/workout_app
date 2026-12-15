// Compartilhar a ficha: um arquivo só com a dieta e o treino montados, sem o calendário
// (os dias marcados) nem as preferências. Quem recebe usa a mesma dieta e o mesmo treino e
// continua com o próprio histórico.
import { readJSON, remoteApplied, writeJSON } from '../../core/storage.js';
import { today } from '../../core/dates.js';

/** Chaves que vão no arquivo: só as fichas (dieta e treino). */
export const FICHA_KEYS = ['ficha:dieta', 'ficha:treino'];

export function exportFicha() {
  const data = {};
  for (const k of FICHA_KEYS) {
    const v = readJSON(k);
    if (v) data[k] = v;
  }
  const blob = new Blob([JSON.stringify({ app: 'everyday', tipo: 'ficha', v: 1, data }, null, 1)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `everyday-ficha-${today()}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/**
 * Lê o arquivo e troca a dieta e o treino pelos do arquivo. Aceita também os backups antigos
 * (completos): deles só a dieta e o treino são usados; dias marcados e preferências ficam de fora.
 * Devolve o que veio: { dieta, treino }.
 */
export async function importFicha(file) {
  let json;
  try {
    json = JSON.parse(await file.text());
  } catch {
    throw new Error('Este arquivo não é uma ficha do Everyday.');
  }
  // 'meu-dia': arquivos salvos antes da troca de nome continuam valendo
  if (!['everyday', 'meu-dia'].includes(json?.app) || typeof json.data !== 'object') throw new Error('Este arquivo não é uma ficha do Everyday.');
  const veio = { dieta: false, treino: false };
  for (const k of FICHA_KEYS) {
    const v = json.data[k];
    if (v && typeof v === 'object') {
      writeJSON(k, v);
      veio[k === 'ficha:dieta' ? 'dieta' : 'treino'] = true;
    }
  }
  if (!veio.dieta && !veio.treino) throw new Error('O arquivo não tem dieta nem treino.');
  remoteApplied(); // as telas releem a dieta e o treino
  return veio;
}
