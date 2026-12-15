import { Inline } from '../../ui/controls.jsx';
import { Check, MealIcon } from '../../ui/icons.jsx';
import { counterTotal, FRUTAS_MAX, isFruitCounter, linkedCount, mealState } from './model.js';

/** A partir de quantas frutas sugerir contar as calorias em "Fora do plano". */
const FRUTAS_RELEVANTES = 4;

/**
 * Contador (ex.: frutas do dia) como uma fileira de quadradinhos: tocar no 3º marca 3.
 * Tocar no último marcado desmarca ele. Os quadrados da faixa ideal têm borda tracejada.
 */
export function CounterCard({ diet, meal, day, setMeal }) {
  const linked = linkedCount(diet, day, meal.id);
  const n = counterTotal(diet, day, meal);
  // Frutas: sempre até 6 (fichas antigas vinham com 8); se já tiver mais marcadas, mostra todas
  const max = isFruitCounter(meal) ? Math.max(FRUTAS_MAX, n) : Math.max(1, meal.max || 8);
  const lo = meal.idealMin;
  const hi = meal.idealMax ?? lo;
  const ideal = lo == null ? '' : lo === hi ? `${lo}` : `${lo} a ${hi}`;
  const ok = lo != null && n >= lo && n <= hi;

  let status = null;
  if (lo != null) {
    if (n < lo) status = `${lo - n === 1 ? 'falta' : 'faltam'} ${lo - n}`;
    else if (n <= hi) status = 'na medida';
    else status = 'acima do ideal';
  }

  // O total = caixas marcadas nas refeições + o que foi somado aqui; só a parte daqui muda
  const setTotal = (alvo) => setMeal(meal, (s) => { s.qtd = Math.max(0, alvo - linked); });
  const tap = (i) => setTotal(i + 1 === n ? i : i + 1);

  return (
    <li className={'tl-item' + (ok ? ' done' : '')}>
      <section className="entry">
        <div className="entry-head">
          {/* Na medida: o ícone vira o check, como nas refeições feitas */}
          <span className="m-ico" aria-hidden="true">{ok ? <Check size={16} /> : <MealIcon id={meal.id} titulo={meal.titulo} size={16} />}</span>
          <h2>{meal.titulo}</h2>
          {meal.kcalCada > 0 && <span className="kc">{meal.kcalCada}<small> kcal cada</small></span>}
        </div>

        <div className="tally" role="group" aria-label={`${meal.titulo}: ${n} de ${max}`}>
          {Array.from({ length: max }, (_, i) => {
            const on = i < n;
            const fromMeal = i < linked;
            return (
              <button
                key={i}
                type="button"
                className={'tick' + (on ? ' on' : '') + (lo != null && i >= lo - 1 && i < hi ? ' ideal' : '')}
                aria-label={`${i + 1}`}
                aria-pressed={on}
                disabled={fromMeal}
                title={fromMeal ? 'Marcada numa refeição' : undefined}
                onClick={() => tap(i)}
              >
                {i + 1}
              </button>
            );
          })}
        </div>

        <p className="tally-info">
          <b>{n}</b>
          {status && <span className={ok ? 'ok' : n > (hi ?? Infinity) ? 'warn' : ''}>{status}</span>}
          {ideal && <span>ideal {ideal} por dia</span>}
          {linked > 0 && <span>{linked === 1 ? '1 vem das refeições' : `${linked} vêm das refeições`}</span>}
        </p>

        {/* Frutas sem calorias: a partir de 4 no dia, sugere somar as que passaram em "Fora do plano" */}
        {meal.kcalCada === 0 && /fruta/i.test(meal.titulo) && n >= FRUTAS_RELEVANTES && (
          <div className="fruit-tip">
            <p>
              {n} frutas no dia já somam calorias relevantes. Se quiser que entrem na conta, adicione as que passaram
              do ideal em "Fora do plano", logo acima.
            </p>
          </div>
        )}

        {meal.notas.filter((t) => t.trim()).map((t, i) => <Inline as="p" key={i} className="note-text" text={t} />)}
      </section>
    </li>
  );
}
