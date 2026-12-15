// Firebase (login com o Google e Firestore), carregado só quando a pessoa usa a conta.
// A configuração vem das variáveis VITE_FIREBASE_* (ver docs/firebase.md). Sem elas,
// o app funciona como antes, sem a opção de login.

const env = import.meta.env;
const config = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  appId: env.VITE_FIREBASE_APP_ID,
};

export const firebaseConfigured = Boolean(config.apiKey && config.projectId && config.authDomain);

let loading;

/** Carrega o SDK (uma vez) e devolve { auth, db, a: firebase/auth, f: firebase/firestore }. */
export function loadFirebase() {
  return (loading ||= (async () => {
    const [{ initializeApp }, a, f] = await Promise.all([
      import('firebase/app'),
      import('firebase/auth'),
      import('firebase/firestore'),
    ]);
    const app = initializeApp(config);
    const auth = a.initializeAuth(app, {
      persistence: [a.indexedDBLocalPersistence, a.browserLocalPersistence],
      popupRedirectResolver: a.browserPopupRedirectResolver,
    });
    const db = f.initializeFirestore(app, { localCache: f.memoryLocalCache() });
    if (env.VITE_FIREBASE_EMULATOR) {
      a.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
      f.connectFirestoreEmulator(db, '127.0.0.1', 8080);
    }
    return { auth, db, a, f };
  })());
}

/** O sync.js conversa com o Firestore por aqui: users/{uid}/keys/{chave}. */
export function firestoreBackend({ db, f }, uid) {
  const col = f.collection(db, 'users', uid, 'keys');
  const read = (doc) => ({ key: doc.id, ...doc.data() });
  return {
    list: async () => (await f.getDocs(col)).docs.map(read),
    put: (key, data) => f.setDoc(f.doc(col, key), data),
    listen: (cb) =>
      f.onSnapshot(col, (snap) => {
        const docs = snap
          .docChanges()
          .filter((c) => c.type !== 'removed' && !c.doc.metadata.hasPendingWrites)
          .map((c) => read(c.doc));
        if (docs.length) cb(docs);
      }),
  };
}
