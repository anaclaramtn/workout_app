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

/* ---------- Dia de treino completo ---------- */

/**
 * A partir deste dia, o treino só fica completo com os blocos, a mobilidade/aquecimento e o
 * cardio registrado. Dias anteriores seguem a regra antiga (só os blocos), para o histórico
 * já marcado não mudar.
 */
export const REGRA_COMPLETO_DESDE = '2026-12-15';
export const exigeMobCardio = (date) => date >= REGRA_COMPLETO_DESDE;

/** Tipos de cardio para escolher ao registrar. */
export const CARDIO_TIPOS = ['Caminhada', 'Esteira', 'Bike', 'Elíptico', 'Escada', 'Outro'];
/** Cardio: no mínimo 20 minutos. */
export const CARDIO_MIN = 20;
export const CARDIO_MINUTOS = [20, 30, 45, 60];

/** Cardio registrado no dia: { tipo, min } com minutos > 0. */
export const cardioFeito = (c) => !!c && Number(c.min) > 0;

/** Os blocos de exercícios estão completos? Sem exercícios, vale o "Marcar treino como feito". */
export function blocosCompletos(secoes, treino) {
  const p = sectionsProgress(secoes || [], treino.ex);
  return p.length ? p.every((s) => s.completa) : !!treino.feito;
}

/**
 * Situação do dia de treino: o que falta e se está completo.
 * { blocos, mob, cardio, exige, completo, faltam: ['mobilidade', 'cardio'] }
 */
export function workoutStatus(w, treino, date) {
  const exige = exigeMobCardio(date);
  const blocos = blocosCompletos(w.secoes, treino);
  const mob = !!treino.mob;
  const cardio = cardioFeito(treino.cardio);
  const faltam = exige ? [!mob && 'mobilidade', !cardio && 'cardio'].filter(Boolean) : [];
  return { blocos, mob, cardio, exige, faltam, completo: blocos && faltam.length === 0 };
}
