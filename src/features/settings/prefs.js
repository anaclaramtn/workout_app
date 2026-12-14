// Preferências do app (aparência). Ficam salvas no aparelho, junto com as fichas.
import { createStore } from '../../core/storage.js';

export const THEMES = [
  ['auto', 'Automático'],
  ['light', 'Claro'],
  ['dark', 'Escuro'],
];
export const COLORS = [
  ['azul', 'Azul', '#1f4e8c'],
  ['verde', 'Verde', '#1f7a5a'],
  ['roxo', 'Roxo', '#5b3fa8'],
  ['rosa', 'Rosa', '#b03a6e'],
  ['laranja', 'Laranja', '#b5541c'],
  ['grafite', 'Grafite', '#2f3a4a'],
  ['petroleo', 'Petróleo', '#156b75'],
  ['indigo', 'Índigo', '#3a3fa0'],
  ['vinho', 'Vinho', '#8e2433'],
  ['oliva', 'Oliva', '#5a6b1f'],
];
export const TEXT_SIZES = [
  ['pequeno', 'Pequeno'],
  ['normal', 'Normal'],
  ['grande', 'Grande'],
];

export const prefsStore = createStore(
  'pref:app',
  () => ({ tema: 'auto', cor: 'azul', texto: 'normal' }),
  (p) => ({
    tema: THEMES.some(([k]) => k === p?.tema) ? p.tema : 'auto',
    cor: COLORS.some(([k]) => k === p?.cor) ? p.cor : 'azul',
    texto: TEXT_SIZES.some(([k]) => k === p?.texto) ? p.texto : 'normal',
  }),
);

/** Aplica tema, cor e tamanho do texto na página (chamado antes do primeiro desenho e a cada mudança). */
export function applyPrefs(p = prefsStore.get()) {
  const root = document.documentElement;
  if (p.tema === 'auto') delete root.dataset.theme;
  else root.dataset.theme = p.tema;
  root.dataset.text = p.texto;
  if (p.cor === 'azul') delete root.dataset.color;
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
