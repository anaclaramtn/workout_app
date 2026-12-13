import { Chip, DoneButton, Inline, Toggle } from '../../ui/controls.jsx';
import { MealIcon, Plus } from '../../ui/icons.jsx';
import { currentOption, mealKcal } from './model.js';

/** Uma parada da linha do tempo do dia. Os itens aparecem como um cupom, com as kcal na margem. */
export function MealCard({ diet, meal, ms, setMeal }) {
  const opt = currentOption(meal, ms);
  const { exibir } = mealKcal(meal, ms);
  const toggle = (id) => setMeal(meal, (s) => { s.marcados[id] = !s.marcados[id]; });
  const kc = (c) => {
    const k = c.conta ? diet.refeicoes.find((m) => m.id === c.conta)?.kcalCada : c.kcal;
    return [k ? `+${k}` : '', c.obs].filter(Boolean).join(' · ') || null;
  };
  const [principal, ...outras] = meal.marcar;
  const feito = !!(principal && ms.marcados[principal.id]);
  const secundarias = [...(opt ? opt.extras : []), ...outras];
  const itens = [...meal.base, ...(opt ? opt.itens : [])];

  return (
    <li className={'tl-item' + (feito ? ' done' : '')}>
      <span className="tl-node" aria-hidden="true"><MealIcon id={meal.id} titulo={meal.titulo} size={18} /></span>
      <section className="entry">
        <div className="entry-head">
          <h2>{meal.titulo}</h2>
          {exibir > 0 && <span className="kc">{exibir}<small> kcal</small></span>}
        </div>

        {meal.opcoes.length > 1 && (
          <div className="field">
            <p className="field-label">{meal.rotulo || 'Opção'}</p>
            <div className="chips">
              {meal.opcoes.map((o) => (
                <Chip key={o.id} pressed={o.id === opt.id} onClick={() => setMeal(meal, (s) => { s.escolha = o.id; })}>
                  {o.nome}
                </Chip>
              ))}
            </div>
          </div>
        )}
        {meal.opcoes.length === 1 && <p className="field-label one-opt">{opt.nome}</p>}

        {itens.length > 0 && (
          <ul className="receipt">
            {itens.map((it) => (
              <li key={it.id}>
                <Inline className="r-txt" text={it.texto} />
                {it.kcal != null && (
                  <>
                    <span className="lead" aria-hidden="true" />
                    <span className="r-val">{Math.round(it.kcal)}</span>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}

        {!itens.length && !meal.opcoes.length && (
          <a className="edit-link add-food" href={'#dieta/editar/' + meal.id}>
            <Plus size={15} /> Adicionar alimentos
          </a>
        )}

        {meal.notas.filter((n) => n.trim()).map((n, i) => <Inline as="p" key={i} className="note-text" text={n} />)}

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
    </li>
  );
}
