// Sugestões que aparecem na busca de alimentos antes de digitar:
//  - Recentes: o que você já adicionou, com a mesma porção (um toque e pronto).
//  - Rápidos: uma lista curta e fixa, em porções de casa.
import { readJSON, writeJSON } from '../../../core/storage.js';
import { uid } from '../../../core/text.js';

const KEY = 'pref:recentes';
const MAX = 8;

/** Item da ficha a partir de uma porção de casa (kcal pela kcal/100 g). */
const porcao = (texto, nome, gramas, kcal100, fonte = 'TACO') => ({
  texto, kcal: Math.round((kcal100 * gramas) / 100), alimento: { fonte, nome, kcal100, gramas },
});

/** Porções de casa; kcal da TACO, ou média dos rótulos quando a TACO não tem. */
export const QUICK = [
  porcao('1 pão francês (50 g)', 'Pão, trigo, francês', 50, 300),
  porcao('1 banana prata (70 g)', 'Banana, prata, crua', 70, 98),
  porcao('1 ovo cozido (50 g)', 'Ovo, de galinha, inteiro, cozido/10minutos', 50, 146),
  porcao('1 pote de iogurte natural (170 g)', 'Iogurte, natural', 170, 51),
  porcao('1 xícara de café com leite (100 ml de leite desnatado)', 'Leite, de vaca, desnatado, líquido', 100, 34, 'Rótulos (média)'),
  porcao('1 pão de queijo médio (40 g)', 'Pão, de queijo, assado', 40, 363),
  porcao('1 punhado de castanha-de-caju (20 g)', 'Castanha-de-caju, torrada, salgada', 20, 570),
  porcao('1 barra de cereal (25 g)', 'Barra de cereal', 25, 390, 'Rótulos (média)'),
  porcao('3 bolachas de água e sal (18 g)', 'Biscoito, salgado, cream cracker', 18, 432),
];

export function getRecent() {
  const v = readJSON(KEY);
  return Array.isArray(v) ? v.filter((x) => x && typeof x.texto === 'string') : [];
}

/** Guarda o item no topo dos recentes (sem repetir o mesmo texto). */
export function pushRecent(item) {
  const { id, ...rest } = item;
  const list = [rest, ...getRecent().filter((x) => x.texto !== rest.texto)].slice(0, MAX);
  writeJSON(KEY, list);
}

/** Cópia nova (com id próprio) para entrar na ficha. */
export const toItem = (s) => ({ ...structuredClone(s), id: uid('i') });
