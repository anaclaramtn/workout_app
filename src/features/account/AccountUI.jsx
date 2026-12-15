import { Sheet } from '../../ui/Sheet.jsx';
import { EdSection } from '../../ui/form.jsx';
import { GoogleG } from '../../ui/icons.jsx';
import { signIn, signOut, useAccount, useSync } from './account.js';

/** Botão "Entrar com o Google" (o mesmo no tutorial e nas Configurações). */
export function GoogleButton({ className = '', before }) {
  const acc = useAccount();
  const carregando = acc.status === 'loading';
  return (
    <button type="button" className={'google-btn ' + className} onClick={() => { before?.(); signIn(); }} disabled={carregando}>
      <GoogleG size={20} />
      {carregando ? 'Entrando…' : 'Entrar com o Google'}
    </button>
  );
}

/** Situação da sincronização em poucas palavras. */
function syncText(acc, sync) {
  if (acc.status === 'loading') return 'Conectando…';
  if (sync.error === 'offline') return 'Sem internet: as mudanças vão para a conta quando a conexão voltar.';
  if (sync.error) return 'Não foi possível sincronizar agora. O app tenta de novo sozinho.';
  if (sync.pending) return 'Enviando as últimas mudanças…';
  return ''; // tudo salvo: não precisa de aviso
}

/** Configurações → Conta. Só aparece quando o Firebase está configurado. */
export function AccountSection() {
  const acc = useAccount();
  const sync = useSync();
  if (!acc.configured) return null;

  return (
    <EdSection title="Conta">
      {acc.user ? (
        <>
          <div className="acc-user">
            {acc.user.foto ? <img src={acc.user.foto} alt="" referrerPolicy="no-referrer" /> : <span className="acc-avatar" aria-hidden="true">{(acc.user.nome || acc.user.email || '?')[0]}</span>}
            <span className="acc-who">
              <b>{acc.user.nome || 'Sua conta'}</b>
              <small>{acc.user.email}</small>
            </span>
          </div>
          {/* Só aparece quando há algo a avisar (conectando, sem internet, erro, enviando) */}
          {syncText(acc, sync) && <p className={'acc-status' + (sync.error ? ' warn' : '')}>{syncText(acc, sync)}</p>}
          <p className="acc-note">Dieta, treino e dias marcados em todos os seus aparelhos. Ao sair, ficam só neste.</p>
          <button type="button" className="link-btn danger acc-out" onClick={signOut}>Sair da conta</button>
        </>
      ) : (
        <>
          <p className="sec-hint">
            Entre com o Google para ter a dieta, o treino e os dias marcados em todos os seus aparelhos. Sem login, tudo
            fica só neste navegador.
          </p>
          <GoogleButton />
        </>
      )}
      {acc.error && <p className="acc-error" role="alert">{acc.error}</p>}
    </EdSection>
  );
}

/** Na primeira vez que a conta é ligada num aparelho que já tem dados, e a conta também tem. */
export function AccountConflict() {
  const acc = useAccount();
  if (!acc.conflict) return null;
  const escolher = acc.conflict;
  return (
    <Sheet title="Você já tem dados nos dois lugares" sub="Na sua conta e neste aparelho" onClose={() => escolher('merge')}>
      {(close) => (
        <div className="acc-conflict">
          <p>Escolha o que fazer com os dados deste aparelho.</p>
          <button type="button" className="cta" onClick={() => { escolher('remote'); close(); }}>
            Usar os da conta
          </button>
          <p className="sec-hint">Este aparelho fica igual aos outros. O que foi marcado só aqui é substituído.</p>
          <button type="button" className="cta ghost" onClick={() => { escolher('merge'); close(); }}>
            Juntar com os deste aparelho
          </button>
          <p className="sec-hint">Junta os dois. Onde houver os dois (o mesmo dia ou a mesma ficha), vale o deste aparelho.</p>
        </div>
      )}
    </Sheet>
  );
}
