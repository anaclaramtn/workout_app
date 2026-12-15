// Ficha de dieta: formato salvo e cálculos de calorias. Funções puras, sem React.
//
// {
//   v: 3, metaKcal: 1400, nota: 'Valores aproximados',
//   refeicoes: [
//     { id, tipo: 'refeicao', titulo, kcal (valor antigo fixo ou null), notas: [],
//       base: [Item],                       // vai em todas as opções
//       rotulo: 'Proteína',                 // nome da escolha
//       opcoes: [{ id, nome, kcal (antigo), itens: [Item], extras: [Caixa] }],
//       marcar: [Caixa] },                  // a 1ª é "fiz a refeição"
//     { id, tipo: 'contador', titulo, kcalCada, max, idealMin, idealMax, notas: [] },
//   ],
// }
// Item  = { id, texto, kcal, alimento?: { fonte, nome, kcal100, gramas } }
// Caixa = { id, label, kcal, obs, conta }   (conta: id de um contador que ela soma)

export const DIET_VERSION = 3;

/**
 * Margens de erro das calorias do dia (regra fixa do app), em porcentagem da meta: as calorias
 * dos alimentos são aproximadas (tabelas, porções a olho), então pequenas diferenças não contam,
 * e a folga cresce junto com a meta (100 kcal pesam mais numa meta de 1.300 do que numa de 2.500).
 */
export const MARGEM_OK_PCT = 7; // até isso, para cima ou para baixo: meta cumprida (verde)
export const MARGEM_LIMITE_PCT = 12; // entre as duas: perto da meta (amarelo); além, acima = vermelho

/** As duas margens em kcal para uma meta: { ok, limite }. */
export const margens = (meta) => ({
  ok: Math.round((meta * MARGEM_OK_PCT) / 100),
  limite: Math.round((meta * MARGEM_LIMITE_PCT) / 100),
});

/**
 * Situação do dia em relação à meta:
 *  - 'ok':    diferença de até 7% da meta, para cima ou para baixo (meta cumprida, verde)
 *  - 'perto': diferença entre 7% e 12% (amarelo, mostra a diferença)
 *  - 'muito': mais de 12% acima (vermelho)
 *  - 'falta': mais de 12% abaixo (o dia ainda está em andamento)
 */
export function calorieStatus(total, meta) {
  const diff = total - meta;
  const d = Math.abs(diff);
  const m = margens(meta);
  if (d <= m.ok) return { tipo: 'ok', diff };
  if (d <= m.limite) return { tipo: 'perto', diff };
  return { tipo: diff > 0 ? 'muito' : 'falta', diff };
}

/** Contador de frutas do dia (toca no quadradinho de quantas comeu). Não entra na soma de calorias. */
export const fruitCounter = () => ({
  id: 'frutas', tipo: 'contador', titulo: 'Frutas do dia', notas: [], kcalCada: 0, max: 8, idealMin: 2, idealMax: 3,
});

/** Garante os campos esperados numa ficha salva (versões antigas, backup editado à mão). */
export function normalizeDiet(d) {
  const arr = (v) => (Array.isArray(v) ? v : []);
  const refeicoes = arr(d?.refeicoes);
  // v2: fichas salvas antes ganham o contador de frutas uma vez (se apagado depois, não volta)
  const isFruit = (m) => m.tipo === 'contador' && /fruta/i.test(m.titulo || m.id);
  const v = Number(d?.v) || 1;
  if (v < 2 && !refeicoes.some(isFruit)) refeicoes.push(fruitCounter());
  // v3: frutas deixam de somar calorias
  const lista = v < 3 ? refeicoes.map((m) => (isFruit(m) ? { ...m, kcalCada: 0 } : m)) : refeicoes;
  return {
    v: DIET_VERSION,
    metaKcal: Number(d?.metaKcal) || 1400,
    nota: d?.nota || '',
    refeicoes: lista.map((m) =>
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

/**
 * Kcal = soma dos alimentos. O valor fixo antigo (kcal da refeição/opção) só vale
 * enquanto nenhum alimento tem calorias: ao adicionar um, a soma passa a mandar.
 */
const withKcal = (itens) => itens.some((x) => x.kcal != null && x.kcal !== '');
/** O valor fixo antigo ainda está valendo? */
export const usesFixed = (kcal, itens) => kcal != null && !withKcal(itens);
export const baseKcal = (meal) => (usesFixed(meal.kcal, meal.base) ? meal.kcal : itemsKcal(meal.base));
export const optionKcal = (o) => (usesFixed(o.kcal, o.itens) ? o.kcal : itemsKcal(o.itens));

/** Ficha inicial: refeições vazias, para a pessoa montar com os próprios alimentos. */
export function emptyDiet(metaKcal = 1400, nota = 'Valores aproximados') {
  const meal = (id, titulo, botao) => ({
    id, tipo: 'refeicao', titulo, kcal: null, notas: [], base: [], rotulo: '', opcoes: [],
    marcar: [{ id: `${id}:feito`, label: botao, kcal: null, obs: '', conta: null }],
  });
  return {
    v: DIET_VERSION,
    metaKcal,
    nota,
    refeicoes: [
      meal('cafe-da-manha', 'Café da manhã', 'Tomei o café da manhã'),
      meal('almoco', 'Almoço', 'Almocei'),
      meal('lanche', 'Lanche da tarde', 'Lanchei'),
      meal('jantar', 'Jantar', 'Jantei'),
      fruitCounter(),
    ],
  };
}

export function mealState(day, meal) {
  const s = day.dieta[meal.id] || {};
  return { escolha: s.escolha, marcados: s.marcados || {}, qtd: s.qtd || 0, dia: Array.isArray(s.dia) ? s.dia : [] };
}

/** Chave, no registro do dia, do que foi comido fora das refeições ("Fora do plano"). */
export const FORA = '_fora';
/** Alimentos adicionados só naquele dia (pela tela do dia, sem mexer na ficha). */
export const diaItens = (day, id) => (Array.isArray(day.dieta[id]?.dia) ? day.dieta[id].dia : []);

/**
 * Opção escolhida no dia, ou null. Por padrão nenhuma vem marcada: o que está na ficha
 * só entra nas calorias quando a pessoa escolhe uma opção. (escolha null = "nenhuma".)
 */
export function currentOption(meal, ms) {
  if (!meal.opcoes?.length || ms.escolha === null) return null;
  const o = meal.opcoes.find((x) => x.id === ms.escolha);
  if (o) return o;
  // Dias marcados antes desta regra não guardavam a escolha e usavam a 1ª opção
  return meal.marcar[0] && ms.marcados[meal.marcar[0].id] ? meal.opcoes[0] : null;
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
  // Com opções e nenhuma escolhida, nada da ficha conta (nem os alimentos fixos)
  const daFicha = meal.opcoes?.length && !opt ? 0 : baseKcal(meal) + (opt ? optionKcal(opt) : 0);
  const exibir = daFicha + extras;
  const [principal, ...outras] = meal.marcar;
  const feito = principal && ms.marcados[principal.id];
  const adicionais = outras.reduce((t, c) => t + (on(c) ? c.kcal || 0 : 0), 0);
  // O que foi adicionado no dia já foi comido: conta sempre, mesmo sem marcar a refeição
  const doDia = itemsKcal(ms.dia || []);
  return { exibir: exibir + doDia, doDia, contado: (feito ? exibir : 0) + adicionais + doDia };
}

export function dayKcal(diet, day) {
  return diet.refeicoes.reduce(
    (t, m) =>
      t + (m.tipo === 'contador' ? counterTotal(diet, day, m) * (m.kcalCada || 0) : mealKcal(m, mealState(day, m)).contado),
    itemsKcal(diaItens(day, FORA)),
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
