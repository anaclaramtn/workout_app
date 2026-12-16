import { fmt } from '../../core/dates.js';
import { Info, Pencil } from '../../ui/icons.jsx';
import { dietStore } from './store.js';
import { useState } from 'react';
import { DayFoods } from './DayFoods.jsx';
import { calorieStatus, dayKcal, diaItens, FORA, isFruitCounter, itemsKcal, MARGEM_LIMITE_PCT, MARGEM_OK_PCT, margens, mealState, mealTargets } from './model.js';
import { MealCard } from './MealCard.jsx';
import { CounterCard } from './CounterCard.jsx';
import { WaterCard } from './WaterCard.jsx';
import { prefsStore } from '../settings/prefs.js';
import { WaterNote } from './WaterNote.jsx';
import { Split } from '../../ui/Split.jsx';
import { avisar } from '../../ui/feedback.jsx';
import { NutrientAlert } from './NutrientAlert.jsx';
import { FruitNote } from './FruitNote.jsx';
import { MealTargetNote } from './MealTargetNote.jsx';

/** +150 kcal / −140 kcal */
const signed = (n) => `${n > 0 ? '+' : '−'}${fmt(Math.abs(n))} kcal`;

export default function DietPage({ day, update }) {
  const diet = dietStore.use();
  const meta = diet.metaKcal;
  const total = dayKcal(diet, day);
  const st = calorieStatus(total, meta);
  const cls = { ok: ' ok', perto: ' warn', muito: ' over' }[st.tipo] || '';
  const [info, setInfo] = useState(false);
  const pct = meta > 0 ? Math.min(100, (total / meta) * 100) : 0;

  const refeicoes = diet.refeicoes.filter((m) => m.tipo !== 'contador' && m.marcar[0]);
  const feitas = refeicoes.filter((m) => mealState(day, m).marcados[m.marcar[0].id]).length;
  const prefs = prefsStore.use();
  // Frutas do dia e água do dia podem ser desligadas em Configurações → Acompanhar no dia
  const contadores = diet.refeicoes.filter((m) => m.tipo === 'contador' && (prefs.frutas || !isFruitCounter(m)));
  // O aviso de "nenhuma opção marcada" só aparece na primeira refeição com opções
  const alvos = mealTargets(diet);
  const primeiraComOpcoes = diet.refeicoes.find((m) => m.tipo !== 'contador' && m.opcoes?.length)?.id;

  // Altera o que foi marcado numa refeição neste dia
  const setMeal = (meal, fn) =>
    update((d) => {
      const s = (d.dieta[meal.id] ||= {});
      s.marcados ||= {};
      fn(s);
    });

  // Desmarca tudo da dieta do dia (refeições, alimentos adicionados, frutas e água), com "Desfazer"
  const algoMarcado = Object.keys(day.dieta).length > 0 || (day.agua || 0) > 0;
  const zerar = () => {
    const antes = { dieta: structuredClone(day.dieta), agua: day.agua };
    update((d) => { d.dieta = {}; d.agua = 0; });
    avisar('Pronto. Dieta do dia zerada.', { rotulo: 'Desfazer', fn: () => { update((d) => { d.dieta = antes.dieta; d.agua = antes.agua; }); avisar('Desfeito.'); } });
  };

  // No computador: refeições, frutas e água na coluna principal; resumo e avisos na coluna ao lado
  return (
    <Split
      top={
        <>
      <section className="fuel summary" aria-label="Resumo de calorias">
        <div className="fuel-top">
          <p className="fuel-num">
            <b>{fmt(total)}</b>
            <span>de {fmt(meta)} kcal</span>
            <button
              type="button"
              className="info-btn"
              aria-label="Como a meta é calculada"
              aria-expanded={info}
              onClick={() => setInfo((v) => !v)}
            >
              <Info size={16} />
            </button>
          </p>
          <div className="fuel-status">
            <p className={'fuel-left' + cls}>
              {st.tipo === 'ok' || st.tipo === 'perto' ? 'meta cumprida' : st.tipo === 'muito' ? signed(st.diff) : `${-st.diff === 1 ? 'falta' : 'faltam'} ${fmt(-st.diff)}`}
            </p>
            {st.tipo === 'perto' && <span className="fuel-diff">{signed(st.diff)}</span>}
          </div>
        </div>
        {info && (
          <p className="fuel-info">
            Os valores são aproximados: as calorias dos alimentos vêm de tabelas e as porções são medidas a olho. Por isso o app considera uma margem de
            erro proporcional à meta. Até {MARGEM_OK_PCT}% de diferença ({fmt(margens(meta).ok)} kcal na sua meta), para cima ou
            para baixo, a meta conta como cumprida e a barra fica verde. Entre {MARGEM_OK_PCT}% e {MARGEM_LIMITE_PCT}% (até{' '}
            {fmt(margens(meta).limite)} kcal), fica amarela, mostrando a diferença. Passando mais de {MARGEM_LIMITE_PCT}% acima, fica
            vermelha.
          </p>
        )}
        <div
          className={'ruler' + cls}
          style={{ '--p': pct }}
          role="progressbar"
          aria-label="Calorias do dia"
          aria-valuemin={0}
          aria-valuemax={meta}
          aria-valuenow={total}
        >
          <i />
        </div>
        <div className="ruler-scale" aria-hidden="true">
          <span>0</span>
          <span>{fmt(Math.round(meta / 2))}</span>
          <span>{fmt(meta)}</span>
        </div>
        <dl className="fuel-stats">
          <div>
            <dt>refeições</dt>
            <dd>{feitas}/{refeicoes.length}</dd>
          </div>
        </dl>
      </section>
      <div className="page-tools">
        <a className="edit-link" href="#dieta/editar">
          <Pencil size={15} /> Editar dieta
        </a>
      </div>
        </>
      }
      bottom={
        <>
      {/* Alerta de proteína/fibras baixas: fica mesmo com os avisos desligados */}
      <NutrientAlert diet={diet} day={day} />
      {prefs.avisos && (
        <>
          <WaterNote />
          {prefs.frutas && <FruitNote />}
          <MealTargetNote />
        </>
      )}

        </>
      }
    >

      <ol className="timeline">
        {diet.refeicoes.filter((m) => m.tipo !== 'contador').map((m) => (
          <MealCard
            key={m.id}
            diet={diet}
            meal={m}
            ms={mealState(day, m)}
            setMeal={setMeal}
            dica={m.id === primeiraComOpcoes}
            alvo={alvos[m.id]?.kcal}
          />
        ))}
      </ol>
      {!diet.refeicoes.length && (
        <section className="card empty">
          <p>Nenhuma refeição na ficha.</p>
          <a className="cta" href="#dieta/editar">Montar a dieta</a>
        </section>
      )}

      {/* Comeu algo fora das refeições: registra só neste dia */}
      <section className="card fora" aria-label="Fora do plano">
        <div className="fora-head">
          <h2>Fora do plano</h2>
          {diaItens(day, FORA).length > 0 && <span className="kc">{fmt(itemsKcal(diaItens(day, FORA)))}<small> kcal</small></span>}
        </div>
        <p className="sec-hint">Comeu algo a mais hoje? Adicione aqui. Entra só neste dia, a ficha não muda.</p>
        <DayFoods
          items={diaItens(day, FORA)}
          label="Adicionar alimento"
          onAdd={(it) => update((d) => { ((d.dieta[FORA] ||= {}).dia ||= []).push(it); })}
          onRemove={(id) => update((d) => { d.dieta[FORA].dia = d.dieta[FORA].dia.filter((x) => x.id !== id); })}
        />
      </section>


      {/* Contadores (frutas do dia) depois do "Fora do plano" */}
      {(contadores.length > 0 || prefs.agua) && (
        <ol className="timeline counters">
          {contadores.map((m) => (
            <CounterCard key={m.id} diet={diet} meal={m} day={day} setMeal={setMeal} />
          ))}
          {prefs.agua && <WaterCard day={day} update={update} />}
        </ol>
      )}

      {algoMarcado && (
        <div className="reset-day">
          <button type="button" className="link-btn" onClick={zerar}>Desmarcar tudo e zerar a dieta do dia</button>
        </div>
      )}
    </Split>
  );
}
