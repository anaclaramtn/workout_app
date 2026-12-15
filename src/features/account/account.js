// Estado da conta (login com o Google) e as ações de entrar e sair.
import { useSyncExternalStore } from 'react';
import { firebaseConfigured, firestoreBackend, loadFirebase } from './firebase.js';
import { link, linkedUid, syncStatus, unlink } from './sync.js';

let state = { configured: firebaseConfigured, status: 'off', user: null, error: null, conflict: null };
const subs = new Set();
const set = (p) => {
  state = { ...state, ...p };
  subs.forEach((f) => f());
};
const subscribe = (f) => (subs.add(f), () => subs.delete(f));
export const useAccount = () => useSyncExternalStore(subscribe, () => state);
export const useSync = () => useSyncExternalStore(syncStatus.subscribe, syncStatus.get);

const REDIRECT = 'sync:redirect'; // entrando pelo redirecionamento (volta para o app depois)

/** No app instalado (sobretudo no iPhone) a janela de login não volta: usa redirecionamento. */
const useRedirect = () =>
  matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

let started = false;

/** Ao abrir o app: se a conta já estava ligada (ou voltando do login), retoma. */
export function initAccount() {
  if (!firebaseConfigured || started) return;
  if (linkedUid() || sessionStorage.getItem(REDIRECT)) start();
}

async function start() {
  if (started) return;
  started = true;
  set({ status: 'loading', error: null });
  try {
    const fb = await loadFirebase();
    if (sessionStorage.getItem(REDIRECT)) {
      sessionStorage.removeItem(REDIRECT);
      await fb.a.getRedirectResult(fb.auth).catch((e) => set({ error: mensagem(e) }));
    }
    fb.a.onAuthStateChanged(fb.auth, async (user) => {
      if (!user) {
        if (linkedUid()) unlink();
        set({ status: 'off', user: null });
        return;
      }
      set({
        status: 'loading',
        user: { nome: user.displayName, email: user.email, foto: user.photoURL },
      });
      try {
        await link(user.uid, firestoreBackend(fb, user.uid), askConflict);
        set({ status: 'on', error: null });
      } catch (e) {
        set({ status: 'on', error: mensagem(e) });
      }
    });
  } catch (e) {
    started = false;
    set({ status: 'off', error: mensagem(e) });
  }
}

/** Os dois lados têm dados: a tela pergunta (AccountConflict) e a resposta volta por aqui. */
function askConflict() {
  return new Promise((resolve) =>
    set({
      conflict: (modo) => {
        set({ conflict: null });
        resolve(modo);
      },
    }),
  );
}

export async function signIn() {
  set({ error: null });
  try {
    await start();
    const fb = await loadFirebase();
    const provider = new fb.a.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    if (useRedirect()) {
      sessionStorage.setItem(REDIRECT, '1');
      await fb.a.signInWithRedirect(fb.auth, provider);
      return;
    }
    try {
      await fb.a.signInWithPopup(fb.auth, provider);
      sessionStorage.removeItem('wz-step'); // só servia para voltar do redirecionamento
    } catch (e) {
      if (e?.code === 'auth/popup-blocked' || e?.code === 'auth/operation-not-supported-in-this-environment') {
        sessionStorage.setItem(REDIRECT, '1');
        await fb.a.signInWithRedirect(fb.auth, provider);
      } else throw e;
    }
  } catch (e) {
    if (e?.code === 'auth/popup-closed-by-user' || e?.code === 'auth/cancelled-popup-request') return;
    set({ error: mensagem(e) });
  }
}

export async function signOut() {
  const fb = await loadFirebase();
  unlink();
  await fb.a.signOut(fb.auth);
  set({ status: 'off', user: null });
}

function mensagem(e) {
  const c = e?.code || '';
  console.warn('[conta]', c || e);
  if (c.includes('network')) return 'Sem conexão com a internet. Tente de novo.';
  if (c.includes('unauthorized-domain')) return 'Este endereço ainda não foi autorizado no Firebase.';
  if (c.includes('operation-not-allowed') || c.includes('configuration-not-found'))
    return 'O login com o Google ainda não foi ativado no Firebase.';
  if (c.includes('permission-denied')) return 'A conta não tem permissão para salvar os dados (regras do Firestore).';
  return 'Não foi possível entrar agora. Tente de novo.';
}
