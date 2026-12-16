// Estimativa das calorias diárias: perfil salvo no aparelho e cálculo (funções puras).
//
// Gasto em repouso (TMB) pela fórmula de Mifflin-St Jeor; gasto do dia a dia = TMB × 1,2;
// exercício somado à parte pelos METs da intensidade × peso × horas por semana ÷ 7.
// Para perder ou ganhar peso, 1 kg ≈ 7700 kcal distribuídas pelas semanas do ritmo escolhido.
import { createStore } from '../../core/storage.js';

export const SEXOS = [
  ['f', 'Feminino'],
  ['m', 'Masculino'],
];

/** [chave, rótulo, MET, exemplo] */
export const INTENSIDADES = [
  ['leve', 'Leve', 3.5, 'caminhada, alongamento, yoga'],
  ['moderada', 'Moderada', 5, 'musculação, bike, caminhada rápida'],
  ['intensa', 'Intensa', 8, 'corrida, HIIT, treino pesado'],
];

/** [chave, rótulo, kg por semana para perder, kg por semana para ganhar] */
export const RITMOS = [
  ['devagar', 'Devagar', 0.25, 0.1],
  ['moderado', 'Moderado', 0.5, 0.25],
  ['rapido', 'Rápido', 0.75, 0.4],
];

const KCAL_POR_KG = 7700;

/**
 * Proteína por dia, em g por kg (sem exageros):
 *  - 0,8 g/kg é a recomendação para adultos (RDA) e cobre quem não treina;
 *  - perdendo peso, ~1,0 g/kg ajuda a preservar a massa magra (Hudson et al., Adv Nutr 2020);
 *  - com musculação, ~1,2 g/kg, numa faixa de 1,0 a 1,6 g/kg: comer mais que isso deu ganhos pequenos
 *    de massa magra nos estudos (Nunes et al., J Cachexia Sarcopenia Muscle 2022).
 * Com sobrepeso, o cálculo usa o peso que daria IMC 25 (o peso atual superestimaria a necessidade).
 */
export const PROTEINA = { minimo: 0.8, perder: 1.0, treino: 1.2, maxTreino: 1.6, maxSemTreino: 1.2 };
/** Fibras: pelo menos 25 g por dia para adultos (OMS, 2023). */
export const FIBRA_DIA = 25;

/** Faixa de proteína por dia (g) pelo perfil, ou null sem peso e altura. */
export function proteinaDia(p, objetivo) {
  if (!p.peso || !p.altura) return null;
  const pesoSaudavel = 25 * (p.altura / 100) ** 2;
  const ref = Math.min(p.peso, pesoSaudavel);
  const treina = p.dias > 0;
  const fator = treina ? PROTEINA.treino : objetivo === 'perder' ? PROTEINA.perder : PROTEINA.minimo;
  const min = treina || objetivo === 'perder' ? PROTEINA.perder : PROTEINA.minimo;
  const max = treina ? PROTEINA.maxTreino : PROTEINA.maxSemTreino;
  const r = (x) => Math.round((x * ref) / 5) * 5;
  return { alvo: r(fator), min: r(min), max: r(max), ref: Math.round(ref), fator, ajustado: ref < p.peso };
}
/** Abaixo disso a dieta não é indicada sem acompanhamento. */
export const MINIMO = { f: 1200, m: 1500 };

const pick = (list, v, def) => (list.some(([k]) => k === v) ? v : def);
const num = (v) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : null);

export const perfilStore = createStore(
  'pref:perfil',
  () => ({ sexo: 'f', idade: null, altura: null, peso: null, metaPeso: null, intensidade: 'moderada', dias: 3, minutos: 60, ritmo: 'moderado' }),
  (p) => ({
    sexo: pick(SEXOS, p?.sexo, 'f'),
    idade: num(p?.idade),
    altura: num(p?.altura),
    peso: num(p?.peso),
    metaPeso: num(p?.metaPeso),
    intensidade: pick(INTENSIDADES, p?.intensidade, 'moderada'),
    dias: Math.min(7, Math.max(0, Math.round(Number(p?.dias) || 0))),
    minutos: num(p?.minutos) ?? 60,
    ritmo: pick(RITMOS, p?.ritmo, 'moderado'),
  }),
);

/** Faltam dados para calcular? Devolve a lista do que falta. */
export function faltando(p) {
  return [
    !p.idade && 'idade',
    !p.altura && 'altura',
    !p.peso && 'peso',
  ].filter(Boolean);
}

/**
 * Calcula tudo a partir do perfil (null se faltar idade, altura ou peso).
 * {
 *   tmb, base (dia a dia sem exercício), exercicio (média por dia), manter (gasto total),
 *   objetivo: 'perder' | 'ganhar' | 'manter', ajuste (kcal/dia, negativo = déficit),
 *   meta (kcal/dia recomendadas), limitada (bateu no mínimo seguro),
 *   kgSemana (ritmo real), semanas (até a meta de peso), imcMeta
 * }
 */
export function calcular(p) {
  if (faltando(p).length) return null;
  const tmb = 10 * p.peso + 6.25 * p.altura - 5 * p.idade + (p.sexo === 'm' ? 5 : -161);
  const base = tmb * 1.2;
  const met = INTENSIDADES.find(([k]) => k === p.intensidade)[2];
  // Só o gasto acima do repouso (MET - 1), para não contar a TMB duas vezes
  const exercicio = ((met - 1) * p.peso * (p.minutos / 60) * p.dias) / 7;
  const manter = base + exercicio;

  const diff = p.metaPeso ? p.metaPeso - p.peso : 0;
  const objetivo = Math.abs(diff) < 0.5 ? 'manter' : diff < 0 ? 'perder' : 'ganhar';
  const ritmo = RITMOS.find(([k]) => k === p.ritmo);
  let ajuste = 0;
  if (objetivo === 'perder') ajuste = -(ritmo[2] * KCAL_POR_KG) / 7;
  if (objetivo === 'ganhar') ajuste = (ritmo[3] * KCAL_POR_KG) / 7;

  let meta = manter + ajuste;
  const minimo = MINIMO[p.sexo];
  const limitada = objetivo === 'perder' && meta < minimo;
  if (limitada) meta = Math.min(manter, minimo);
  ajuste = meta - manter;

  const kgSemana = (Math.abs(ajuste) * 7) / KCAL_POR_KG;
  const semanas = objetivo !== 'manter' && kgSemana > 0 ? Math.ceil(Math.abs(diff) / kgSemana) : null;
  const imcMeta = p.metaPeso ? p.metaPeso / (p.altura / 100) ** 2 : null;

  const r = (x) => Math.round(x);
  return {
    tmb: r(tmb), base: r(base), exercicio: r(exercicio), manter: r(manter),
    objetivo, ajuste: r(ajuste), meta: Math.round(meta / 10) * 10, limitada,
    kgSemana, semanas, imcMeta,
    proteina: proteinaDia(p, objetivo), fibra: FIBRA_DIA,
  };
}
