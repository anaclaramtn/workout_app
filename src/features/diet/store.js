import { createStore } from '../../core/storage.js';
import { seedMeals, seedMeta } from '../../content/seed.js';
import { dietFromSeed, normalizeDiet } from './model.js';

/** Ficha de dieta: o padrão vem dos markdowns; depois de editada, fica salva no aparelho. */
export const dietStore = createStore('ficha:dieta', () => dietFromSeed(seedMeta, seedMeals), normalizeDiet);

/** Altera uma refeição da ficha pelo id. */
export const updateMeal = (id, fn) =>
  dietStore.update((d) => {
    const m = d.refeicoes.find((x) => x.id === id);
    if (m) fn(m, d);
  });
