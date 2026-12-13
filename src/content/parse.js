import { marked } from 'marked';
import { slug } from '../core/text.js';

export { slug };

/* ---------- Utilitários ---------- */

/** "01-cafe-da-manha.md" -> "cafe-da-manha" */
export function idFromPath(path) {
  return path.split('/').pop().replace(/\.md$/i, '').replace(/^\d+[-_ ]*/, '');
}

/** Separa o bloco --- chave: valor --- do resto do arquivo. */
export function splitFrontmatter(raw) {
  const text = raw.replace(/^﻿/, '');
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)([\s\S]*)$/);
  if (!m) return { meta: {}, body: text };
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(':');
    if (i < 0) continue;
    const key = line.slice(0, i).trim();
    let val = line.slice(i + 1).trim();
    if (/^(['"]).*\1$/.test(val)) val = val.slice(1, -1);
    if (key) meta[key] = val;
  }
  return { meta, body: m[2] };
}

function num(v) {
  if (v === undefined || v === null || v === '') return null;
  const n = Number(String(v).replace(',', '.'));
  return Number.isFinite(n) ? n : null;
}

/* ---------- Molhos (assets/diet/molhos) ---------- */

export function parseSauce(raw, path) {
  const { meta, body } = splitFrontmatter(raw);
  return {
    id: idFromPath(path),
    titulo: meta.titulo || idFromPath(path),
    kcal: num(meta.kcal),
    html: marked.parse(body.trim()),
  };
}
