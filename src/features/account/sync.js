// Sincronização dos dados do app com a conta (Firestore), chave por chave.
//
// Cada chave do localStorage que vale levar para outros aparelhos (dias marcados, fichas,
// preferências) vira um documento users/{uid}/keys/{chave} = { v: JSON, t: quando mudou }.
// Vale a versão mais recente (por t). O app continua lendo e gravando só no localStorage;
// aqui as mudanças locais são enviadas e as que chegam da conta são gravadas.
//
// O "backend" é passado de fora ({ list, put, listen }), o que permite testar sem o Firebase.
import { allKeys, onLocalChange, readJSON, remoteApplied, removeQuiet, writeQuiet } from '../../core/storage.js';

/** Chaves levadas para a conta. Ficam de fora as que são do aparelho (aviso de instalar, backup). */
export const SYNCABLE = /^(d:\d{4}-\d{2}-\d{2}|ficha:|pref:(?!intro$|backup$))/;
/** Há dados de verdade (dias marcados ou fichas)? */
const REAL = /^(d:|ficha:)/;

const T_KEY = 'sync:t'; // { chave: quando mudou aqui }
const P_KEY = 'sync:pending'; // chaves ainda não enviadas
const UID_KEY = 'sync:uid'; // conta ligada a este aparelho

let backend = null;
let stopListen = null;
let times = readJSON(T_KEY) || {};
let pending = new Set(readJSON(P_KEY) || []);
let timer = null;
let flushing = false;
const subs = new Set();
let status = { pending: pending.size, error: null, lastSync: null };

const save = () => {
  writeQuiet(T_KEY, times);
  writeQuiet(P_KEY, [...pending]);
  setStatus({ pending: pending.size });
};
function setStatus(p) {
  status = { ...status, ...p };
  subs.forEach((f) => f());
}
export const syncStatus = { get: () => status, subscribe: (f) => (subs.add(f), () => subs.delete(f)) };

export const linkedUid = () => readJSON(UID_KEY);

/* ---------- O que muda aqui vai para a conta ---------- */

onLocalChange((key) => {
  // Só registra com uma conta ligada (sem login nada disso é usado)
  if (!SYNCABLE.test(key) || !linkedUid()) return;
  times[key] = Date.now();
  pending.add(key);
  save();
  schedule();
});

function schedule(ms = 1200) {
  if (!backend) return;
  clearTimeout(timer);
  timer = setTimeout(flush, ms);
}

export async function flush() {
  if (!backend || flushing) return;
  flushing = true;
  try {
    for (const key of [...pending]) {
      const v = readJSON(key);
      const t = times[key] || Date.now();
      await backend.put(key, v == null ? { del: true, t } : { v: JSON.stringify(v), t });
      // Só sai da fila se não mudou de novo enquanto enviava
      if ((times[key] || 0) <= t) pending.delete(key);
    }
    save();
    setStatus({ error: null, lastSync: Date.now() });
  } catch (e) {
    setStatus({ error: navigator.onLine === false ? 'offline' : e?.message || 'erro' });
    clearTimeout(timer);
    timer = setTimeout(flush, 15000); // tenta de novo
  } finally {
    flushing = false;
  }
  if (pending.size) schedule();
}

if (typeof window !== 'undefined') window.addEventListener('online', () => schedule(200));

/* ---------- O que chega da conta é gravado aqui ---------- */

/** Grava as versões da conta mais novas que as daqui. force: grava mesmo assim. */
export function applyRemote(docs, force = false) {
  let changed = false;
  for (const d of docs) {
    if (!SYNCABLE.test(d.key)) continue;
    if (!force && (pending.has(d.key) || (times[d.key] || 0) >= d.t)) continue;
    if (d.del) removeQuiet(d.key);
    else {
      try {
        writeQuiet(d.key, JSON.parse(d.v));
      } catch {
        continue;
      }
    }
    times[d.key] = d.t;
    pending.delete(d.key);
    changed = true;
  }
  if (changed) {
    save();
    remoteApplied();
  }
  setStatus({ lastSync: Date.now() });
  return changed;
}

/* ---------- Ligar e desligar a conta ---------- */

const localKeys = () => allKeys().filter((k) => SYNCABLE.test(k));

/**
 * Liga a conta neste aparelho. Na primeira vez (ou ao trocar de conta), decide o que fazer
 * quando os dois lados já têm dados: choose() devolve 'remote' (usar os da conta) ou
 * 'merge' (juntar, valendo os deste aparelho onde houver os dois).
 */
export async function link(uid, be, choose) {
  backend = be;
  if (linkedUid() !== uid) {
    const remote = (await be.list()).filter((d) => SYNCABLE.test(d.key));
    const temRemoto = remote.some((d) => !d.del && REAL.test(d.key));
    const temLocal = localKeys().some((k) => REAL.test(k));
    const modo = !temRemoto ? 'local' : !temLocal ? 'remote' : await choose();

    if (modo === 'remote') {
      const naConta = new Set(remote.map((d) => d.key));
      for (const k of localKeys()) if (!naConta.has(k)) removeQuiet(k);
      times = {};
      pending = new Set();
      applyRemote(remote, true);
    } else {
      const agora = Date.now();
      const aqui = new Set(localKeys());
      for (const k of aqui) {
        times[k] = agora;
        pending.add(k);
      }
      applyRemote(remote.filter((d) => !aqui.has(d.key)), true);
    }
    writeQuiet(UID_KEY, uid);
    save();
    remoteApplied();
  }
  stopListen?.();
  stopListen = be.listen((docs) => applyRemote(docs));
  await flush();
}

/** Sai da conta: os dados continuam neste aparelho, só param de sincronizar. */
export function unlink() {
  stopListen?.();
  stopListen = null;
  backend = null;
  clearTimeout(timer);
  removeQuiet(UID_KEY);
  times = {};
  pending = new Set();
  save();
  setStatus({ error: null, lastSync: null });
}
