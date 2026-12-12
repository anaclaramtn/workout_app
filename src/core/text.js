import { marked } from 'marked';

export function slug(s) {
  return String(s)
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Texto para comparar em buscas: sem acento, minúsculo. */
export const fold = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Id curto e único para itens criados pela interface. */
export const uid = (prefix = 'x') => prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ESC[c]);

/**
 * Markdown de uma linha (**negrito**, _itálico_, links) em HTML seguro:
 * o texto pode vir da interface ou de APIs, então HTML cru é escapado e só
 * links http(s) são mantidos.
 */
export function inlineHtml(text) {
  const html = marked.parseInline(escapeHtml(text ?? ''));
  return html.replace(/<a href="(?!https?:)[^"]*"/gi, '<a');
}

/** Número digitado ("12,5") ou null quando vazio/inválido. */
export function toNum(v) {
  if (v === '' || v == null) return null;
  const n = Number(String(v).replace(',', '.'));
  return Number.isFinite(n) ? n : null;
}
