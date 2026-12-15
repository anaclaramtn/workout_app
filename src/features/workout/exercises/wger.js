// Catálogo de exercícios da API pública do wger (https://wger.de), com nomes em português
// (e em inglês quando não houver tradução) e imagens. É baixado uma vez quando a busca abre.
//
// Resultado: { id, nome, idioma, descricao, imagens: [url], credito }

import { fold } from '../../../core/text.js';

const API = 'https://wger.de/api/v2';
const LANG = { pt: 7, en: 2 };
const LICENSES = { 1: 'CC BY-SA 3.0', 2: 'CC BY-SA 4.0', 3: 'CC0', 4: 'CC BY 4.0' };

const cache = {};
const getJSON = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error('wger indisponível agora');
  return res.json();
};

/** Imagens por exercício: { [exerciseId]: [{ url, autor, licenca }] }, a principal primeiro. */
function loadImages() {
  return (cache.img ||= getJSON(`${API}/exerciseimage/?limit=2000`).then((j) => {
    const by = {};
    for (const im of j.results || []) {
      (by[im.exercise] ||= []).push({
        url: im.image, main: im.is_main,
        autor: im.license_author || '', licenca: LICENSES[im.license] || '',
      });
    }
    for (const k of Object.keys(by)) by[k].sort((a, b) => b.main - a.main);
    return by;
  })).catch((e) => {
    delete cache.img;
    throw e;
  });
}

/*
 * Cardio fica de fora da busca: tem seção própria em todo dia de treino ("Registrar cardio").
 * Sai tudo o que o wger classifica como Cardio e, por garantia, o que tem nome de cardio.
 */
const CARDIO_CATEGORIA = 15;
const CARDIO_NOME = /\b(esteira|bicicleta|bike|ciclismo|pedal|corrida|correr|caminhada|caminhar|eliptic|transport|natacao|nadar|treadmill|cycling|running|jogging|walking|elliptical|rowing machine|stair ?master|swim)/;

/** O nome (já sem acento e em minúsculas, ou não) é de um cardio? */
export const isCardioName = (nome) => CARDIO_NOME.test(fold(nome));

/** Ids dos exercícios que o wger classifica como Cardio. Se não carregar, a busca segue sem esse filtro. */
function loadCardioIds() {
  return (cache.cardio ||= getJSON(`${API}/exercise/?category=${CARDIO_CATEGORIA}&limit=500`)
    .then((j) => new Set((j.results || []).map((r) => r.id)))
    .catch(() => {
      delete cache.cardio;
      return new Set();
    }));
}

/** HTML da descrição -> texto simples, com os passos em linhas. */
function htmlToText(html) {
  if (!html) return '';
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelectorAll('li').forEach((li) => li.prepend('• '));
  doc.querySelectorAll('li, p, br').forEach((el) => el.append('\n'));
  return doc.body.textContent.replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();
}

function loadLang(lang) {
  return (cache[lang] ||= getJSON(`${API}/exercise-translation/?language=${LANG[lang]}&limit=2000`).then((j) =>
    (j.results || [])
      .filter((t) => t.name?.trim())
      .map((t) => ({ exercise: t.exercise, nome: t.name.trim(), idioma: lang, html: t.description, key: fold(t.name) })),
  )).catch((e) => {
    delete cache[lang];
    throw e;
  });
}

function toResult(t, images) {
  const imgs = images[t.exercise] || [];
  const autores = [...new Set(imgs.map((i) => i.autor).filter(Boolean))].join(', ');
  const licencas = [...new Set(imgs.map((i) => i.licenca).filter(Boolean))].join(', ');
  return {
    id: t.exercise,
    nome: t.nome,
    idioma: t.idioma,
    imagens: imgs.map((i) => i.url).slice(0, 4),
    get descricao() {
      return htmlToText(t.html);
    },
    credito: `wger.de${autores ? ` · ${autores}` : ''}${licencas ? ` (${licencas})` : ''}`,
  };
}

function match(list, words) {
  return list
    .filter((t) => words.every((w) => t.key.includes(w)))
    .sort((a, b) => (b.key.startsWith(words[0]) - a.key.startsWith(words[0])) || a.key.length - b.key.length);
}

/**
 * Busca no catálogo. Procura em português e completa com inglês quando acha pouco.
 * Nomes em português vêm primeiro e, dentro de cada idioma, os que têm imagem.
 */
export async function searchExercises(query, limit = 30) {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const [pt, images, cardio] = await Promise.all([loadLang('pt'), loadImages(), loadCardioIds()]);
  const semCardio = (list) => list.filter((t) => !cardio.has(t.exercise) && !CARDIO_NOME.test(t.key));
  let found = semCardio(match(pt, words));
  if (found.length < 8) {
    const ids = new Set(found.map((t) => t.exercise));
    const en = await loadLang('en');
    found = found.concat(semCardio(match(en, words)).filter((t) => !ids.has(t.exercise)));
  }
  return found
    .slice(0, limit * 2)
    .map((t) => toResult(t, images))
    .sort((a, b) => (a.idioma === 'pt' ? 0 : 1) - (b.idioma === 'pt' ? 0 : 1) || (b.imagens.length > 0) - (a.imagens.length > 0))
    .slice(0, limit);
}
