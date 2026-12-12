import { useEffect, useRef, useState } from 'react';
import { fmt } from '../../../core/dates.js';
import { uid } from '../../../core/text.js';
import { Sheet } from '../../../ui/Sheet.jsx';
import { NumberField } from '../../../ui/form.jsx';
import { Search } from '../../../ui/icons.jsx';
import { kcalFor, searchOpenFoodFacts, searchTaco } from '../nutrition/index.js';

/**
 * Busca um alimento (TACO + Open Food Facts), escolhe a quantidade em gramas
 * e devolve um item pronto para a ficha: { id, texto, kcal, alimento }.
 */
export function FoodSearch({ onPick, onClose }) {
  const [q, setQ] = useState('');
  const [taco, setTaco] = useState([]);
  const [off, setOff] = useState({ state: 'idle', list: [] });
  const [sel, setSel] = useState(null);
  const [gramas, setGramas] = useState(100);
  const input = useRef(null);

  useEffect(() => {
    input.current?.focus();
  }, [sel]);

  // TACO: local e instantâneo
  useEffect(() => {
    let alive = true;
    searchTaco(q).then((r) => alive && setTaco(r));
    return () => { alive = false; };
  }, [q]);

  // Open Food Facts: online, espera a pessoa parar de digitar
  useEffect(() => {
    if (q.trim().length < 3) {
      setOff({ state: 'idle', list: [] });
      return;
    }
    const ac = new AbortController();
    setOff((o) => ({ ...o, state: 'loading' }));
    const t = setTimeout(() => {
      searchOpenFoodFacts(q, ac.signal)
        .then((list) => setOff({ state: 'ok', list }))
        .catch((e) => {
          if (e.name === 'AbortError') return;
          setOff({ state: 'error', list: [], msg: navigator.onLine ? e.message : 'Sem internet' });
        });
    }, 450);
    return () => {
      clearTimeout(t);
      ac.abort();
    };
  }, [q]);

  const add = (close) => {
    const g = gramas || 0;
    const nome = sel.marca ? `${sel.nome} (${sel.marca})` : sel.nome;
    onPick({
      id: uid('i'),
      texto: `${fmt(g)} g de ${nome}`,
      kcal: kcalFor(sel, g),
      alimento: { fonte: sel.fonte, nome, kcal100: sel.kcal100, gramas: g },
    });
    close();
  };

  const Result = ({ f }) => (
    <button type="button" className="result" onClick={() => { setSel(f); setGramas(100); }}>
      <span className="r-main">
        <span className="r-name">{f.nome}</span>
        <span className="r-sub">{[f.marca, f.fonte].filter(Boolean).join(' · ')}</span>
      </span>
      <span className="r-k">{fmt(Math.round(f.kcal100))} kcal<small>/100 g</small></span>
    </button>
  );

  return (
    <Sheet title={sel ? 'Quantidade' : 'Buscar alimento'} sub={sel ? sel.nome : 'Calorias por 100 g'} onClose={onClose}>
      {(close) =>
        sel ? (
          <div className="portion">
            <NumberField label="Quantas gramas?" value={gramas} onChange={setGramas} suffix="g" />
            <p className="portion-k">
              <b>{fmt(kcalFor(sel, gramas))} kcal</b> <span>({fmt(Math.round(sel.kcal100))} kcal em 100 g)</span>
            </p>
            <div className="ed-actions">
              <button type="button" className="add-btn" onClick={() => setSel(null)}>Voltar à busca</button>
              <button type="button" className="cta small" disabled={!gramas} onClick={() => add(close)}>Adicionar</button>
            </div>
          </div>
        ) : (
          <>
            <div className="search">
              <Search size={18} />
              <input
                ref={input}
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Ex.: arroz cozido, banana, iogurte"
                aria-label="Buscar alimento"
              />
            </div>

            {q.trim() && (
              <div className="results">
                <p className="field-label">Alimentos básicos · TACO</p>
                {taco.length ? taco.map((f) => <Result key={f.id} f={f} />) : <p className="r-empty">Nada encontrado na TACO.</p>}

                <p className="field-label">Produtos · Open Food Facts</p>
                {off.state === 'loading' && <p className="r-empty">Buscando…</p>}
                {off.state === 'error' && <p className="r-empty">{off.msg}. Use os alimentos da TACO acima.</p>}
                {off.state === 'idle' && <p className="r-empty">Digite pelo menos 3 letras.</p>}
                {off.state === 'ok' &&
                  (off.list.length ? off.list.map((f) => <Result key={f.id} f={f} />) : <p className="r-empty">Nenhum produto encontrado.</p>)}
              </div>
            )}

            <p className="credit">
              Dados: Tabela TACO (NEPA/UNICAMP) e{' '}
              <a href="https://world.openfoodfacts.org" target="_blank" rel="noopener">Open Food Facts</a> (ODbL). Valores aproximados.
            </p>
          </>
        )
      }
    </Sheet>
  );
}
