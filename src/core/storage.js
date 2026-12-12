// Armazenamento local (localStorage) com plano B em memória e um "store" reativo simples.
import { useSyncExternalStore } from 'react';

const mem = new Map();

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
  mem.set(key, value);
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* segue só em memória */
  }
}

export function removeKey(key) {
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

  return {
    key,
    get,
    update,
    reset,
    reload,
    subscribe,
    isCustom: () => readJSON(key) != null,
    use: () => useSyncExternalStore(subscribe, get),
  };
}
