import { createStore } from '../../core/storage.js';
import { seedPlan } from '../../content/seed.js';
import { normalizeWorkout, workoutFromSeed } from './model.js';

/** Ficha de treino: o padrão vem de assets/workout/plano.md; depois de editada, fica salva no aparelho. */
export const workoutStore = createStore('ficha:treino', () => workoutFromSeed(seedPlan), normalizeWorkout);

/** Altera o treino de um dia da semana (0 = domingo). */
export const updateDay = (dow, fn) =>
  workoutStore.update((w) => {
    fn(w.dias[dow], w);
  });
