import { useEffect, useSyncExternalStore } from 'react';
import { Sheet } from './Sheet.jsx';
import { restoreSnapshot, snapshotKeys } from '../core/storage.js';

/*
 * Respostas do app que aparecem por cima da tela:
 *  - confirmar(): janela do próprio app no lugar do window.confirm do navegador
 *  - avisar() / desfazer(): faixa embaixo por alguns segundos ("Pronto. Desfazer")
 */

let state = { pergunta: null, faixa: null };
const subs = new Set();
const set = (patch) => {
  state = { ...state, ...patch };
  subs.forEach((f) => f());
};
const use = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => state);

/** Pergunta com Cancelar / confirmar. Devolve uma promessa com true ou false. */
export function confirmar({ titulo, texto, ok = 'Confirmar', perigo = false }) {
  return new Promise((resolve) => set({ pergunta: { titulo, texto, ok, perigo, resolve } }));
}

const FAIXA_MS = 7000;
let timer = null;

/** Faixa curta embaixo da tela. `acao` = { rotulo, fn } opcional. */
export function avisar(msg, acao = null) {
  clearTimeout(timer);
  const id = Date.now();
  set({ faixa: { id, msg, acao } });
  timer = setTimeout(() => state.faixa?.id === id && set({ faixa: null }), FAIXA_MS);
}

/** Avisa que deu certo, com o botão Desfazer que devolve a foto tirada antes da mudança. */
export function desfazer(msg, snap, test) {
  avisar(msg, {
    rotulo: 'Desfazer',
    fn: () => {
      restoreSnapshot(snap, test);
      avisar('Desfeito.');
    },
  });
}

/**
 * Atalho: tira a foto das chaves, faz a mudança e mostra "Pronto. Desfazer".
 * `chaves` é uma lista de chaves ou um filtro.
 */
export function comDesfazer(msg, chaves, mudanca) {
  const test = typeof chaves === 'function' ? chaves : (k) => chaves.includes(k);
  const snap = snapshotKeys(test);
  for (const k of typeof chaves === 'function' ? [] : chaves) if (!(k in snap)) snap[k] = null;
  mudanca();
  desfazer(msg, snap, test);
}

/** Fica uma vez no App: desenha a pergunta e a faixa. */
export function FeedbackHost() {
  const { pergunta: p, faixa: f } = use();

  useEffect(() => () => clearTimeout(timer), []);

  const responder = (v) => {
    p.resolve(v);
    set({ pergunta: null });
  };

  return (
    <>
      {p && (
        <Sheet title={p.titulo} onClose={() => responder(false)} className="confirm-sheet">
          {(close) => (
            <>
              {p.texto && <p className="confirm-txt">{p.texto}</p>}
              <div className="confirm-actions">
                <button type="button" className="manual-btn" onClick={close}>Cancelar</button>
                <button
                  type="button"
                  className={'cta' + (p.perigo ? ' danger' : '')}
                  onClick={() => { p.resolve(true); set({ pergunta: null }); }}
                >
                  {p.ok}
                </button>
              </div>
            </>
          )}
        </Sheet>
      )}
      <div className="toast-area" aria-live="polite">
        {f && (
          <div className="toast" key={f.id}>
            <span>{f.msg}</span>
            {f.acao && (
              <button type="button" onClick={() => { set({ faixa: null }); f.acao.fn(); }}>
                {f.acao.rotulo}
              </button>
            )}
          </div>
        )}
      </div>
    </>
  );
}
