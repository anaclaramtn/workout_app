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

/** "Coloquei whey | +120 kcal | Opcional" -> ["Coloquei whey", "+120 kcal", "Opcional"] */
function parts(text) {
  return text.split('|').map((s) => s.trim());
}

function listItemText(item) {
  return item.text.replace(/^\[[ xX]\]\s+/, '').trim();
}

/* ---------- Molhos (assets/recipes/molhos) ---------- */

export function parseRecipe(raw, path) {
  const { meta, body } = splitFrontmatter(raw);
  return {
    id: idFromPath(path),
    titulo: meta.titulo || idFromPath(path),
    kcal: num(meta.kcal),
    html: marked.parse(body.trim()),
  };
}

/* ---------- Treinos (assets/workout/) ---------- */

/** aquecimentos.md: cada "## NOME" vira um bloco reutilizável com "- @NOME". */
export function parseBlocks(raw) {
  const { body } = splitFrontmatter(raw);
  const blocks = {};
  let cur = null;
  for (const t of marked.lexer(body)) {
    if (t.type === 'heading' && t.depth === 2) {
      cur = t.text.trim().toUpperCase();
      blocks[cur] = [];
    } else if (t.type === 'list' && cur) {
      for (const item of t.items) blocks[cur].push(listItemText(item));
    }
  }
  return blocks;
}

function expand(lines, blocks, depth = 0) {
  const out = [];
  for (const line of lines) {
    const ref = line.match(/^@\s*(.+)$/);
    if (ref) {
      const b = blocks[ref[1].trim().toUpperCase()];
      if (b && depth < 5) out.push(...expand(b, blocks, depth + 1));
      else out.push(`${line} | | Bloco não encontrado em aquecimentos.md`);
    } else {
      out.push(line);
    }
  }
  return out;
}

const DIAS = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'];

function dayKey(label) {
  const s = label.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const sl = slug(s);
  const i = DIAS.findIndex((d) => sl.startsWith(d));
  return i >= 0 ? 'dow:' + i : null;
}

export function parsePlan(raw, path, blocks) {
  const { meta, body } = splitFrontmatter(raw);
  const plan = {
    id: idFromPath(path),
    nome: meta.nome || idFromPath(path),
    desde: meta.desde || null,
    ate: meta.ate || null,
    descanso: meta.descanso || 'Dia de descanso',
    dias: {},
  };

  let day = null;
  let sec = null;
  const finishSection = () => {
    if (!sec) return;
    const seen = {};
    sec.exercicios = expand(sec.linhas, blocks).map((line) => {
      const [nome, series = '', ...obs] = parts(line);
      let id = slug(nome);
      seen[id] = (seen[id] || 0) + 1;
      if (seen[id] > 1) id += '-' + seen[id];
      return { id: sec.idx + '-' + id, nome, series, obs: obs.filter(Boolean).join(' · ') };
    });
    delete sec.linhas;
    sec = null;
  };

  for (const t of marked.lexer(body)) {
    if (t.type === 'heading' && t.depth <= 2) {
      finishSection();
      const [label, ...rest] = parts(t.text);
      const key = dayKey(label);
      day = key ? { titulo: rest.join(' | ') || label, sub: '', secoes: [] } : null;
      if (key) plan.dias[key] = day;
    } else if (!day) {
      continue;
    } else if (t.type === 'heading') {
      finishSection();
      // "### Aquecimento e mobilidade | mínimo 3" -> seção completa com 3 itens marcados
      const [titulo, ...rest] = parts(t.text);
      const m = rest.join(' ').match(/(\d+)/);
      sec = { idx: day.secoes.length, titulo, minimo: m ? Number(m[1]) : null, linhas: [] };
      day.secoes.push(sec);
    } else if (t.type === 'blockquote') {
      day.sub = t.text.trim();
    } else if (t.type === 'list') {
      if (!sec) {
        sec = { idx: day.secoes.length, titulo: 'Treino', linhas: [] };
        day.secoes.push(sec);
      }
      for (const item of t.items) sec.linhas.push(listItemText(item));
    }
  }
  finishSection();
  return plan;
}
