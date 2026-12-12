// Ficha de dieta: formato salvo e cálculos de calorias. Funções puras, sem React.
//
// {
//   v: 1, metaKcal: 1400, nota: 'Valores aproximados',
//   refeicoes: [
//     { id, tipo: 'refeicao', titulo, kcal (fixas ou null), notas: [],
//       base: [Item],                       // vai em todas as opções
//       rotulo: 'Proteína',                 // nome da escolha
//       opcoes: [{ id, nome, kcal, itens: [Item], extras: [Caixa] }],
//       marcar: [Caixa] },                  // a 1ª é "fiz a refeição"
//     { id, tipo: 'contador', titulo, kcalCada, max, idealMin, idealMax, notas: [] },
//   ],
// }
// Item  = { id, texto, kcal, alimento?: { fonte, nome, kcal100, gramas } }
// Caixa = { id, label, kcal, obs, conta }   (conta: id de um contador que ela soma)

export const DIET_VERSION = 1;

const item = (texto, i, prefix) => ({ id: `${prefix}${i}`, texto, kcal: null });

/** Converte o conteúdo dos markdowns na ficha inicial. */
export function dietFromSeed(meta, meals) {
  return {
    v: DIET_VERSION,
    metaKcal: meta.kcal,
    nota: meta.nota,
    refeicoes: meals.map((m) =>
      m.tipo === 'contador'
        ? {
            id: m.id, tipo: 'contador', titulo: m.titulo, notas: m.notas,
            kcalCada: m.kcalCada, max: m.max, idealMin: m.idealMin, idealMax: m.idealMax,
          }
        : {
            id: m.id, tipo: 'refeicao', titulo: m.titulo, kcal: m.kcal, notas: m.notas,
            base: m.ingredientes.map((t, i) => item(t, i, `${m.id}:b`)),
            rotulo: m.escolha?.rotulo || '',
            opcoes: (m.escolha?.opcoes || []).map((o) => ({
              id: o.id, nome: o.nome, kcal: o.kcal,
              itens: o.itens.map((t, i) => item(t, i, `${m.id}:${o.id}:`)),
              extras: o.extras,
            })),
            marcar: m.marcar,
          },
    ),
  };
}

/** Garante os campos esperados numa ficha salva (versões antigas, backup editado à mão). */
export function normalizeDiet(d) {
  const arr = (v) => (Array.isArray(v) ? v : []);
  return {
    v: DIET_VERSION,
    metaKcal: Number(d?.metaKcal) || 1400,
    nota: d?.nota || '',
    refeicoes: arr(d?.refeicoes).map((m) =>
      m.tipo === 'contador'
        ? { notas: [], kcalCada: 0, max: 8, idealMin: null, idealMax: null, ...m }
        : {
            kcal: null, rotulo: '', ...m, notas: arr(m.notas), base: arr(m.base),
            opcoes: arr(m.opcoes).map((o) => ({ kcal: null, ...o, itens: arr(o.itens), extras: arr(o.extras) })),
            marcar: arr(m.marcar),
          },
    ),
  };
}

/* ---------- Calorias ---------- */

const sum = (list) => list.reduce((t, x) => t + (Number(x.kcal) || 0), 0);

/** Kcal de uma lista de itens (só os que têm valor). */
export const itemsKcal = (itens) => Math.round(sum(itens));

/** Kcal fixas, ou a soma dos alimentos quando ficam em branco. */
export const baseKcal = (meal) => (meal.kcal != null ? meal.kcal : itemsKcal(meal.base));
export const optionKcal = (o) => (o.kcal != null ? o.kcal : itemsKcal(o.itens));

export function mealState(day, meal) {
  const s = day.dieta[meal.id] || {};
  return { escolha: s.escolha, marcados: s.marcados || {}, qtd: s.qtd || 0 };
}

export function currentOption(meal, ms) {
  if (!meal.opcoes?.length) return null;
  return meal.opcoes.find((o) => o.id === ms.escolha) || meal.opcoes[0];
}

/** Caixas visíveis (extras da opção escolhida + "marcar"). */
function visibleChecks(meal, ms) {
  const opt = currentOption(meal, ms);
  return [...(opt ? opt.extras : []), ...meal.marcar];
}

/** Quantas caixas ligadas ao contador estão marcadas nas refeições. */
export function linkedCount(diet, day, counterId) {
  let n = 0;
  for (const m of diet.refeicoes) {
    if (m.tipo === 'contador') continue;
    const ms = mealState(day, m);
    for (const c of visibleChecks(m, ms)) if (c.conta === counterId && ms.marcados[c.id]) n++;
  }
  return n;
}

export const counterTotal = (diet, day, meal) => linkedCount(diet, day, meal.id) + mealState(day, meal).qtd;

/** { exibir: kcal mostradas no card, contado: kcal que entram no total do dia } */
export function mealKcal(meal, ms) {
  const opt = currentOption(meal, ms);
  const on = (c) => ms.marcados[c.id] && !c.conta; // caixas ligadas a contador entram por ele
  const extras = opt ? opt.extras.reduce((t, e) => t + (on(e) ? e.kcal || 0 : 0), 0) : 0;
  const exibir = baseKcal(meal) + (opt ? optionKcal(opt) : 0) + extras;
  const [principal, ...outras] = meal.marcar;
  const feito = principal && ms.marcados[principal.id];
  const adicionais = outras.reduce((t, c) => t + (on(c) ? c.kcal || 0 : 0), 0);
  return { exibir, contado: (feito ? exibir : 0) + adicionais };
}

export function dayKcal(diet, day) {
  return diet.refeicoes.reduce(
    (t, m) =>
      t + (m.tipo === 'contador' ? counterTotal(diet, day, m) * (m.kcalCada || 0) : mealKcal(m, mealState(day, m)).contado),
    0,
  );
}

/** Itens de progresso do dia (para o anel da semana). */
export function dietProgressItems(diet, day) {
  const items = [];
  for (const m of diet.refeicoes) {
    if (m.tipo === 'contador') items.push(counterTotal(diet, day, m) > 0);
    else if (m.marcar[0]) items.push(!!mealState(day, m).marcados[m.marcar[0].id]);
  }
  return items;
}
