import { useEffect, useRef, useState } from 'react';
import { fmt } from '../../../core/dates.js';
import { uid } from '../../../core/text.js';
import { Sheet } from '../../../ui/Sheet.jsx';
import { NumberField, TextField } from '../../../ui/form.jsx';
import { Chip } from '../../../ui/controls.jsx';
import { Pencil, Search } from '../../../ui/icons.jsx';
import { kcalFor, searchOpenFoodFacts, searchTaco } from '../nutrition/index.js';
import { QUICK, getRecent, pushRecent, toItem } from '../nutrition/quick.js';

/**
 * Busca um alimento (TACO + Open Food Facts), escolhe a quantidade em gramas
 * e devolve um item pronto para a ficha: { id, texto, kcal, alimento }. Também aceita
 * um alimento digitado à mão: { id, texto, kcal }.
 */
export function FoodSearch({ onPick: pick, onClose, cta = 'Adicionar à refeição' }) {
  // Tudo que entra na ficha vai também para os recentes
  const onPick = (it) => {
    pushRecent(it);
    pick(it);
  };
  const [recentes] = useState(getRecent);
  const [q, setQ] = useState('');
  const [taco, setTaco] = useState([]);
  const [off, setOff] = useState({ state: 'idle', list: [] });
  const [sel, setSel] = useState(null);
  const [gramas, setGramas] = useState(100);
  const [manual, setManual] = useState(null); // { nome, kcal } quando digitando à mão
  const input = useRef(null);

  useEffect(() => {
    input.current?.focus();
  }, [sel, manual]);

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
          setOff({ state: 'error', list: [], msg: navigator.onLine === false ? 'Sem internet' : 'Não foi possível buscar agora' });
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
      // proteína e fibra por 100 g (para o aviso de proteína e fibras baixas)
      alimento: { fonte: sel.fonte, nome, kcal100: sel.kcal100, gramas: g, prot100: sel.proteina ?? null, fibra100: sel.fibra ?? null },
    });
    close();
  };

  const addManual = (close) => {
    onPick({ id: uid('i'), texto: manual.nome.trim(), kcal: manual.kcal });
    close();
  };

  const Result = ({ f }) => (
    <button type="button" className="result" onClick={() => { setSel(f); setGramas(100); }}>
      <span className="r-main">
        <span className="r-name">{f.nome}</span>
        {f.marca && <span className="r-sub">{f.marca}</span>}
      </span>
      <span className="r-k">{fmt(Math.round(f.kcal100))} kcal<small>/100 g</small></span>
    </button>
  );

  /** Sugestão (recente ou rápida): um toque adiciona com a porção mostrada. */
  const Suggestion = ({ s, close }) => (
    <button type="button" className="result" onClick={() => { onPick(toItem(s)); close(); }}>
      <span className="r-main">
        <span className="r-name">{s.texto}</span>
        {s.alimento && <span className="r-sub">{s.alimento.fonte}</span>}
      </span>
      <span className="r-k">{s.kcal != null ? `${fmt(s.kcal)} kcal` : ''}</span>
    </button>
  );

  const back = (
    <button type="button" className="link-btn sheet-back" onClick={() => { setSel(null); setManual(null); }}>
      ← Voltar à busca
    </button>
  );

  let title = 'Adicionar alimento';
  let sub = 'Busque pelo nome ou digite à mão';
  if (sel) [title, sub] = ['Quanto?', sel.marca ? `${sel.nome} (${sel.marca})` : sel.nome];
  if (manual) [title, sub] = ['Digitar à mão', 'Para o que não aparece na busca'];

  return (
    <Sheet title={title} sub={sub} onClose={onClose}>
      {(close) =>
        sel ? (
          <div className="portion">
            {back}
            <p className="field-label sub">Quantidade</p>
            <div className="chips">
              {[50, 100, 150, 200, 300].map((g) => (
                <Chip key={g} pressed={gramas === g} onClick={() => setGramas(g)}>{g} g</Chip>
              ))}
            </div>
            <NumberField label="Ou digite" value={gramas} onChange={setGramas} suffix="g" />
            <p className="portion-k">
              <b>{fmt(kcalFor(sel, gramas))} kcal</b> <span>({fmt(Math.round(sel.kcal100))} kcal em 100 g)</span>
            </p>
            <button type="button" className="cta" disabled={!gramas} onClick={() => add(close)}>{cta}</button>
          </div>
        ) : manual ? (
          <div className="portion">
            {back}
            <TextField
              label="Alimento"
              value={manual.nome}
              placeholder="Ex.: 1 colher de azeite"
              onChange={(v) => setManual((m) => ({ ...m, nome: v }))}
            />
            <NumberField
              label="Calorias"
              value={manual.kcal}
              onChange={(v) => setManual((m) => ({ ...m, kcal: v }))}
              suffix="kcal"
              placeholder="Opcional"
            />
            <button type="button" className="cta" disabled={!manual.nome.trim()} onClick={() => addManual(close)}>
              {cta}
            </button>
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

            <button type="button" className="manual-btn" onClick={() => setManual({ nome: q.trim(), kcal: null })}>
              <Pencil size={16} /> Não achou? Digitar à mão
            </button>

            {!q.trim() && (
              <div className="results">
                {recentes.length > 0 && (
                  <>
                    <p className="field-label">Recentes</p>
                    {recentes.map((s) => <Suggestion key={'r' + s.texto} s={s} close={close} />)}
                  </>
                )}
                <p className="field-label">Rápidos</p>
                {QUICK.filter((s) => !recentes.some((r) => r.texto === s.texto)).map((s) => (
                  <Suggestion key={'q' + s.texto} s={s} close={close} />
                ))}
                <p className="r-note">Toque para adicionar. A quantidade dá para mudar depois, no alimento.</p>
              </div>
            )}

            {q.trim() && (
              <div className="results">
                <p className="field-label">Alimentos comuns</p>
                <p className="r-note">Já prontos (cozidos, grelhados, assados). Crus só os que se comem assim, como frutas e salada.</p>
                {taco.length ? taco.map((f) => <Result key={f.id} f={f} />) : <p className="r-empty">Nada encontrado aqui.</p>}

                <p className="field-label">Produtos de marca</p>
                {off.state === 'loading' && <p className="r-empty">Buscando…</p>}
                {off.state === 'error' && <p className="r-empty">{off.msg}. Tente de novo daqui a pouco ou use os alimentos comuns acima.</p>}
                {off.state === 'idle' && <p className="r-empty">Digite pelo menos 3 letras.</p>}
                {off.state === 'ok' &&
                  (off.list.length ? off.list.map((f) => <Result key={f.id} f={f} />) : <p className="r-empty">Nenhum produto encontrado.</p>)}
              </div>
            )}

            <p className="credit">
              Dados: Tabela TACO (NEPA/UNICAMP) e{' '}
              <a href="https://world.openfoodfacts.org" target="_blank" rel="noopener">Open Food Facts</a> (ODbL). Leite líquido pela média dos rótulos. Valores aproximados.
            </p>
          </>
        )
      }
    </Sheet>
  );
}
