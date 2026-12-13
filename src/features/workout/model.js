// Ficha de treino: formato salvo e regras de progresso. Funções puras, sem React.
//
// {
//   v: 1, nome: 'Plano', descanso: 'Domingo é dia de descanso.',
//   dias: { 0..6: null (descanso) | { titulo, sub, secoes: [Secao] } },   // 0 = domingo
// }
// Secao     = { id, titulo, minimo (ou null), exercicios: [Exercicio] }
// Exercicio = { id, nome, series, obs, principal,
//               wger?: { id, imagens: [url], descricao, credito } }   // quando veio da busca

import { parse } from '../../core/dates.js';

export const WORKOUT_VERSION = 1;

/** Ficha inicial: a semana sem treinos, para a pessoa montar no editor. */
export function emptyWorkout() {
  const dias = {};
  for (let i = 0; i < 7; i++) dias[i] = null;
  return { v: WORKOUT_VERSION, nome: 'Meu treino', descanso: 'Dia de descanso.', dias };
}

/** Nenhum dia da semana tem treino? */
export const isEmptyWorkout = (w) => Object.values(w.dias).every((d) => !d);

export function normalizeWorkout(w) {
  const arr = (v) => (Array.isArray(v) ? v : []);
  const dias = {};
  for (let i = 0; i < 7; i++) {
    const d = w?.dias?.[i];
    dias[i] = d
      ? {
          titulo: d.titulo || '', sub: d.sub || '',
          secoes: arr(d.secoes).map((s) => ({
            minimo: null, ...s,
            exercicios: arr(s.exercicios).map((e) => ({ series: '', obs: '', principal: false, ...e })),
          })),
        }
      : null;
  }
  return { v: WORKOUT_VERSION, nome: w?.nome || 'Plano', descanso: w?.descanso || '', dias };
}

/** Treino do dia (ou descanso). */
export function workoutFor(w, date) {
  const dia = w.dias[parse(date).getDay()];
  if (!dia) return { rest: true, phase: w.nome, msg: w.descanso };
  return { rest: false, phase: w.nome, ...dia };
}

/** Cada seção conta no máximo o seu "mínimo" (ex.: mobilidade completa com 3). */
export function sectionsProgress(secoes, marcados) {
  return secoes
    .filter((s) => s.exercicios.length > 0)
    .map((s) => {
      const meta = s.minimo ? Math.min(s.minimo, s.exercicios.length) : s.exercicios.length;
      const feitos = s.exercicios.filter((e) => marcados[e.id]).length;
      return { ...s, meta, feitos, completa: feitos >= meta };
    });
}
