// Armazenamento local (localStorage) com plano B em memória e um "store" reativo simples.
import { useSyncExternalStore } from 'react';

const mem = new Map();

/* ---------- Avisos de mudança (para a sincronização com a conta) ---------- */
const localHooks = new Set();
const appliedHooks = new Set();
const stores = new Set();
/** Chamado a cada gravação ou remoção feita pelo app neste aparelho. */
export const onLocalChange = (f) => (localHooks.add(f), () => localHooks.delete(f));
/** Chamado quando chegam dados de outro aparelho (para a tela se redesenhar). */
export const onRemoteApplied = (f) => (appliedHooks.add(f), () => appliedHooks.delete(f));
/** Depois de gravar o que veio de fora: todos os stores releem e as telas se redesenham. */
export function remoteApplied() {
  stores.forEach((s) => s.reload());
  appliedHooks.forEach((f) => f());
}

export function readJSON(key) {
  try {
    const s = localStorage.getItem(key);
    if (s != null) return JSON.parse(s);
  } catch {
    /* navegador sem localStorage ou valor corrompido */
  }
  return mem.has(key) ? structuredClone(mem.get(key)) : null;
}

export function writeJSON(key, value) {
  writeQuiet(key, value);
  localHooks.forEach((f) => f(key));
}

/** Grava sem avisar a sincronização (dados que vieram da conta). */
export function writeQuiet(key, value) {
  mem.set(key, value);
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* segue só em memória */
  }
}

export function removeKey(key) {
  removeQuiet(key);
  localHooks.forEach((f) => f(key));
}

export function removeQuiet(key) {
  mem.delete(key);
  try {
    localStorage.removeItem(key);
  } catch {
    /* nada */
  }
}

/** Todas as chaves salvas pelo app (para o backup). */
export function allKeys() {
  const keys = new Set(mem.keys());
  try {
    for (let i = 0; i < localStorage.length; i++) keys.add(localStorage.key(i));
  } catch {
    /* nada */
  }
  return [...keys];
}

/**
 * Valor guardado numa chave, com um padrão enquanto ninguém editou.
 *  - get(): valor atual
 *  - update(fn): fn recebe uma cópia para alterar; o resultado é salvo
 *  - reset(): apaga a versão salva e volta ao padrão
 *  - use(): hook React que re-renderiza quando o valor muda
 */
export function createStore(key, makeDefault, normalize = (v) => v) {
  let value;
  const subs = new Set();
  const emit = () => subs.forEach((f) => f());

  const get = () => {
    if (value === undefined) {
      const saved = readJSON(key);
      value = normalize(saved ?? makeDefault());
    }
    return value;
  };

  const update = (fn) => {
    const draft = structuredClone(get());
    value = fn(draft) ?? draft;
    writeJSON(key, value);
    emit();
  };

  const reset = () => {
    removeKey(key);
    value = undefined;
    emit();
  };

  /** Relê do armazenamento (depois de importar um backup). */
  const reload = () => {
    value = undefined;
    emit();
  };

  const subscribe = (f) => {
    subs.add(f);
    return () => subs.delete(f);
  };

  const store = {
    key,
    get,
    update,
    reset,
    reload,
    subscribe,
    isCustom: () => readJSON(key) != null,
    use: () => useSyncExternalStore(subscribe, get),
  };
  stores.add(store);
  return store;
}

/* ---------- Desfazer ---------- */

/** Guarda o valor atual das chaves que passam no filtro (para poder desfazer depois). */
export function snapshotKeys(test) {
  const snap = {};
  for (const k of allKeys()) if (test(k)) snap[k] = readJSON(k);
  return snap;
}

/**
 * Volta as chaves ao que estava na foto: regrava as que existiam e apaga as que surgiram depois.
 * Avisa a sincronização (como qualquer mudança) e faz os stores e as telas relerem.
 */
export function restoreSnapshot(snap, test) {
  for (const k of allKeys()) if (test(k) && !(k in snap)) removeKey(k);
  for (const [k, v] of Object.entries(snap)) (v == null ? removeKey(k) : writeJSON(k, v));
  remoteApplied();
}
