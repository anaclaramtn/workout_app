// Lê os arquivos markdown de sources/ e workout/ durante o build (e com recarga ao vivo no `npm run dev`).
import { parseMeal, parseRecipe, parseBlocks, parsePlan, splitFrontmatter } from './parse.js';

const notReadme = ([path]) => !/\/readme\.md$/i.test(path);
const sorted = (files) => Object.entries(files).filter(notReadme).sort(([a], [b]) => a.localeCompare(b));

const dietaFile = import.meta.glob('/sources/dieta.md', { query: '?raw', import: 'default', eager: true });
const mealFiles = import.meta.glob('/sources/refeicoes/*.md', { query: '?raw', import: 'default', eager: true });
const recipeFiles = import.meta.glob('/sources/molhos/*.md', { query: '?raw', import: 'default', eager: true });
const blockFiles = import.meta.glob('/workout/aquecimentos.md', { query: '?raw', import: 'default', eager: true });
const planFiles = import.meta.glob('/workout/*.md', { query: '?raw', import: 'default', eager: true });

const dieta = splitFrontmatter(Object.values(dietaFile)[0] || '');

export const meta = {
  kcal: Number(dieta.meta.meta_kcal) || 1400,
  nota: dieta.body.trim(),
};

export const meals = sorted(mealFiles).map(([path, raw]) => parseMeal(raw, path));

export const recipes = sorted(recipeFiles).map(([path, raw]) => parseRecipe(raw, path));

const blocks = parseBlocks(Object.values(blockFiles)[0] || '');

export const plans = sorted(planFiles)
  .filter(([path]) => !/\/aquecimentos\.md$/i.test(path))
  .map(([path, raw]) => parsePlan(raw, path, blocks))
  // Planos sem "desde" valem desde sempre; o de início mais recente ganha.
  .sort((a, b) => (a.desde || '').localeCompare(b.desde || ''));
