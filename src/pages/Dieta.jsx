import { meals, meta } from '../content/index.js';
import { counterTotal, currentOption, dayKcal, linkedCount, mealKcal, mealState } from '../lib/logic.js';
import { fmt } from '../lib/dates.js';
import { Check, Chip, Inline } from '../components/ui.jsx';

export default function Dieta({ day, update }) {
  const total = dayKcal(day);
  const over = total > meta.kcal;

  // Altera o estado de uma refeição do dia
  const setMeal = (meal, fn) =>
    update((d) => {
      const s = (d.dieta[meal.id] ||= {});
      s.marcados ||= {};
      fn(s);
    });

  return (
    <>
      <div className="card">
        <div className="kcal-top">
          <div>
            <span className="big">{fmt(total)}</span> <span className="unit">kcal</span>
          </div>
          <div className="muted small">meta {fmt(meta.kcal)} kcal</div>
        </div>
        <div
          className={'bar' + (over ? ' over' : '')}
          role="progressbar"
          aria-label="Calorias do dia"
          aria-valuemin={0}
          aria-valuemax={meta.kcal}
          aria-valuenow={total}
        >
          <i style={{ width: Math.min(100, (total / meta.kcal) * 100) + '%' }} />
        </div>
        <p className={'status' + (over ? ' over' : '')}>
          {over ? `Passou ${fmt(total - meta.kcal)} kcal da meta` : `Faltam ${fmt(meta.kcal - total)} kcal para a meta`}
        </p>
        {meta.nota && <p className="note">{meta.nota}</p>}
      </div>

      {meals.map((m) =>
        m.tipo === 'contador' ? (
          <Counter key={m.id} meal={m} day={day} setMeal={setMeal} />
        ) : (
          <Meal key={m.id} meal={m} ms={mealState(day, m)} setMeal={setMeal} />
        ),
      )}
    </>
  );
}

function Meal({ meal, ms, setMeal }) {
  const opt = currentOption(meal, ms);
  const { exibir } = mealKcal(meal, ms);
  const toggle = (id) => (v) => setMeal(meal, (s) => { s.marcados[id] = v; });
  const kc = (c) => {
    const k = c.conta ? meals.find((m) => m.id === c.conta)?.kcalCada : c.kcal;
    return k ? `+${k} kcal` : null;
  };

  return (
    <div className="card">
      <div className="card-head">
        <h2>{meal.titulo}</h2>
        {exibir > 0 && <span className="kc">~{exibir} kcal</span>}
      </div>

      {(meal.ingredientes.length > 0 || (meal.escolha?.rotulo && opt)) && (
        <ul className="items">
          {meal.ingredientes.map((t, i) => <Inline as="li" key={i} text={t} />)}
          {meal.escolha?.rotulo && opt && (
            <li>{meal.escolha.rotulo}: <strong>{opt.nome}</strong></li>
          )}
        </ul>
      )}

      {meal.escolha && (
        <div className="chips">
          {meal.escolha.opcoes.map((o) => (
            <Chip key={o.id} pressed={o.id === opt.id} onClick={() => setMeal(meal, (s) => { s.escolha = o.id; })}>
              {o.nome}
            </Chip>
          ))}
        </div>
      )}

      {opt && opt.itens.length > 0 && (
        <ul className="items">
          {opt.itens.map((t, i) => <Inline as="li" key={i} text={t} />)}
        </ul>
      )}

      {meal.notas.map((n, i) => <Inline as="p" key={i} className="small muted" text={n} />)}

      {(meal.marcar.length > 0 || opt?.extras.length > 0) && (
        <div className="checks">
          {opt?.extras.map((c) => (
            <Check key={c.id} checked={!!ms.marcados[c.id]} onChange={toggle(c.id)} label={c.label} obs={c.obs} extra={kc(c)} />
          ))}
          {meal.marcar.map((c) => (
            <Check key={c.id} checked={!!ms.marcados[c.id]} onChange={toggle(c.id)} label={c.label} obs={c.obs} extra={kc(c)} />
          ))}
        </div>
      )}
    </div>
  );
}

function Counter({ meal, day, setMeal }) {
  const qtd = mealState(day, meal).qtd;
  const linked = linkedCount(day, meal.id);
  const n = counterTotal(day, meal);
  const { idealMin: lo, idealMax: hi } = meal;
  const ideal = lo == null ? '' : lo === hi ? `${lo}` : `${lo} a ${hi}`;
  let status = '';
  let ok = false;
  if (lo != null) {
    if (n < lo) status = `Ideal: ${ideal} por dia`;
    else if (n <= hi) { status = 'Na medida ✓'; ok = true; }
    else status = `Acima do ideal (${ideal})`;
  }
  // +/- mexem só no que foi somado no card; as caixas das refeições entram à parte
  const add = (delta) => setMeal(meal, (s) => { s.qtd = Math.max(0, (s.qtd || 0) + delta); });

  return (
    <div className="card">
      <div className="card-head">
        <h2>{meal.titulo}</h2>
        {meal.kcalCada > 0 && <span className="kc">~{meal.kcalCada} kcal cada</span>}
      </div>
      <div className="counter">
        <button type="button" aria-label="Um a menos" disabled={qtd <= 0} onClick={() => add(-1)}>−</button>
        <output aria-live="polite">{n}</output>
        <button type="button" aria-label="Um a mais" disabled={n >= meal.max} onClick={() => add(1)}>+</button>
        <span className={'fruit-status' + (ok ? ' ok' : '')}>{status}</span>
      </div>
      {linked > 0 && (
        <p className="small muted counter-hint">
          {linked === 1 ? '1 marcada nas refeições' : `${linked} marcadas nas refeições`}
        </p>
      )}
      {meal.notas.map((t, i) => <Inline as="p" key={i} className="small muted" text={t} />)}
    </div>
  );
}
