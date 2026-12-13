import { createStore } from '../../core/storage.js';
import { emptyWorkout, normalizeWorkout } from './model.js';

/** Ficha de treino: começa sem treinos; depois de editada, fica salva no aparelho. */
export const workoutStore = createStore('ficha:treino', emptyWorkout, normalizeWorkout);

/** Altera o treino de um dia da semana (0 = domingo). */
export const updateDay = (dow, fn) =>
  workoutStore.update((w) => {
    fn(w.dias[dow], w);
  });
