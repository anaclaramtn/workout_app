import { useState } from 'react';
import { fmt } from '../../../core/dates.js';
import { uid } from '../../../core/text.js';
import { AddButton, EdSection, EditorBar, NumberField, RowActions, TextField } from '../../../ui/form.jsx';
import { ArrowDown, MealIcon, Pencil, Plus } from '../../../ui/icons.jsx';
import { dietStore, updateMeal } from '../store.js';
import { baseKcal, optionKcal, usesFixed, MARGEM_LIMITE_PCT, MARGEM_OK_PCT, META_MAX, META_MIN, mealTargets, metaValida } from '../model.js';
import { kcalFor } from '../nutrition/index.js';
import { FoodSearch } from './FoodSearch.jsx';

const newCheck = (label = '') => ({ id: uid('c'), label, kcal: null, obs: '', conta: null });

/** #dieta/editar e #dieta/editar/<id da refeição> */
export default function DietEditor({ mealId }) {
  const diet = dietStore.use();
  if (mealId) {
    const meal = diet.refeicoes.find((m) => m.id === mealId);
    if (!meal) {
      return (
        <>
          <EditorBar back="#dieta/editar" title="Refeição não encontrada" />
        </>
      );
    }
    return meal.tipo === 'contador' ? <CounterEditor meal={meal} /> : <MealEditor meal={meal} diet={diet} />;
  }
  return <Overview diet={diet} />;
}

/* ---------- Visão geral ---------- */

function Overview({ diet }) {
  const set = (fn) => dietStore.update(fn);

  const addMeal = (tipo) => {
    const id = uid(tipo === 'contador' ? 'n' : 'm');
    set((d) => {
      d.refeicoes.push(
        tipo === 'contador'
          ? { id, tipo, titulo: 'Novo contador', notas: [], kcalCada: 0, max: 8, idealMin: null, idealMax: null }
          : { id, tipo, titulo: 'Nova refeição', kcal: null, notas: [], base: [], rotulo: '', opcoes: [], marcar: [newCheck('Fiz a refeição')] },
      );
    });
    location.hash = 'dieta/editar/' + id;
  };

  // Ao apagar um contador, as caixas que somavam nele deixam de somar
  const setList = (list) =>
    set((d) => {
      const ids = new Set(list.map((m) => m.id));
      for (const m of list) {
        if (m.tipo === 'contador') continue;
        for (const c of [...m.marcar, ...m.opcoes.flatMap((o) => o.extras)]) if (c.conta && !ids.has(c.conta)) c.conta = null;
      }
      d.refeicoes = list;
    });

  const alvos = mealTargets(diet);
  const [metaTxt, setMetaTxt] = useState(undefined);
  return (
    <>
      <EditorBar back="#dieta" title="Editar dieta" sub="As mudanças valem para todos os dias" />

      <EdSection title="Meta do dia">
        <div className="ed-grid">
          <NumberField
            label="Meta diária"
            value={diet.metaKcal}
            onChange={(v) => { setMetaTxt(v); if (metaValida(v)) set((d) => { d.metaKcal = v; }); }}
            suffix="kcal"
            aria-invalid={metaTxt !== undefined && !metaValida(metaTxt)}
          />
        </div>
        {metaTxt !== undefined && !metaValida(metaTxt) && (
          <p className="field-err" role="alert">
            Use um valor entre {fmt(META_MIN)} e {fmt(META_MAX)} kcal. Enquanto isso, a meta continua {fmt(diet.metaKcal)} kcal.
          </p>
        )}
      </EdSection>

      <EdSection title="Refeições" hint="Toque numa refeição para mudar alimentos, opções, calorias e a meta dela.">
        <div className="ed-list">
          {diet.refeicoes.map((m, i) => (
            <div className="ed-item" key={m.id}>
              <a className="ed-open" href={'#dieta/editar/' + m.id}>
                <span className="m-icon sm"><MealIcon id={m.id} titulo={m.titulo} size={18} /></span>
                <span className="m-title">
                  <b>{m.titulo || 'Sem nome'}</b>
                  <span className="m-sub">
                    {m.tipo === 'contador'
                      ? `Contador · ${m.kcalCada || 0} kcal cada`
                      : `${resumo(m)} · ideal ~${fmt(alvos[m.id]?.kcal || 0)}`}
                  </span>
                </span>
                <Pencil size={16} />
              </a>
              <RowActions list={diet.refeicoes} index={i} onChange={setList} apagado={`Pronto. "${m.titulo}" saiu da dieta.`} />
            </div>
          ))}
        </div>
        <div className="ed-actions">
          <AddButton icon={<Plus size={18} />} onClick={() => addMeal('refeicao')}>Refeição</AddButton>
          <AddButton icon={<Plus size={18} />} onClick={() => addMeal('contador')}>Contador</AddButton>
        </div>
      </EdSection>

    </>
  );
}

function resumo(m) {
  const n = m.opcoes.length;
  const ks = n ? m.opcoes.map((o) => baseKcal(m) + optionKcal(o)) : [baseKcal(m)];
  const lo = Math.min(...ks);
  const hi = Math.max(...ks);
  const kcal = hi ? (lo === hi ? `~${fmt(lo)} kcal` : `${fmt(lo)}–${fmt(hi)} kcal`) : 'sem calorias';
  return n > 1 ? `${n} variações · ${kcal}` : kcal;
}

/* ---------- Refeição ---------- */

function MealEditor({ meal, diet }) {
  const set = (fn) => updateMeal(meal.id, fn);
  const counters = diet.refeicoes.filter((m) => m.tipo === 'contador');
  const [principal, ...outras] = meal.marcar;
  const temVariacoes = meal.opcoes.length > 0;
  // Meta automática ignorando o valor desta (para mostrar o que o app usaria se ficar em branco)
  const alvo = mealTargets({ ...diet, refeicoes: diet.refeicoes.map((m) => (m.id === meal.id ? { ...m, meta: null } : m)) })[meal.id] || { kcal: 0 };

  const addOption = () =>
    set((m) => {
      m.opcoes.push({ id: uid('o'), nome: `Variação ${m.opcoes.length + 1}`, kcal: null, itens: [], extras: [] });
    });

  return (
    <>
      <EditorBar back="#dieta/editar" title={meal.titulo || 'Refeição'} sub={resumo(meal)} />

      <EdSection
        title="Alimentos"
        actions={<span className="sec-kcal">{fmt(baseKcal(meal))} kcal</span>}
        hint={temVariacoes ? 'Entram em todas as variações abaixo.' : undefined}
      >
        <FoodList
          items={meal.base}
          onChange={(list) => set((m) => { m.base = list; })}
          empty="Nenhum alimento ainda. Toque em Adicionar alimento para buscar ou digitar."
        />
        {usesFixed(meal.kcal, meal.base) && <LegacyKcal kcal={meal.kcal} onClear={() => set((m) => { m.kcal = null; })} />}
      </EdSection>

      <EdSection
        title="Variações do cardápio"
        hint="Opcional. Para alternar entre cardápios, ex.: Tapioca ou Cuscuz. No dia, você escolhe qual comeu."
      >
        {meal.opcoes.length > 1 && (
          <TextField
            label="Nome da escolha"
            value={meal.rotulo}
            placeholder="Ex.: Proteína"
            onChange={(v) => set((m) => { m.rotulo = v; })}
          />
        )}
        {meal.opcoes.map((o, i) => {
          const setOpt = (fn) => set((m) => fn(m.opcoes.find((x) => x.id === o.id)));
          return (
            <div className="ed-box" key={o.id}>
              <div className="ed-box-head">
                <TextField label={`Variação ${i + 1}`} value={o.nome} onChange={(v) => setOpt((x) => { x.nome = v; })} />
                <RowActions
                  list={meal.opcoes}
                  index={i}
                  onChange={(list) => set((m) => { m.opcoes = list; })}
                  apagado={`Pronto. Variação "${o.nome}" apagada.`}
                />
              </div>
              <p className="box-kcal">{fmt(optionKcal(o))} kcal nesta variação</p>
              <FoodList items={o.itens} onChange={(list) => setOpt((x) => { x.itens = list; })} empty="Sem alimentos nesta variação." />
              {usesFixed(o.kcal, o.itens) && <LegacyKcal kcal={o.kcal} onClear={() => setOpt((x) => { x.kcal = null; })} />}
              <p className="field-label sub">Extras desta variação</p>
              <ChecksEditor checks={o.extras} counters={counters} onChange={(list) => setOpt((x) => { x.extras = list; })} />
            </div>
          );
        })}
        <div className="ed-actions">
          <AddButton icon={<Plus size={18} />} onClick={addOption}>Adicionar variação</AddButton>
        </div>
      </EdSection>

      <EdSection title="Extras para marcar" hint="Opcional. Cada extra vira uma caixinha no card, ex.: salada, sobremesa, whey.">
        <ChecksEditor
          checks={outras}
          counters={counters}
          onChange={(list) => set((m) => { m.marcar = [m.marcar[0] || newCheck('Fiz a refeição'), ...list]; })}
        />
      </EdSection>

      <EdSection
        title="Meta desta refeição"
        hint={`Deixe em branco para o app calcular pela meta do dia (agora: ~${fmt(alvo.kcal)} kcal). Como no dia: até ${MARGEM_OK_PCT}% acima do ideal está certo, até ${MARGEM_LIMITE_PCT}% fica amarelo e além disso, vermelho.`}
      >
        <NumberField
          label="Ideal"
          value={meal.meta}
          placeholder={`~${fmt(alvo.kcal)} (automático)`}
          onChange={(v) => set((m) => { m.meta = v > 0 ? v : null; })}
          suffix="kcal"
        />
      </EdSection>

      <EdSection title="Detalhes">
        <TextField label="Nome da refeição" value={meal.titulo} onChange={(v) => set((m) => { m.titulo = v; })} />
        <TextField
          label="Texto do botão de feito"
          value={principal?.label}
          placeholder="Ex.: Almocei"
          onChange={(v) =>
            set((m) => {
              if (m.marcar[0]) m.marcar[0].label = v;
              else m.marcar.unshift(newCheck(v));
            })
          }
        />
        <TextField
          label="Observações (uma por linha)"
          multiline
          value={meal.notas.join('\n')}
          onChange={(v) => set((m) => { m.notas = v.split('\n'); })}
        />
      </EdSection>
    </>
  );
}

/** Valor fixo de calorias de fichas antigas: vale até haver alimentos com calorias. */
function LegacyKcal({ kcal, onClear }) {
  return (
    <p className="kcal-total">
      Usando o valor fixo antigo de <b>{fmt(kcal)} kcal</b>; some ao adicionar alimentos com calorias.{' '}
      <button type="button" className="link-btn" onClick={onClear}>Zerar</button>
    </p>
  );
}

const foodName = (it) => it.alimento?.nome || it.texto || 'Sem nome';
const foodSub = (it) => (it.alimento ? `${fmt(it.alimento.gramas || 0)} g · ${it.alimento.fonte}` : 'digitado à mão');

/** Alimentos de uma lista: linhas simples (nome, quantidade, kcal); tocar abre a edição. */
function FoodList({ items, onChange, empty }) {
  const [open, setOpen] = useState(null);
  const [busca, setBusca] = useState(false);
  const setItem = (id, fn) => onChange(items.map((it) => (it.id === id ? fn({ ...it }) || it : it)));

  const setGramas = (it, g) =>
    setItem(it.id, (x) => {
      const a = it.alimento;
      const auto = (gr) => `${fmt(gr)} g de ${a.nome}`;
      if (x.texto === auto(a.gramas)) x.texto = auto(g || 0);
      x.alimento = { ...a, gramas: g };
      x.kcal = kcalFor(a, g);
      return x;
    });

  const move = (i, d) => {
    const next = [...items];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };

  return (
    <div className="foods">
      {items.length === 0 && <p className="foods-empty">{empty}</p>}
      {items.length > 0 && (
        <ul className="food-list">
          {items.map((it, i) => {
            const isOpen = open === it.id;
            return (
              <li key={it.id} className={'food' + (isOpen ? ' open' : '')}>
                <button type="button" className="food-row" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : it.id)}>
                  <span className="food-main">
                    <b>{foodName(it)}</b>
                    <small>{foodSub(it)}</small>
                  </span>
                  <span className="food-k">
                    {it.kcal != null && it.kcal !== '' ? <>{fmt(Math.round(it.kcal))}<small> kcal</small></> : <small>sem kcal</small>}
                  </span>
                  <ArrowDown size={18} className="food-chev" />
                </button>
                {isOpen && (
                  <div className="food-edit">
                    <div className="ed-grid">
                      {it.alimento && (
                        <NumberField label="Quantidade" value={it.alimento.gramas} onChange={(g) => setGramas(it, g)} suffix="g" />
                      )}
                      <NumberField
                        label="Calorias"
                        value={it.kcal}
                        onChange={(v) => setItem(it.id, (x) => { x.kcal = v; return x; })}
                        suffix="kcal"
                      />
                    </div>
                    <TextField
                      label={it.alimento ? 'Como aparece no card' : 'Alimento'}
                      value={it.texto}
                      placeholder="Ex.: 1 ovo cozido"
                      onChange={(v) => setItem(it.id, (x) => { x.texto = v; return x; })}
                    />
                    {it.alimento && <p className="ed-src">{it.alimento.fonte} · {fmt(Math.round(it.alimento.kcal100))} kcal em 100 g</p>}
                    <div className="food-actions">
                      <button type="button" className="link-btn" disabled={i === 0} onClick={() => move(i, -1)}>Subir</button>
                      <button type="button" className="link-btn" disabled={i === items.length - 1} onClick={() => move(i, 1)}>Descer</button>
                      <button
                        type="button"
                        className="link-btn danger"
                        onClick={() => { onChange(items.filter((x) => x.id !== it.id)); setOpen(null); }}
                      >
                        Remover
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <button type="button" className="add-food-btn" onClick={() => setBusca(true)}>
        <Plus size={18} /> Adicionar alimento
      </button>
      {busca && <FoodSearch onPick={(it) => onChange([...items, it])} onClose={() => setBusca(false)} />}
    </div>
  );
}

/** Caixas para marcar (salada, fruta, extras com kcal, ligação com contador). */
function ChecksEditor({ checks, counters, onChange }) {
  const setCheck = (id, fn) => onChange(checks.map((c) => (c.id === id ? { ...c, ...fn(c) } : c)));
  return (
    <div className="ed-items">
      {checks.map((c, i) => (
        <div className="ed-food" key={c.id}>
          <TextField
            className="grow"
            value={c.label}
            placeholder="Ex.: Salada"
            aria-label="Nome"
            onChange={(v) => setCheck(c.id, () => ({ label: v }))}
          />
          <div className="ed-food-nums">
            {counters.length > 0 && (
              <select
                className="ed-select"
                aria-label="Soma em um contador"
                value={c.conta || ''}
                onChange={(e) => setCheck(c.id, () => ({ conta: e.target.value || null }))}
              >
                <option value="">Não soma em contador</option>
                {counters.map((n) => (
                  <option key={n.id} value={n.id}>Soma em: {n.titulo}</option>
                ))}
              </select>
            )}
            {!c.conta && (
              <NumberField value={c.kcal} onChange={(v) => setCheck(c.id, () => ({ kcal: v }))} suffix="kcal" placeholder="—" aria-label="Calorias" />
            )}
            <RowActions list={checks} index={i} onChange={onChange} />
          </div>
        </div>
      ))}
      <div className="ed-actions">
        <AddButton icon={<Plus size={18} />} onClick={() => onChange([...checks, newCheck()])}>Adicionar extra</AddButton>
      </div>
    </div>
  );
}

/* ---------- Contador ---------- */

function CounterEditor({ meal }) {
  const set = (fn) => updateMeal(meal.id, fn);
  return (
    <>
      <EditorBar back="#dieta/editar" title={meal.titulo || 'Contador'} sub="Contador" />
      <EdSection hint="Um card com + e − para contar no dia (ex.: frutas, copos de água).">
        <TextField label="Nome" value={meal.titulo} onChange={(v) => set((m) => { m.titulo = v; })} />
        <div className="ed-grid">
          <NumberField label="Calorias de cada" value={meal.kcalCada} onChange={(v) => set((m) => { m.kcalCada = v || 0; })} suffix="kcal" />
          <NumberField label="Máximo no dia" value={meal.max} onChange={(v) => set((m) => { m.max = v; })} />
          <NumberField label="Ideal: mínimo" value={meal.idealMin} onChange={(v) => set((m) => { m.idealMin = v; })} />
          <NumberField label="Ideal: máximo" value={meal.idealMax} onChange={(v) => set((m) => { m.idealMax = v; })} />
        </div>
        <TextField
          label="Observações (uma por linha)"
          multiline
          value={meal.notas.join('\n')}
          onChange={(v) => set((m) => { m.notas = v.split('\n'); })}
        />
      </EdSection>
    </>
  );
}
