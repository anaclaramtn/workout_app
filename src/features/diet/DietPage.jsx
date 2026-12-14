import { fmt } from '../../core/dates.js';
import { Info, Pencil } from '../../ui/icons.jsx';
import { dietStore } from './store.js';
import { useState } from 'react';
import { calorieStatus, counterTotal, dayKcal, MARGEM_LIMITE, MARGEM_OK, mealState } from './model.js';
import { MealCard } from './MealCard.jsx';
import { CounterCard } from './CounterCard.jsx';

export default function DietPage({ day, update }) {
  const diet = dietStore.use();
  const meta = diet.metaKcal;
  const total = dayKcal(diet, day);
  const st = calorieStatus(total, meta);
  const cls = { ok: ' ok', perto: ' warn', muito: ' over' }[st.tipo] || '';
  const [info, setInfo] = useState(false);
  const pct = Math.min(100, (total / meta) * 100);

  const refeicoes = diet.refeicoes.filter((m) => m.tipo !== 'contador' && m.marcar[0]);
  const feitas = refeicoes.filter((m) => mealState(day, m).marcados[m.marcar[0].id]).length;
  const contadores = diet.refeicoes.filter((m) => m.tipo === 'contador');

  // Altera o que foi marcado numa refeição neste dia
  const setMeal = (meal, fn) =>
    update((d) => {
      const s = (d.dieta[meal.id] ||= {});
      s.marcados ||= {};
      fn(s);
    });

  return (
    <>
      <section className="fuel" aria-label="Resumo de calorias">
        <div className="fuel-top">
          <p className="fuel-num">
            <b>{fmt(total)}</b>
            <span>de {fmt(meta)} kcal</span>
          </p>
          <p className={'fuel-left' + cls}>
            {st.tipo === 'ok' ? 'na meta ✓' : st.diff < 0 ? `faltam ${fmt(-st.diff)}` : `${fmt(st.diff)} acima`}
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
        </div>
        {info && (
          <p className="fuel-info">
            As calorias dos alimentos são aproximadas (tabelas e porções medidas a olho), então o app considera uma margem de
            erro. Até {MARGEM_OK} kcal acima ou abaixo da meta, o dia conta como cumprido e a barra fica verde. Entre{' '}
            {MARGEM_OK} e {MARGEM_LIMITE} kcal de diferença, fica amarela: perto da meta. Só fica vermelha passando mais de{' '}
            {MARGEM_LIMITE} kcal acima.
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
          {contadores.map((m) => (
            <div key={m.id}>
              <dt>{m.titulo.replace(/ do dia$/i, '').toLowerCase()}</dt>
              <dd>{counterTotal(diet, day, m)}</dd>
            </div>
          ))}
        </dl>
      </section>
      <div className="page-tools">
        {diet.nota && <p className="footnote">{diet.nota}</p>}
        <a className="edit-link" href="#dieta/editar">
          <Pencil size={15} /> Editar dieta
        </a>
      </div>

      {/* O dia como uma linha do tempo: cada refeição é uma parada */}
      <ol className="timeline">
        {diet.refeicoes.map((m) =>
          m.tipo === 'contador' ? (
            <CounterCard key={m.id} diet={diet} meal={m} day={day} setMeal={setMeal} />
          ) : (
            <MealCard key={m.id} diet={diet} meal={m} ms={mealState(day, m)} setMeal={setMeal} />
          ),
        )}
      </ol>
      {!diet.refeicoes.length && (
        <section className="card empty">
          <p>Nenhuma refeição na ficha.</p>
          <a className="cta" href="#dieta/editar">Montar a dieta</a>
        </section>
      )}

    </>
  );
}
