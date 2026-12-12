import { Inline } from '../../ui/controls.jsx';
import { MealIcon, Minus, Plus } from '../../ui/icons.jsx';
import { counterTotal, linkedCount, mealState } from './model.js';

/** Card de contador (ex.: frutas do dia). */
export function CounterCard({ diet, meal, day, setMeal }) {
  const qtd = mealState(day, meal).qtd;
  const linked = linkedCount(diet, day, meal.id);
  const n = counterTotal(diet, day, meal);
  const max = Math.max(1, meal.max || 8);
  const lo = meal.idealMin;
  const hi = meal.idealMax ?? lo;
  const ideal = lo == null ? '' : lo === hi ? `${lo}` : `${lo} a ${hi}`;

  let pill = null;
  if (lo != null) {
    if (n < lo) pill = <span className="pill">Faltam {lo - n}</span>;
    else if (n <= hi) pill = <span className="pill ok">Na medida</span>;
    else pill = <span className="pill warn">Acima do ideal</span>;
  }
  // +/- mexem só no que foi somado no card; as caixas das refeições entram à parte
  const add = (delta) => setMeal(meal, (s) => { s.qtd = Math.max(0, (s.qtd || 0) + delta); });

  return (
    <section className={'card meal' + (lo != null && n >= lo && n <= hi ? ' done' : '')}>
      <div className="m-head">
        <span className="m-icon"><MealIcon id={meal.id} titulo={meal.titulo} size={22} /></span>
        <div className="m-title">
          <h2>{meal.titulo}</h2>
          {meal.kcalCada > 0 && <span className="m-sub">~{meal.kcalCada} kcal cada</span>}
        </div>
        {pill}
      </div>

      <div className="stepper">
        <button type="button" aria-label="Uma a menos" disabled={qtd <= 0} onClick={() => add(-1)}>
          <Minus size={20} />
        </button>
        <output aria-live="polite">{n}</output>
        <button type="button" aria-label="Uma a mais" disabled={n >= max} onClick={() => add(1)}>
          <Plus size={20} />
        </button>
        <div className="stepper-info">
          {ideal && <span>Ideal: {ideal} por dia</span>}
          {linked > 0 && <span>{linked === 1 ? '1 marcada nas refeições' : `${linked} marcadas nas refeições`}</span>}
        </div>
      </div>

      <div className="dots" aria-hidden="true">
        {Array.from({ length: max }, (_, i) => (
          <i key={i} className={(i < n ? 'on' : '') + (lo != null && i >= lo - 1 && i < hi ? ' ideal' : '')} />
        ))}
      </div>

      {meal.notas.filter((t) => t.trim()).map((t, i) => <Inline as="p" key={i} className="note-text" text={t} />)}
    </section>
  );
}
