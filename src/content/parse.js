import { marked } from 'marked';

/* ---------- Utilitários ---------- */

export function slug(s) {
  return String(s)
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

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

const KCAL = /^\+?\s*(\d+(?:[.,]\d+)?)\s*kcal$/i;

/** Separa partes com "kcal" das demais (observações). */
function kcalAndObs(rest) {
  let kcal = null;
  const obs = [];
  for (const p of rest) {
    const m = p.match(KCAL);
    if (m) kcal = num(m[1]);
    else if (p) obs.push(p);
  }
  return { kcal, obs: obs.join(' · ') };
}

function listItemText(item) {
  return item.text.replace(/^\[[ xX]\]\s+/, '').trim();
}

function isTask(item) {
  return item.task || /^\[[ xX]\]\s+/.test(item.text);
}

function check(text, prefix = '') {
  const [label, ...rest] = parts(text);
  // "conta: frutas" -> a caixa soma 1 no contador frutas.md
  let conta = null;
  const others = rest.filter((p) => {
    const m = p.match(/^conta(?:\s+em)?\s*:\s*(.+)$/i);
    if (m) conta = slug(m[1]);
    return !m;
  });
  const { kcal, obs } = kcalAndObs(others);
  return { id: prefix + slug(label), label, kcal, obs, conta };
}

/* ---------- Refeições (assets/recipes/refeicoes) ---------- */

export function parseMeal(raw, path) {
  const { meta, body } = splitFrontmatter(raw);
  const meal = {
    id: idFromPath(path),
    titulo: meta.titulo || idFromPath(path),
    tipo: meta.tipo === 'contador' ? 'contador' : 'refeicao',
    kcal: num(meta.kcal),
    notas: [],
    ingredientes: [],
    escolha: null,
    marcar: [],
  };

  if (meal.tipo === 'contador') {
    meal.kcalCada = num(meta.kcal_cada) ?? 0;
    meal.max = num(meta.max) ?? 10;
    const [a, b] = String(meta.ideal || '').split('-').map(num);
    meal.idealMin = a ?? null;
    meal.idealMax = b ?? a ?? null;
  }

  let sec = null;
  let opt = null;
  for (const t of marked.lexer(body)) {
    if (t.type === 'heading' && t.depth <= 2) {
      const [name, ...rest] = t.text.split(':');
      sec = slug(name);
      opt = null;
      if (sec === 'escolha' || sec === 'opcoes') {
        sec = 'escolha';
        meal.escolha = { rotulo: rest.join(':').trim(), opcoes: [] };
      }
    } else if (t.type === 'heading' && sec === 'escolha') {
      const [nome, ...rest] = parts(t.text);
      const id = slug(nome);
      opt = { id, nome, kcal: kcalAndObs(rest).kcal, itens: [], extras: [] };
      meal.escolha.opcoes.push(opt);
    } else if (t.type === 'list') {
      for (const item of t.items) {
        const text = listItemText(item);
        if (sec === 'escolha' && opt) {
          if (isTask(item)) opt.extras.push(check(text, opt.id + ':'));
          else opt.itens.push(text);
        } else if (sec === 'marcar') {
          meal.marcar.push(check(text));
        } else {
          meal.ingredientes.push(text);
        }
      }
    } else if (t.type === 'paragraph' || t.type === 'blockquote') {
      meal.notas.push(t.text.trim());
    }
  }
  return meal;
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
