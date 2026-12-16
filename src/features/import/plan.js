// Lê o modelo preenchido (template.js) e monta a ficha de dieta e/ou de treino.
// Tolerante ao jeito que as IAs costumam responder: ignora negrito, blocos de código,
// acentos e maiúsculas nos marcadores, e avisa as linhas que não entendeu.
import { fold, slug, uid } from '../../core/text.js';
import { searchTaco } from '../diet/nutrition/index.js';
import { META_MAX, META_MIN, metaValida } from '../diet/model.js';

const DAYS = { dom: 0, seg: 1, ter: 2, qua: 3, qui: 4, sex: 5, sab: 6 };
export const DAY_NAMES = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

/** "128", "128 kcal", "~1.200" → número; senão null. */
function toKcal(s) {
  if (s == null) return null;
  const m = String(s).replace(/\.(\d{3})\b/g, '$1').match(/\d+(?:[.,]\d+)?/);
  return m ? Math.round(Number(m[0].replace(',', '.'))) : null;
}

const clean = (s) => s.replace(/\*\*|__|`/g, '').replace(/\s+/g, ' ').trim();
const fields = (s) => s.split('|').map((x) => x.trim());

/** "Segunda e Quinta", "seg, qua, sex", "Segunda a Sexta" → [1, 4] etc. */
function parseDays(s) {
  const out = new Set();
  const day = (t) => DAYS[fold(t).trim().slice(0, 3)];
  for (const part of fold(s).split(/,|;|\/|\s+e\s+/)) {
    const t = part.trim();
    if (!t) continue;
    const range = t.match(/^(\S+)\s+(?:a|ate)\s+(\S+)/);
    if (range && day(range[1]) != null && day(range[2]) != null) {
      for (let d = day(range[1]); ; d = (d + 1) % 7) {
        out.add(d);
        if (d === day(range[2])) break;
      }
    } else if (day(t) != null) out.add(day(t));
    else return null;
  }
  return out.size ? [...out].sort() : null;
}

/** Texto do botão de feito, pelo nome da refeição. */
function doneLabel(titulo) {
  const t = fold(titulo);
  if (t.includes('cafe')) return t.includes('manha') ? 'Tomei o café da manhã' : 'Tomei o café';
  if (t.includes('almoco')) return 'Almocei';
  if (t.includes('jantar') || t.includes('janta')) return 'Jantei';
  if (t.includes('lanche')) return 'Lanchei';
  if (t.includes('ceia')) return 'Fiz a ceia';
  return 'Fiz a refeição';
}

/**
 * Lê o texto. Devolve { meta, meals, days, avisos, ajustes } — meals/days ficam null quando o texto
 * não tem aquela parte (aí a ficha atual não é mexida).
 */
export function parsePlan(text) {
  const avisos = [];
  const meals = [];
  const dayList = []; // { dias: [n], titulo, secoes }
  let meta = null;
  let meal = null; // refeição atual
  let target = null; // lista onde entram os alimentos (base ou opção)
  let wday = null; // treino atual
  let sec = null; // seção atual do treino
  const ids = new Set();
  const uniq = (base) => {
    let id = base || 'refeicao';
    for (let i = 2; ids.has(id); i++) id = `${base}-${i}`;
    ids.add(id);
    return id;
  };

  const ajustes = []; // o que a IA disse que mudou na lista
  let emAjuste = false;
  const lines = String(text).split(/\r?\n/);
  // Resposta com bloco de código: o que fica fora dele é conversa da IA ("Claro! Aqui está…"),
  // ignorada sem aviso (os "> AJUSTE:" valem dentro ou fora)
  const temBloco = lines.some((l) => /^\s*```/.test(l));
  let dentroBloco = false;
  lines.forEach((raw, i) => {
    if (/^\s*```/.test(raw)) dentroBloco = !dentroBloco;
    const aj = raw.match(/^\s*>\s*\**\s*ajuste\s*:?\**\s*(.+)$/i);
    if (aj) {
      emAjuste = !/\(exemplo\)/i.test(aj[1]);
      if (emAjuste) ajustes.push(clean(aj[1]));
      return;
    }
    // continuação de um ajuste: linha ">" recuada logo abaixo dele
    if (emAjuste && /^\s*>\s{2,}\S/.test(raw)) {
      ajustes[ajustes.length - 1] += ' ' + clean(raw.replace(/^\s*>/, ''));
      return;
    }
    emAjuste = false;
    if (/^\s*(>|```|\/\/)/.test(raw)) return;
    const line = clean(raw);
    if (!line || /^[-—–=_*]{3,}$/.test(line)) return;
    const n = i + 1;
    let m;

    if ((m = line.match(/^(?:#\s*refei[cç][aã]o\s*:?|refei[cç][aã]o\s*:)\s*(.+)$/i))) {
      const titulo = m[1].trim();
      const id = uniq(slug(titulo));
      meal = {
        id, tipo: 'refeicao', titulo, kcal: null, meta: null, notas: [], base: [], rotulo: '', opcoes: [],
        marcar: [{ id: `${id}:feito`, label: doneLabel(titulo), kcal: null, obs: '', conta: null }],
      };
      // A mesma refeição duas vezes (ex.: colou o modelo, com o exemplo, junto da resposta):
      // fica a última, que é a da IA
      const dup = meals.findIndex((x) => fold(x.titulo) === fold(titulo));
      if (dup >= 0) {
        meals.splice(dup, 1);
        avisos.push(`${titulo} aparece mais de uma vez; ficou a última.`);
      }
      meals.push(meal);
      target = meal.base;
      wday = sec = null;
      return;
    }
    if ((m = line.match(/^(?:#\s*treino\s*:?|treino\s*:)\s*(.+)$/i))) {
      const [dias, ...resto] = m[1].split(/\s+[—–-]\s+|\s*:\s*/);
      const d = parseDays(dias);
      if (!d) {
        avisos.push(`Linha ${n}: dia da semana não reconhecido em "${dias.trim()}".`);
        wday = sec = null;
      } else {
        wday = { dias: d, titulo: resto.join(' — ').trim() || 'Treino', secoes: [] };
        dayList.push(wday);
        sec = null;
      }
      meal = target = null;
      return;
    }
    if ((m = line.match(/^meta\s*:?\s*(.+)$/i)) && toKcal(m[1]) != null) {
      // Dentro de uma refeição: meta dela; fora (ou "Meta do dia", ou um valor do tamanho da
      // meta do dia, que a IA às vezes repete no fim): meta do dia
      const v = toKcal(m[1]);
      const doDia = !meal || /\bdo dia\b|diaria/.test(fold(m[1])) || (meta != null && v >= meta * 0.8);
      if (doDia) meta = v;
      else meal.meta = v;
      return;
    }

    // Dentro de uma refeição
    if (meal) {
      if ((m = line.match(/^##\s*(?:op[cç][aã]o\s*:?\s*)?(.+)$/i))) {
        const nome = m[1].trim();
        const o = { id: uniq(`${meal.id}-${slug(nome)}`), nome, kcal: null, itens: [], extras: [] };
        meal.opcoes.push(o);
        target = o.itens;
        return;
      }
      if ((m = line.match(/^escolha\s*:\s*(.+)$/i))) return void (meal.rotulo = m[1].trim());
      if ((m = line.match(/^obs(?:erva[cç][aã]o)?\s*:\s*(.+)$/i))) return void meal.notas.push(m[1].trim());
      if ((m = line.match(/^bot[aã]o\s*:\s*(.+)$/i))) return void (meal.marcar[0].label = m[1].trim());
      if ((m = line.match(/^\+\s*(.+)$/))) {
        const [label, kcal] = fields(m[1]);
        meal.marcar.push({ id: uid('c'), label, kcal: toKcal(kcal), obs: '', conta: null });
        return;
      }
      if ((m = line.match(/^(?:[-*•]|\d+[.)])\s*(.+)$/))) {
        const [texto, kcal] = fields(m[1]);
        target.push({ id: uid('i'), texto, kcal: toKcal(kcal) });
        return;
      }
    }

    // Dentro de um treino
    if (wday) {
      if ((m = line.match(/^##\s*(.+)$/))) {
        sec = { id: uid('s'), titulo: m[1].trim(), minimo: null, exercicios: [] };
        wday.secoes.push(sec);
        return;
      }
      if ((m = line.match(/^(?:[-*•]|\d+[.)])\s*(.+)$/))) {
        const [nome, series = '', ...resto] = fields(m[1]);
        let principal = false;
        const obs = resto
          .filter((x) => {
            if (fold(x) !== 'principal') return true;
            principal = true;
            return false;
          })
          .join(' · ');
        if (!sec) {
          sec = { id: uid('s'), titulo: 'Treino', minimo: null, exercicios: [] };
          wday.secoes.push(sec);
        }
        sec.exercicios.push({ id: uid('e'), nome, series, obs, principal });
        return;
      }
    }

    if (temBloco && !dentroBloco) return;
    avisos.push(`Linha ${n} ignorada: "${line.length > 60 ? line.slice(0, 60) + '…' : line}"`);
  });

  // Bloco de código aberto e não fechado: a pessoa copiou só um pedaço da resposta
  if (dentroBloco) avisos.unshift('A resposta parece ter sido copiada pela metade (o bloco de código não fecha). Confira se veio tudo.');

  let days = null;
  if (dayList.length) {
    days = {};
    for (let d = 0; d < 7; d++) days[d] = null;
    for (const w of dayList) {
      for (const d of w.dias) {
        if (days[d]) avisos.push(`${DAY_NAMES[d]} aparece em mais de um treino; ficou o último.`);
        // cada dia com ids próprios
        days[d] = {
          titulo: w.titulo, sub: '',
          secoes: w.secoes.map((s) => ({ ...s, id: uid('s'), exercicios: s.exercicios.map((e) => ({ ...e, id: uid('e') })) })),
        };
      }
    }
  }

  if (meta != null && !metaValida(meta)) {
    avisos.push(`A meta do dia veio como ${meta} kcal, fora do aceito (${META_MIN} a ${META_MAX}); ficou a meta atual.`);
    meta = null;
  }
  return { meta, meals: meals.length ? meals : null, days, avisos, ajustes };
}

/* ---------- Calorias pela TACO ---------- */

const GRAMS = /^(\d+(?:[.,]\d+)?)\s*(?:g|gr|gramas?|ml)\b\.?\s*(?:de|do|da|dos|das)?\s*(.+)$/i;
const STOP = new Set(['de', 'do', 'da', 'dos', 'das', 'com', 'e', 'a', 'o', 'em']);

// Formas que mudam as calorias: só valem quando a pessoa escreveu. Peso = quanto evitar.
const FORMAS = { po: 8, desidratad: 8, farinha: 8, concentrad: 8, frit: 8, barra: 8, calda: 8, enlatad: 6, integral: 4, cru: 3 };

/** Raiz da palavra, sem plural e gênero (cozido/cozida/cozidos → cozid). */
const stem = (w) => w.replace(/(as|os|es|a|o|s)$/, '');
/** Mesma palavra? Igual, ou mesma raiz/prefixo com 4 letras ou mais. */
const same = (a, b) => {
  if (a === b) return true;
  const x = stem(a), y = stem(b);
  return x.length >= 4 && y.length >= 4 && (x.startsWith(y) || y.startsWith(x));
};
const tokens = (s) => fold(s).split(/[^a-z0-9]+/).filter((w) => w && !STOP.has(w));

/** Melhor alimento da TACO para o nome: o que tem mais palavras em comum e nenhuma forma não pedida. */
async function findTaco(nome) {
  const words = tokens(nome);
  if (!words.length) return null;
  // candidatos: busca com todas as palavras e com cada uma delas
  const seen = new Map();
  for (const q of [words.join(' '), ...words]) for (const h of await searchTaco(q, 60)) seen.set(h.id, h);
  if (!seen.size) return null;
  const formas = (h) => {
    const name = tokens(h.nome);
    return Object.entries(FORMAS)
      .filter(([f]) => name.some((t) => t.startsWith(f)) && !words.some((w) => w.startsWith(f)))
      .reduce((t, [, p]) => t + p, 0);
  };
  const score = (h) => {
    const name = tokens(h.nome);
    const comuns = words.filter((w) => name.some((t) => same(w, t))).length;
    const comeca = same(name[0], words[0]) ? 5 : 0;
    return comuns * 10 + comeca - formas(h) - name.length * 0.3;
  };
  const best = [...seen.values()].sort((x, y) => score(y) - score(x))[0];
  // o alimento em si (primeira palavra) tem que estar no nome, e sem forma bem diferente da escrita
  // (ex.: "leite desnatado" só existe em pó na TACO: melhor ficar sem valor do que errado)
  return tokens(best.nome).some((t) => same(t, words[0])) && formas(best) < 8 ? best : null;
}

/**
 * Completa as calorias que vieram em branco procurando o alimento na TACO (precisa da
 * quantidade em gramas). Altera os itens e devolve { taco: [{texto, nome, kcal}], semKcal: [texto] }.
 */
export async function fillKcal(meals) {
  const taco = [];
  const semKcal = [];
  for (const m of meals || []) {
    for (const it of [...m.base, ...m.opcoes.flatMap((o) => o.itens)]) {
      if (it.kcal != null) continue;
      const g = it.texto.match(GRAMS);
      const hit = g && (await findTaco(g[2]));
      if (!hit) {
        semKcal.push(it.texto);
        continue;
      }
      const gramas = Number(g[1].replace(',', '.'));
      it.kcal = Math.round((hit.kcal100 * gramas) / 100);
      it.alimento = { fonte: 'TACO', nome: hit.nome, kcal100: hit.kcal100, gramas, prot100: hit.proteina ?? null, fibra100: hit.fibra ?? null };
      taco.push({ texto: it.texto, nome: hit.nome, kcal: it.kcal });
    }
  }
  return { taco, semKcal };
}
