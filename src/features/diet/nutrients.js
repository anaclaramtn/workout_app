// Proteína e fibras do dia, a partir dos alimentos marcados, e o aviso quando estão baixas.
//
// Cada alimento guarda proteína e fibra por 100 g (prot100, fibra100). Os adicionados antes disso
// são procurados pelo nome na TACO. Itens sem alimento (só nome e kcal, caixas como "Coloquei whey")
// não têm esses dados: o aviso só aparece quando a maior parte das calorias do dia é conhecida.
import { useEffect, useState } from 'react';
import { fold } from '../../core/text.js';
import { loadTaco } from './nutrition/index.js';
import { currentOption, diaItens, FORA, isFruitCounter, counterTotal, mealState, usesFixed } from './model.js';

/* ---------- TACO por nome (carregada uma vez) ---------- */
let mapa = null;
let carregando = null;
function carregar() {
  carregando ||= loadTaco().then((foods) => {
    mapa = new Map(foods.map((f) => [fold(f.n), { p: f.p ?? null, f: f.f ?? null }]));
  });
  return carregando;
}
/** Devolve true quando a TACO já está carregada (re-renderiza ao terminar). */
export function useNutrientes() {
  const [ok, setOk] = useState(!!mapa);
  useEffect(() => {
    if (!mapa) carregar().then(() => setOk(true));
  }, []);
  return ok;
}

/** Proteína e fibra de um item (g), ou null se não houver dados. */
function doItem(it) {
  const a = it?.alimento;
  if (!a || !(Number(a.gramas) > 0)) return null;
  let p = a.prot100;
  let f = a.fibra100;
  if (p == null || f == null) {
    const t = mapa?.get(fold(a.nome || ''));
    if (t) {
      p ??= t.p;
      f ??= t.f;
    }
  }
  if (p == null || f == null) return null;
  return { p: (p * a.gramas) / 100, f: (f * a.gramas) / 100 };
}

/** Uma fruta tem, em média, ~2 g de fibra (banana prata 2,0; maçã 1,3; laranja 1,8; mamão 1,8 g, TACO). */
const FIBRA_POR_FRUTA = 2;

/**
 * Soma do dia: { kcal (contadas), conhecidas (kcal com dados), prot, fibra, fibraFrutas, frutas (quantas),
 *   lista: [{ texto, kcal, p, f }] (p e f null = sem dados) }.
 * Segue a mesma regra das calorias: só entra a refeição marcada como feita, a opção escolhida
 * e o que foi adicionado no dia.
 */
export function nutrientesDoDia(diet, day, { frutas = true } = {}) {
  const t = { kcal: 0, conhecidas: 0, prot: 0, fibra: 0, fibraFrutas: 0, frutas: 0, lista: [] };
  const soma = (itens) => {
    for (const it of itens) {
      const k = Number(it.kcal) || 0;
      t.kcal += k;
      const n = doItem(it);
      t.lista.push({ texto: it.texto || it.alimento?.nome || 'Alimento', kcal: k, p: n?.p ?? null, f: n?.f ?? null });
      if (!n) continue;
      t.conhecidas += k;
      t.prot += n.p;
      t.fibra += n.f;
    }
  };
  // Calorias sem alimentos (valor fixo, caixas marcadas): sem dados de proteína e fibra
  const fixo = (texto, k) => {
    t.kcal += Number(k) || 0;
    if (Number(k) > 0) t.lista.push({ texto, kcal: Number(k), p: null, f: null });
  };

  for (const m of diet.refeicoes) {
    const ms = mealState(day, m);
    if (m.tipo === 'contador') {
      const n = counterTotal(diet, day, m);
      if (isFruitCounter(m)) {
        if (frutas) { t.frutas += n; t.fibraFrutas += n * FIBRA_POR_FRUTA; }
      } else if (n && m.kcalCada) fixo(`${n} × ${m.titulo}`, n * m.kcalCada); // como em dayKcal
      continue;
    }
    const opt = currentOption(m, ms);
    const feito = m.marcar[0] && ms.marcados[m.marcar[0].id];
    const on = (c) => ms.marcados[c.id] && !c.conta;
    if (feito && !(m.opcoes?.length && !opt)) {
      if (usesFixed(m.kcal, m.base)) fixo(m.titulo, m.kcal); else soma(m.base);
      if (opt) { if (usesFixed(opt.kcal, opt.itens)) fixo(opt.nome || m.titulo, opt.kcal); else soma(opt.itens); }
    }
    if (feito && opt) for (const e of opt.extras) if (on(e)) fixo(e.label, e.kcal);
    for (const c of m.marcar.slice(1)) if (on(c)) fixo(c.label, c.kcal);
    soma(ms.dia);
  }
  soma(diaItens(day, FORA));
  return t;
}

/**
 * Proteína ou fibras baixas para o que já foi comido? Compara com o esperado para essas calorias
 * (a meta do dia proporcional ao que já se comeu), para valer ao longo do dia.
 *  - proteína: abaixo do mínimo da faixa (pelo perfil em Calorias); sem perfil, abaixo de 10% das
 *    calorias, o mínimo da faixa aceitável de proteína para adultos;
 *  - fibras: abaixo de 80% de 25 g/dia (OMS) proporcional.
 * Só avalia depois de ~30% da meta comida e com pelo menos 60% das calorias com dados.
 */
export function avaliar(t, metaKcal, proteina) {
  if (!(metaKcal > 0) || t.kcal < metaKcal * 0.3 || t.conhecidas < t.kcal * 0.6) return null;
  const parte = Math.min(1, t.kcal / metaKcal);
  const escala = t.kcal / t.conhecidas; // estima o que falta saber pelo que é conhecido
  const prot = t.prot * escala;
  const fibra = t.fibra * escala + t.fibraFrutas; // as frutas do contador não têm calorias: somam à parte
  const protMin = proteina ? proteina.min * parte : (t.kcal * 0.1) / 4;
  const fibraMin = 25 * 0.8 * parte;
  const r = (x) => Math.round(x);
  return {
    protBaixa: prot < protMin,
    fibraBaixa: fibra < fibraMin,
    prot: r(prot),
    protMin: r(protMin),
    fibra: r(fibra),
    fibraMin: r(fibraMin),
  };
}
