import { useState } from 'react';
import { fmt } from '../../../core/dates.js';
import { uid } from '../../../core/text.js';
import { AddButton, EdSection, EditorBar, NumberField, RowActions, TextField } from '../../../ui/form.jsx';
import { MealIcon, Pencil, Plus, Search } from '../../../ui/icons.jsx';
import { DataCard } from '../../../app/DataCard.jsx';
import { dietStore, updateMeal } from '../store.js';
import { baseKcal, optionKcal, usesFixed } from '../model.js';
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

  return (
    <>
      <EditorBar back="#dieta" title="Editar dieta" sub="As mudanças valem para todos os dias" />

      <EdSection title="Meta do dia">
        <div className="ed-grid">
          <NumberField label="Meta diária" value={diet.metaKcal} onChange={(v) => set((d) => { d.metaKcal = v || 0; })} suffix="kcal" />
          <TextField label="Aviso abaixo do resumo" value={diet.nota} onChange={(v) => set((d) => { d.nota = v; })} placeholder="Ex.: Valores aproximados" />
        </div>
      </EdSection>

      <EdSection title="Refeições" hint="Toque numa refeição para mudar alimentos, opções e calorias.">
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
                      : resumo(m)}
                  </span>
                </span>
                <Pencil size={16} />
              </a>
              <RowActions list={diet.refeicoes} index={i} onChange={setList} confirmDelete={`Apagar "${m.titulo}" da dieta?`} />
            </div>
          ))}
        </div>
        <div className="ed-actions">
          <AddButton icon={<Plus size={18} />} onClick={() => addMeal('refeicao')}>Refeição</AddButton>
          <AddButton icon={<Plus size={18} />} onClick={() => addMeal('contador')}>Contador</AddButton>
        </div>
      </EdSection>

      <DataCard store={dietStore} nome="a ficha de dieta" />
    </>
  );
}

function resumo(m) {
  const n = m.opcoes.length;
  const ks = n ? m.opcoes.map((o) => baseKcal(m) + optionKcal(o)) : [baseKcal(m)];
  const lo = Math.min(...ks);
  const hi = Math.max(...ks);
  const kcal = hi ? (lo === hi ? `~${fmt(lo)} kcal` : `${fmt(lo)}–${fmt(hi)} kcal`) : 'sem calorias';
  return n > 1 ? `${n} opções · ${kcal}` : kcal;
}

/* ---------- Refeição ---------- */

function MealEditor({ meal, diet }) {
  const set = (fn) => updateMeal(meal.id, fn);
  const counters = diet.refeicoes.filter((m) => m.tipo === 'contador');
  const [principal, ...outras] = meal.marcar;

  const addOption = () =>
    set((m) => {
      m.opcoes.push({ id: uid('o'), nome: `Opção ${m.opcoes.length + 1}`, kcal: null, itens: [], extras: [] });
    });

  return (
    <>
      <EditorBar back="#dieta/editar" title={meal.titulo || 'Refeição'} sub={resumo(meal)} />

      <EdSection>
        <TextField label="Nome da refeição" value={meal.titulo} onChange={(v) => set((m) => { m.titulo = v; })} />
        <TextField
          label="Observações (uma por linha)"
          multiline
          value={meal.notas.join('\n')}
          onChange={(v) => set((m) => { m.notas = v.split('\n'); })}
        />
      </EdSection>

      <EdSection
        title="Sempre nesta refeição"
        hint={meal.opcoes.length ? 'Vale para todas as opções abaixo.' : 'Alimentos da refeição.'}
      >
        <ItemsEditor items={meal.base} onChange={(list) => set((m) => { m.base = list; })} />
        <KcalTotal kcal={baseKcal(meal)} legacy={usesFixed(meal.kcal, meal.base)} onClear={() => set((m) => { m.kcal = null; })} />
      </EdSection>

      <EdSection title="Opções para escolher" hint="Ex.: tipos de proteína ou de café da manhã. Com uma opção só, ela vira o cardápio fixo.">
        {meal.opcoes.length > 1 && (
          <TextField
            label="Nome da escolha"
            value={meal.rotulo}
            placeholder="Opção"
            onChange={(v) => set((m) => { m.rotulo = v; })}
          />
        )}
        {meal.opcoes.map((o, i) => {
          const setOpt = (fn) => set((m) => fn(m.opcoes.find((x) => x.id === o.id)));
          return (
            <div className="ed-box" key={o.id}>
              <div className="ed-box-head">
                <TextField label={`Opção ${i + 1}`} value={o.nome} onChange={(v) => setOpt((x) => { x.nome = v; })} />
                <RowActions
                  list={meal.opcoes}
                  index={i}
                  onChange={(list) => set((m) => { m.opcoes = list; })}
                  confirmDelete={`Apagar a opção "${o.nome}"?`}
                />
              </div>
              <ItemsEditor items={o.itens} onChange={(list) => setOpt((x) => { x.itens = list; })} />
              <KcalTotal kcal={optionKcal(o)} legacy={usesFixed(o.kcal, o.itens)} onClear={() => setOpt((x) => { x.kcal = null; })} />
              <p className="field-label sub">Extras para marcar nesta opção</p>
              <ChecksEditor checks={o.extras} counters={counters} onChange={(list) => setOpt((x) => { x.extras = list; })} />
            </div>
          );
        })}
        <div className="ed-actions">
          <AddButton icon={<Plus size={18} />} onClick={addOption}>Opção</AddButton>
        </div>
      </EdSection>

      <EdSection title="Para marcar no dia">
        <TextField
          label="Botão principal"
          value={principal?.label}
          placeholder="Fiz a refeição"
          onChange={(v) =>
            set((m) => {
              if (m.marcar[0]) m.marcar[0].label = v;
              else m.marcar.unshift(newCheck(v));
            })
          }
        />
        <p className="field-label sub">Complementos (salada, fruta, extras)</p>
        <ChecksEditor
          checks={outras}
          counters={counters}
          onChange={(list) => set((m) => { m.marcar = [m.marcar[0] || newCheck('Fiz a refeição'), ...list]; })}
        />
      </EdSection>
    </>
  );
}

/** Total de calorias de uma lista: sempre a soma dos alimentos (ou o valor antigo fixo, até haver alimentos com kcal). */
function KcalTotal({ kcal, legacy, onClear }) {
  return (
    <p className="kcal-total">
      Total: <b>{fmt(kcal)} kcal</b>
      {legacy ? (
        <>
          {' '}(valor fixo antigo; some ao adicionar alimentos com calorias){' '}
          <button type="button" className="link-btn" onClick={onClear}>Zerar</button>
        </>
      ) : (
        ' (soma dos alimentos)'
      )}
    </p>
  );
}

/** Lista de alimentos/itens com kcal; os que vieram da busca recalculam pelas gramas. */
function ItemsEditor({ items, onChange }) {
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

  return (
    <div className="ed-items">
      {items.map((it, i) => (
        <div className="ed-food" key={it.id}>
          <TextField
            className="grow"
            value={it.texto}
            placeholder="Ex.: 1 ovo cozido"
            aria-label="Item"
            onChange={(v) => setItem(it.id, (x) => { x.texto = v; return x; })}
          />
          <div className="ed-food-nums">
            {it.alimento && (
              <NumberField value={it.alimento.gramas} onChange={(g) => setGramas(it, g)} suffix="g" aria-label="Gramas" />
            )}
            <NumberField
              value={it.kcal}
              onChange={(v) => setItem(it.id, (x) => { x.kcal = v; return x; })}
              suffix="kcal"
              placeholder="—"
              aria-label="Calorias"
            />
            <RowActions list={items} index={i} onChange={onChange} />
          </div>
          {it.alimento && <span className="ed-src">{it.alimento.fonte} · {fmt(Math.round(it.alimento.kcal100))} kcal/100 g</span>}
        </div>
      ))}
      <div className="ed-actions">
        <AddButton icon={<Search size={18} />} onClick={() => setBusca(true)}>Buscar alimento</AddButton>
        <AddButton icon={<Plus size={18} />} onClick={() => onChange([...items, { id: uid('i'), texto: '', kcal: null }])}>
          Item manual
        </AddButton>
      </div>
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
        <AddButton icon={<Plus size={18} />} onClick={() => onChange([...checks, newCheck()])}>Caixa</AddButton>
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
