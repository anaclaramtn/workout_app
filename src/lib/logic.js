import { meals, plans } from '../content/index.js';
import { parse } from './dates.js';

/* ---------- Armazenamento (localStorage, chave "d:AAAA-MM-DD") ---------- */

const mem = {};

function empty() {
  return { v: 2, dieta: {}, treino: { feito: false, ex: {} } };
}

export function loadDay(d) {
  let v = null;
  try {
    const s = localStorage.getItem('d:' + d);
    if (s) v = JSON.parse(s);
  } catch {
    v = null;
  }
  if (!v && mem[d]) v = JSON.parse(JSON.stringify(mem[d]));
  const day = empty();
  if (v && v.v === 2) {
    if (v.dieta && typeof v.dieta === 'object') day.dieta = v.dieta;
    if (v.treino && typeof v.treino === 'object') {
      day.treino.feito = !!v.treino.feito;
      if (v.treino.ex && typeof v.treino.ex === 'object') day.treino.ex = v.treino.ex;
    }
  }
  return day;
}

export function saveDay(d, day) {
  mem[d] = day;
  try {
    localStorage.setItem('d:' + d, JSON.stringify(day));
  } catch {
    /* segue só em memória */
  }
}

/* ---------- Dieta ---------- */

export function mealState(day, meal) {
  const s = day.dieta[meal.id] || {};
  return { escolha: s.escolha, marcados: s.marcados || {}, qtd: s.qtd || 0 };
}

export function currentOption(meal, ms) {
  if (!meal.escolha || !meal.escolha.opcoes.length) return null;
  return meal.escolha.opcoes.find((o) => o.id === ms.escolha) || meal.escolha.opcoes[0];
}

/** Caixas visíveis de uma refeição (extras da opção escolhida + "Marcar"). */
function visibleChecks(meal, ms) {
  const opt = currentOption(meal, ms);
  return [...(opt ? opt.extras : []), ...meal.marcar];
}

/** Quantas caixas "conta: <id>" estão marcadas nas refeições do dia. */
export function linkedCount(day, counterId) {
  let n = 0;
  for (const m of meals) {
    if (m.tipo === 'contador') continue;
    const ms = mealState(day, m);
    for (const c of visibleChecks(m, ms)) if (c.conta === counterId && ms.marcados[c.id]) n++;
  }
  return n;
}

/** Total do contador = caixas marcadas nas refeições + o que foi somado no próprio card. */
export function counterTotal(day, meal) {
  return linkedCount(day, meal.id) + mealState(day, meal).qtd;
}

/** { exibir: kcal mostradas no card, contado: kcal que entram no total do dia } */
export function mealKcal(meal, ms) {
  const opt = currentOption(meal, ms);
  const base = (opt && opt.kcal != null ? opt.kcal : meal.kcal) || 0;
  const on = (c) => ms.marcados[c.id] && !c.conta; // caixas "conta:" entram pelo contador
  const extras = opt ? opt.extras.reduce((t, e) => t + (on(e) ? e.kcal || 0 : 0), 0) : 0;
  const exibir = base + extras;
  const [principal, ...outras] = meal.marcar;
  const feito = principal && ms.marcados[principal.id];
  const adicionais = outras.reduce((t, c) => t + (on(c) ? c.kcal || 0 : 0), 0);
  return { exibir, contado: (feito ? exibir : 0) + adicionais };
}

export function dayKcal(day) {
  return meals.reduce(
    (t, m) => t + (m.tipo === 'contador' ? counterTotal(day, m) * m.kcalCada : mealKcal(m, mealState(day, m)).contado),
    0,
  );
}

/* ---------- Treino ---------- */

export function workoutFor(d) {
  const plan = plans.filter((p) => (!p.desde || d >= p.desde) && (!p.ate || d <= p.ate)).pop();
  if (!plan) return { rest: true, phase: '', msg: 'Nenhum plano cadastrado para este dia.' };
  const dia = plan.dias[d] || plan.dias['dow:' + parse(d).getDay()];
  if (!dia) return { rest: true, phase: plan.nome, msg: plan.descanso };
  return { rest: false, phase: plan.nome, ...dia };
}

/* ---------- Progresso do dia ---------- */

export function progress(d) {
  const day = loadDay(d);
  const items = [];
  for (const m of meals) {
    const ms = mealState(day, m);
    if (m.tipo === 'contador') items.push(counterTotal(day, m) > 0);
    else if (m.marcar[0]) items.push(!!ms.marcados[m.marcar[0].id]);
  }
  if (!workoutFor(d).rest) items.push(day.treino.feito);
  if (!items.length) return 0;
  return Math.round((items.filter(Boolean).length / items.length) * 100);
}
