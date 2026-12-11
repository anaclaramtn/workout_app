import { meals, meta } from '../content/index.js';
import { counterTotal, currentOption, dayKcal, linkedCount, mealKcal, mealState } from '../lib/logic.js';
import { fmt } from '../lib/dates.js';
import { Chip, DoneButton, Inline, Toggle } from '../components/ui.jsx';
import { MealIcon, Minus, Plus } from '../components/icons.jsx';
import Molhos from './Molhos.jsx';

export default function Dieta({ day, update }) {
  const total = dayKcal(day);
  const over = total > meta.kcal;
  const pct = Math.min(100, (total / meta.kcal) * 100);

  const refeicoes = meals.filter((m) => m.tipo !== 'contador' && m.marcar[0]);
  const feitas = refeicoes.filter((m) => mealState(day, m).marcados[m.marcar[0].id]).length;
  const contadores = meals.filter((m) => m.tipo === 'contador');

  // Altera o estado de uma refeição do dia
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
          aria-valuemax={meta.kcal}
          aria-valuenow={total}
        >
          <div className="donut-in">
            <span className="donut-num">{fmt(total)}</span>
            <span className="donut-unit">kcal</span>
          </div>
        </div>
        <div className="sum-body">
          <p className={'sum-main' + (over ? ' over' : '')}>
            {over ? `${fmt(total - meta.kcal)} kcal acima` : `Faltam ${fmt(meta.kcal - total)} kcal`}
          </p>
          <p className="sum-sub">Meta de {fmt(meta.kcal)} kcal</p>
          <div className="stats">
            <div className="stat">
              <b>{feitas}/{refeicoes.length}</b>
              <span>refeições</span>
            </div>
            {contadores.map((m) => (
              <div className="stat" key={m.id}>
                <b>{counterTotal(day, m)}</b>
                <span>{m.titulo.replace(/ do dia$/i, '').toLowerCase()}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
      {meta.nota && <p className="footnote">{meta.nota}</p>}

      {meals.map((m) =>
        m.tipo === 'contador' ? (
          <Counter key={m.id} meal={m} day={day} setMeal={setMeal} />
        ) : (
          <Meal key={m.id} meal={m} ms={mealState(day, m)} setMeal={setMeal} />
        ),
      )}

      <Molhos />
    </>
  );
}

function Meal({ meal, ms, setMeal }) {
  const opt = currentOption(meal, ms);
  const { exibir } = mealKcal(meal, ms);
  const toggle = (id) => setMeal(meal, (s) => { s.marcados[id] = !s.marcados[id]; });
  const kc = (c) => {
    const k = c.conta ? meals.find((m) => m.id === c.conta)?.kcalCada : c.kcal;
    return [k ? `+${k} kcal` : '', c.obs].filter(Boolean).join(' · ') || null;
  };
  const [principal, ...outras] = meal.marcar;
  const feito = !!(principal && ms.marcados[principal.id]);
  const secundarias = [...(opt ? opt.extras : []), ...outras];

  return (
    <section className={'card meal' + (feito ? ' done' : '')}>
      <div className="m-head">
        <span className="m-icon"><MealIcon id={meal.id} size={22} /></span>
        <div className="m-title">
          <h2>{meal.titulo}</h2>
          {exibir > 0 && <span className="m-sub">~{exibir} kcal</span>}
        </div>
        {feito && <span className="pill ok">Feito</span>}
      </div>

      {meal.escolha && (
        <div className="field">
          <p className="field-label">{meal.escolha.rotulo || 'Opção'}</p>
          <div className="chips">
            {meal.escolha.opcoes.map((o) => (
              <Chip key={o.id} pressed={o.id === opt.id} onClick={() => setMeal(meal, (s) => { s.escolha = o.id; })}>
                {o.nome}
              </Chip>
            ))}
          </div>
        </div>
      )}

      {(meal.ingredientes.length > 0 || (opt && opt.itens.length > 0)) && (
        <ul className="items">
          {meal.ingredientes.map((t, i) => <Inline as="li" key={'i' + i} text={t} />)}
          {opt?.itens.map((t, i) => <Inline as="li" key={'o' + i} text={t} />)}
        </ul>
      )}

      {meal.notas.map((n, i) => <Inline as="p" key={i} className="note-text" text={n} />)}

      {principal && (
        <DoneButton pressed={feito} onClick={() => toggle(principal.id)}>
          {principal.label}
        </DoneButton>
      )}

      {secundarias.length > 0 && (
        <div className="toggles">
          {secundarias.map((c) => (
            <Toggle key={c.id} pressed={!!ms.marcados[c.id]} onClick={() => toggle(c.id)} label={c.label} extra={kc(c)} />
          ))}
        </div>
      )}
    </section>
  );
}

function Counter({ meal, day, setMeal }) {
  const qtd = mealState(day, meal).qtd;
  const linked = linkedCount(day, meal.id);
  const n = counterTotal(day, meal);
  const { idealMin: lo, idealMax: hi } = meal;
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
        <span className="m-icon"><MealIcon id={meal.id} size={22} /></span>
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
        <button type="button" aria-label="Uma a mais" disabled={n >= meal.max} onClick={() => add(1)}>
          <Plus size={20} />
        </button>
        <div className="stepper-info">
          {ideal && <span>Ideal: {ideal} por dia</span>}
          {linked > 0 && <span>{linked === 1 ? '1 marcada nas refeições' : `${linked} marcadas nas refeições`}</span>}
        </div>
      </div>

      <div className="dots" aria-hidden="true">
        {Array.from({ length: meal.max }, (_, i) => (
          <i key={i} className={(i < n ? 'on' : '') + (lo != null && i >= lo - 1 && i < hi ? ' ideal' : '')} />
        ))}
      </div>

      {meal.notas.map((t, i) => <Inline as="p" key={i} className="note-text" text={t} />)}
    </section>
  );
}
