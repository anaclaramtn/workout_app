// Busca de alimentos com kcal por 100 g, de duas fontes:
//  - TACO (Tabela Brasileira de Composição de Alimentos, NEPA/UNICAMP): alimentos básicos,
//    vai junto com o app e funciona sem internet.
//  - Open Food Facts (API pública): produtos industrializados vendidos no Brasil.
//
// Resultado: { id, fonte, nome, marca, kcal100, proteina, carbo, gordura }

import { fold } from '../../../core/text.js';

let taco;
const loadTaco = () => (taco ||= import('./taco.json').then((m) => m.default.filter((f) => !hiddenRaw(f, m.default))));

/* ---------- Só o que se come pronto ----------
   A TACO traz muitos alimentos crus (arroz cru, frango cru...), com calorias bem diferentes
   das do prato pronto: 100 g de arroz cru têm ~360 kcal; cozido, ~128. Eles ficam de fora da
   busca. Ficam só os crus que se comem assim: frutas, folhas e legumes de salada, aveia,
   castanhas, coco. */
const RAW = /(^|, )crua?s?(,|$)/;
const PREP = /^(crua?s?|cozid[oa]s?|grelhad[oa]s?|assad[oa]s?|frit[oa]s?|refogad[oa]s?|ensopad[oa]s?|cozid[oa]s? .*|.*minutos?)$/;
/** Nome sem o modo de preparo: "Arroz, tipo 1, cru" e "Arroz, tipo 1, cozido" → "arroz, tipo 1". */
const baseName = (n) => fold(n).split(',').map((x) => x.trim()).filter((x) => !PREP.test(x)).join(', ');
/** Comidas que só se comem cozidas, mesmo quando a TACO não tem a versão pronta. */
const ALWAYS_COOKED = /^(arroz|carne|frango|porco|peru|ovo|atum|corimba|corvina|lambari|pescadinha|porquinho|sardinha|tucunare|macarrao|lasanha|pastel|canjica|grao-de-bico|guandu|mandioca|inhame|cara|batata|milho, verde)\b/;
let comPreparo;
function hiddenRaw(f, all) {
  const n = fold(f.n);
  if (!RAW.test(n)) return false;
  comPreparo ||= new Set(all.filter((x) => !RAW.test(fold(x.n))).map((x) => baseName(x.n)));
  return comPreparo.has(baseName(f.n)) || ALWAYS_COOKED.test(n);
}

/** Alimentos da TACO que contêm todas as palavras buscadas. */
export async function searchTaco(query, limit = 25) {
  const words = fold(query).split(/[\s,]+/).filter(Boolean);
  if (!words.length) return [];
  const foods = await loadTaco();
  const out = [];
  for (const f of foods) {
    const name = fold(f.n);
    if (!words.every((w) => name.includes(w))) continue;
    // Prefere nomes que começam com a busca, depois os mais curtos
    const score = (name.startsWith(words[0]) ? 0 : 100) + name.length;
    out.push({
      score, id: 'taco:' + f.n, fonte: 'TACO', nome: f.n, marca: '',
      kcal100: f.k, proteina: f.p, carbo: f.c, gordura: f.g,
    });
  }
  return out.sort((a, b) => a.score - b.score).slice(0, limit);
}

const OFF = 'https://search.openfoodfacts.org/search';

/** Produtos do Open Food Facts vendidos no Brasil (precisa de internet). */
export async function searchOpenFoodFacts(query, signal) {
  const q = query.trim();
  if (q.length < 2) return [];
  const url =
    `${OFF}?q=${encodeURIComponent(`${q} countries:"en:brazil"`)}` +
    '&langs=pt&page_size=20&fields=code,product_name,brands,nutriments';
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error('Open Food Facts indisponível agora');
  const json = await res.json();
  const seen = new Set();
  return (json.hits || [])
    .map((h) => {
      const n = h.nutriments || {};
      const kcal = n['energy-kcal_100g'];
      const marca = (h.brands || []).map((b) => String(b).replace(/^xx:/, '')).join(', ');
      return {
        id: 'off:' + h.code, fonte: 'Open Food Facts', nome: (h.product_name || '').trim(), marca,
        kcal100: typeof kcal === 'number' ? Math.round(kcal) : null,
        proteina: n.proteins_100g ?? null, carbo: n.carbohydrates_100g ?? null, gordura: n.fat_100g ?? null,
        codigo: h.code,
      };
    })
    .filter((f) => {
      const key = fold(f.nome + '|' + f.marca);
      if (!f.nome || f.kcal100 == null || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

/** Kcal de uma porção. */
export const kcalFor = (food, gramas) => Math.round(((food.kcal100 || 0) * (Number(gramas) || 0)) / 100);
