import { useEffect, useRef, useState } from 'react';
import { uid } from '../../../core/text.js';
import { Sheet } from '../../../ui/Sheet.jsx';
import { Plus, Search } from '../../../ui/icons.jsx';
import { isCardioName, searchExercises } from '../exercises/wger.js';

/** Busca um exercício no wger e devolve um exercício pronto para a ficha. */
export function ExerciseSearch({ onPick, onClose }) {
  const [q, setQ] = useState('');
  const [res, setRes] = useState({ state: 'idle', list: [] });
  const input = useRef(null);

  useEffect(() => {
    input.current?.focus();
  }, []);

  useEffect(() => {
    if (q.trim().length < 2) {
      setRes({ state: 'idle', list: [] });
      return;
    }
    let alive = true;
    setRes((r) => ({ ...r, state: 'loading' }));
    const t = setTimeout(() => {
      searchExercises(q)
        .then((list) => alive && setRes({ state: 'ok', list }))
        .catch((e) => alive && setRes({ state: 'error', list: [], msg: navigator.onLine === false ? 'Sem internet' : 'Não foi possível buscar agora' }));
    }, 250);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [q]);

  const base = { series: '', obs: '', principal: false };
  const pick = (close, r) => {
    onPick(
      r
        ? { id: uid('e'), nome: r.nome, ...base, wger: { id: r.id, imagens: r.imagens, descricao: r.descricao, credito: r.credito } }
        : { id: uid('e'), nome: q.trim(), ...base },
    );
    close();
  };

  return (
    <Sheet title="Buscar exercício" sub="Catálogo público do wger" onClose={onClose}>
      {(close) => (
        <>
          <div className="search">
            <Search size={18} />
            <input
              ref={input}
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Ex.: agachamento, remada, prancha"
              aria-label="Buscar exercício"
            />
          </div>

          {q.trim() && (
            <div className="results">
              {isCardioName(q) ? (
                <p className="r-empty cardio-note">
                  Cardio (esteira, bike, caminhada…) não entra como exercício: todo dia de treino tem a seção
                  "Cardio", onde você registra o tipo e o tempo.
                </p>
              ) : (
                <button type="button" className="result" onClick={() => pick(close)}>
                  <span className="r-thumb"><Plus size={18} /></span>
                  <span className="r-main">
                    <span className="r-name">Adicionar “{q.trim()}”</span>
                    <span className="r-sub">Sem foto, com o nome que você digitou</span>
                  </span>
                </button>
              )}

              {res.state === 'loading' && <p className="r-empty">Buscando… (a primeira busca baixa o catálogo)</p>}
              {res.state === 'error' && <p className="r-empty">{res.msg}. Tente de novo daqui a pouco ou adicione pelo nome acima.</p>}
              {res.state === 'ok' && !res.list.length && !isCardioName(q) && <p className="r-empty">Nada encontrado no catálogo.</p>}
              {res.list.map((r) => (
                <button type="button" className="result" key={r.id} onClick={() => pick(close, r)}>
                  <span className="r-thumb">{r.imagens[0] ? <img src={r.imagens[0]} alt="" loading="lazy" /> : null}</span>
                  <span className="r-main">
                    <span className="r-name">{r.nome}</span>
                    <span className="r-sub">
                      {[r.idioma === 'en' ? 'Nome em inglês' : '', r.imagens.length ? 'Com imagem' : 'Sem imagem'].filter(Boolean).join(' · ')}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          )}

          <p className="credit">
            Exercícios, descrições e imagens:{' '}
            <a href="https://wger.de" target="_blank" rel="noopener">wger.de</a> (licenças Creative Commons). O nome pode ser mudado depois.
          </p>
        </>
      )}
    </Sheet>
  );
}
