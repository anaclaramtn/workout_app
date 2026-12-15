// Preferências do app (aparência). Ficam salvas no aparelho, junto com as fichas.
import { createStore } from '../../core/storage.js';

export const THEMES = [
  ['auto', 'Automático'],
  ['light', 'Claro'],
  ['dark', 'Escuro'],
];
export const COLORS = [
  ['marinho', 'Marinho', '#1d3557'],
  ['petroleo', 'Petróleo', '#156b75'],
  ['oliva', 'Oliva', '#5a6b1f'],
  ['mostarda', 'Mostarda', '#86620f'],
  ['terracota', 'Terracota', '#a0482a'],
  ['vinho', 'Vinho', '#8e2433'],
  ['cafe', 'Café', '#5e4130'],
  ['grafite', 'Grafite', '#2f3a4a'],
];
/** Cores que saíram: quem usava passa para a mais parecida. */
const OLD_COLORS = { azul: 'marinho', indigo: 'marinho', verde: 'petroleo', roxo: 'vinho', rosa: 'vinho', laranja: 'terracota' };
export const TEXT_SIZES = [
  ['pequeno', 'Pequeno'],
  ['normal', 'Normal'],
  ['grande', 'Grande'],
];

export const prefsStore = createStore(
  'pref:app',
  () => ({ tema: 'auto', cor: 'marinho', texto: 'normal', avisos: true, frutas: false, agua: false }),
  (p) => ({
    // O que acompanhar na tela da dieta: frutas e água do dia começam desligadas
    frutas: p?.frutas === true,
    // Avisos com explicação e fontes (água, frutas, refeições, mobilidade, cardio): começam ligados
    avisos: p?.avisos !== false,
    agua: p?.agua === true,
    tema: THEMES.some(([k]) => k === p?.tema) ? p.tema : 'auto',
    cor: COLORS.some(([k]) => k === p?.cor) ? p.cor : OLD_COLORS[p?.cor] || 'marinho',
    texto: TEXT_SIZES.some(([k]) => k === p?.texto) ? p.texto : 'normal',
  }),
);

/** Aplica tema, cor e tamanho do texto na página (chamado antes do primeiro desenho e a cada mudança). */
export function applyPrefs(p = prefsStore.get()) {
  const root = document.documentElement;
  if (p.tema === 'auto') delete root.dataset.theme;
  else root.dataset.theme = p.tema;
  root.dataset.text = p.texto;
  if (p.cor === 'marinho') delete root.dataset.color; // Marinho é o padrão do CSS
  else root.dataset.color = p.cor;
  // Barra do sistema (PWA instalado) com a cor do papel do tema atual
  // (--bg é uma mistura de cores: lê o valor final pintando um elemento de teste)
  const probe = document.createElement('i');
  probe.style.cssText = 'position:absolute;width:0;height:0;background:var(--bg)';
  document.body?.appendChild(probe);
  const bg = document.body ? getComputedStyle(probe).backgroundColor : '';
  probe.remove();
  if (bg) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bg);
  document.querySelector('meta[name="color-scheme"]')?.setAttribute('content', p.tema === 'auto' ? 'light dark' : p.tema);
}
