// Conteúdo padrão (o "modelo" das fichas), lido dos markdowns de assets/ durante o build.
// A ficha que a pessoa edita no app fica salva no aparelho e parte daqui.
import { marked } from 'marked';
import { parseMeal, parseRecipe, parseBlocks, parsePlan, splitFrontmatter } from './parse.js';
import { slug } from '../core/text.js';

const notReadme = ([path]) => !/\/readme\.md$/i.test(path);
const sorted = (files) => Object.entries(files).filter(notReadme).sort(([a], [b]) => a.localeCompare(b));

const dietaFile = import.meta.glob('/assets/recipes/dieta.md', { query: '?raw', import: 'default', eager: true });
const mealFiles = import.meta.glob('/assets/recipes/refeicoes/*.md', { query: '?raw', import: 'default', eager: true });
const recipeFiles = import.meta.glob('/assets/recipes/molhos/*.md', { query: '?raw', import: 'default', eager: true });
const blockFiles = import.meta.glob('/assets/workout/aquecimentos.md', { query: '?raw', import: 'default', eager: true });
const planFiles = import.meta.glob('/assets/workout/*.md', { query: '?raw', import: 'default', eager: true });

const dieta = splitFrontmatter(Object.values(dietaFile)[0] || '');

export const seedMeta = {
  kcal: Number(dieta.meta.meta_kcal) || 1400,
  nota: dieta.body.trim(),
};

export const seedMeals = sorted(mealFiles).map(([path, raw]) => parseMeal(raw, path));

export const recipes = sorted(recipeFiles).map(([path, raw]) => parseRecipe(raw, path));

const blocks = parseBlocks(Object.values(blockFiles)[0] || '');

const plans = sorted(planFiles)
  .filter(([path]) => !/\/aquecimentos\.md$/i.test(path))
  .map(([path, raw]) => parsePlan(raw, path, blocks))
  .sort((a, b) => (a.desde || '').localeCompare(b.desde || ''));

/** Plano padrão: o de início mais recente. */
export const seedPlan = plans[plans.length - 1] || null;

/* ---------- Fotos dos exercícios (assets/exercises/<pasta>/) ---------- */

const photoFiles = import.meta.glob('/assets/exercises/*/*.{jpg,jpeg,png,webp,gif,svg}', {
  query: '?url',
  import: 'default',
  eager: true,
});
const creditFiles = import.meta.glob('/assets/exercises/*/credito.md', { query: '?raw', import: 'default', eager: true });

const folderOf = (path) => path.split('/').slice(-2, -1)[0];

/** { "agachamento-livre": { fotos: [url, url], credito: "html" } } */
const photos = {};
for (const [path, url] of Object.entries(photoFiles).sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))) {
  (photos[folderOf(path)] ||= { fotos: [], credito: '' }).fotos.push(url);
}
for (const [path, raw] of Object.entries(creditFiles)) {
  const p = photos[folderOf(path)];
  if (p) p.credito = marked.parseInline(raw.trim());
}

/**
 * Fotos de um exercício pelo nome: "Bird dog (perdigueiro)" -> pasta bird-dog/.
 * Aceita o nome completo, o nome sem parênteses ou uma pasta com o começo do nome.
 */
export function photosFor(nome) {
  const base = nome.replace(/^\s*★\s*/, '');
  const full = slug(base);
  const short = slug(base.replace(/\([^)]*\)/g, ' '));
  if (photos[full]) return photos[full];
  if (photos[short]) return photos[short];
  let best = null;
  for (const k of Object.keys(photos)) {
    if ((full.startsWith(k + '-') || short.startsWith(k + '-')) && (!best || k.length > best.length)) best = k;
  }
  return best ? photos[best] : null;
}
