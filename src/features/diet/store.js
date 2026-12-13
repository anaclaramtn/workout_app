import { createStore } from '../../core/storage.js';
import { seedMeta } from '../../content/seed.js';
import { emptyDiet, normalizeDiet } from './model.js';

/** Ficha de dieta: começa com as refeições vazias; depois de editada, fica salva no aparelho. */
export const dietStore = createStore('ficha:dieta', () => emptyDiet(seedMeta.kcal, seedMeta.nota), normalizeDiet);

/** Altera uma refeição da ficha pelo id. */
export const updateMeal = (id, fn) =>
  dietStore.update((d) => {
    const m = d.refeicoes.find((x) => x.id === id);
    if (m) fn(m, d);
  });
