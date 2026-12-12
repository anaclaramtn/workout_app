import { fmt } from '../../core/dates.js';
import { Pencil } from '../../ui/icons.jsx';
import { dietStore } from './store.js';
import { counterTotal, dayKcal, mealState } from './model.js';
import { MealCard } from './MealCard.jsx';
import { CounterCard } from './CounterCard.jsx';
import Molhos from './Molhos.jsx';

export default function DietPage({ day, update }) {
  const diet = dietStore.use();
  const meta = diet.metaKcal;
  const total = dayKcal(diet, day);
  const over = total > meta;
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
          <p className={'fuel-left' + (over ? ' over' : '')}>
            {over ? `${fmt(total - meta)} acima` : `faltam ${fmt(meta - total)}`}
          </p>
        </div>
        <div
          className={'ruler' + (over ? ' over' : '')}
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

      <Molhos />
    </>
  );
}
