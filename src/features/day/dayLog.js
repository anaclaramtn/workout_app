// O que foi marcado em cada dia (chave "d:AAAA-MM-DD") e o progresso do anel da semana.
import { readJSON, writeJSON } from '../../core/storage.js';
import { dietStore } from '../diet/store.js';
import { prefsStore } from '../settings/prefs.js';
import { dietProgressItems } from '../diet/model.js';
import { workoutStore } from '../workout/store.js';
import { workoutFor, workoutStatus } from '../workout/model.js';

const empty = () => ({ v: 2, dieta: {}, agua: 0, treino: { feito: false, mob: false, cardio: null, ex: {} } });

export function loadDay(date) {
  const v = readJSON('d:' + date);
  const day = empty();
  if (v && v.v === 2) {
    if (v.dieta && typeof v.dieta === 'object') day.dieta = v.dieta;
    if (Number(v.agua) > 0) day.agua = Math.round(Number(v.agua)); // ml de água bebidos no dia
    if (v.treino && typeof v.treino === 'object') {
      day.treino.feito = !!v.treino.feito;
      day.treino.mob = !!v.treino.mob; // mobilidade/aquecimento antes do treino
      // cardio registrado no dia: { tipo, min }
      const c = v.treino.cardio;
      if (c && typeof c === 'object' && Number(c.min) > 0) day.treino.cardio = { tipo: String(c.tipo || 'Outro'), min: Number(c.min) };
      if (v.treino.ex && typeof v.treino.ex === 'object') day.treino.ex = v.treino.ex;
    }
  }
  return day;
}

export const saveDay = (date, day) => writeJSON('d:' + date, day);

/** % do dia concluído: refeição principal de cada card, contador > 0 e o treino (se houver). */
export function progress(date) {
  const day = loadDay(date);
  const items = dietProgressItems(dietStore.get(), day, { frutas: prefsStore.get().frutas });
  const w = workoutFor(workoutStore.get(), date);
  if (!w.rest) {
    // Igual à tela do treino: blocos completos, mais mobilidade e cardio (desde a regra nova)
    items.push(workoutStatus(w, day.treino, date).completo);
  }
  if (!items.length) return 0;
  return Math.round((items.filter(Boolean).length / items.length) * 100);
}
