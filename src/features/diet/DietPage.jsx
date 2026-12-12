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
      <section className="card summary" aria-label="Resumo de calorias">
        <div
          className={'donut' + (over ? ' over' : '')}
          style={{ '--p': pct }}
          role="progressbar"
          aria-label="Calorias do dia"
          aria-valuemin={0}
          aria-valuemax={meta}
          aria-valuenow={total}
        >
          <div className="donut-in">
            <span className="donut-num">{fmt(total)}</span>
            <span className="donut-unit">kcal</span>
          </div>
        </div>
        <div className="sum-body">
          <p className={'sum-main' + (over ? ' over' : '')}>
            {over ? `${fmt(total - meta)} kcal acima` : `Faltam ${fmt(meta - total)} kcal`}
          </p>
          <p className="sum-sub">Meta de {fmt(meta)} kcal</p>
          <div className="stats">
            <div className="stat">
              <b>{feitas}/{refeicoes.length}</b>
              <span>refeições</span>
            </div>
            {contadores.map((m) => (
              <div className="stat" key={m.id}>
                <b>{counterTotal(diet, day, m)}</b>
                <span>{m.titulo.replace(/ do dia$/i, '').toLowerCase()}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
      <div className="page-tools">
        {diet.nota && <p className="footnote">{diet.nota}</p>}
        <a className="edit-link" href="#dieta/editar">
          <Pencil size={15} /> Editar dieta
        </a>
      </div>

      {diet.refeicoes.map((m) =>
        m.tipo === 'contador' ? (
          <CounterCard key={m.id} diet={diet} meal={m} day={day} setMeal={setMeal} />
        ) : (
          <MealCard key={m.id} diet={diet} meal={m} ms={mealState(day, m)} setMeal={setMeal} />
        ),
      )}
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
