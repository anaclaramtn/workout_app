import { useState } from 'react';
import { Chip, DoneButton, Inline, Toggle } from '../../ui/controls.jsx';
import { ArrowDown, Check, MealIcon } from '../../ui/icons.jsx';
import { currentOption, mealKcal, mealStatus } from './model.js';
import { DayFoods } from './DayFoods.jsx';
import { uid } from '../../core/text.js';

/**
 * Card de uma refeição do dia: opções, alimentos com as kcal e o botão de feito.
 * Depois de feita, a refeição se recolhe numa linha (toque para abrir de novo), para o que
 * ainda falta ficar em destaque.
 */
export function MealCard({ diet, meal, ms, setMeal, dica = false, alvo = 0 }) {
  const opt = currentOption(meal, ms);
  const { exibir } = mealKcal(meal, ms);
  const toggle = (id) =>
    setMeal(meal, (s) => {
      s.marcados[id] = !s.marcados[id];
      // Marcou como feita sem escolher opção: guarda "nenhuma" (só conta o que foi adicionado)
      if (meal.opcoes.length && s.escolha === undefined) s.escolha = opt ? opt.id : null;
    });
  const kc = (c) => {
    const k = c.conta ? diet.refeicoes.find((m) => m.id === c.conta)?.kcalCada : c.kcal;
    return [k ? `+${k}` : '', c.obs].filter(Boolean).join(' · ') || null;
  };
  const [principal, ...outras] = meal.marcar;
  const feito = !!(principal && ms.marcados[principal.id]);
  const secundarias = [...(opt ? opt.extras : []), ...outras];
  const semEscolha = meal.opcoes.length > 0 && !opt;
  const itens = [...meal.base, ...(opt ? opt.itens : [])];
  const [aberta, setAberta] = useState(false);
  const status = mealStatus(exibir, alvo);
  const acima = status !== 'ok';
  const kcCls = 'kc' + (acima ? ' ' + status : '');
  const recolhida = feito && !aberta;

  return (
    <li className={'tl-item' + (feito ? ' done' : '') + (recolhida ? ' folded' : '')}>
      <section className="entry">
        {feito ? (
          <button type="button" className="entry-head as-btn" aria-expanded={!recolhida} onClick={() => setAberta((v) => !v)}>
            <span className="m-ico" aria-hidden="true"><Check size={16} /></span>
            <h2>{meal.titulo}</h2>
            {exibir > 0 && <span className={kcCls}>{exibir}<small> kcal</small></span>}
            <ArrowDown size={18} className="fold-chev" />
          </button>
        ) : (
          <div className="entry-head">
            <span className="m-ico" aria-hidden="true"><MealIcon id={meal.id} titulo={meal.titulo} size={16} /></span>
            <h2>{meal.titulo}</h2>
            {exibir > 0 && <span className={kcCls}>{exibir}<small> kcal</small></span>}
          </div>
        )}
        {recolhida && (
          <p className="fold-sub">
            Feito{opt ? ` · ${opt.nome}` : semEscolha ? ' · nenhuma opção da ficha' : ''}
            {secundarias.filter((c) => ms.marcados[c.id]).map((c) => ` · ${c.label}`).join('')}
            {ms.dia.length > 0 && ` · +${ms.dia.length} a mais`}
            {acima && ` · ${exibir - alvo} kcal acima do ideal`}
          </p>
        )}
        {!recolhida && (
          <>
        {alvo > 0 && <MealTarget kcal={exibir} alvo={alvo} status={status} />}

        {meal.opcoes.length > 0 && (
          <div className="field">
            {meal.rotulo && <p className="field-label">{meal.rotulo}</p>}
            {/* Nenhuma vem marcada; tocar de novo na escolhida desmarca */}
            <div className="chips">
              {meal.opcoes.map((o) => (
                <Chip
                  key={o.id}
                  pressed={o.id === opt?.id}
                  onClick={() => setMeal(meal, (s) => { s.escolha = o.id === opt?.id ? null : o.id; })}
                >
                  {o.nome}
                </Chip>
              ))}
            </div>
          </div>
        )}
        {semEscolha && dica && (
          <p className="opt-none">
            Nenhuma opção marcada. Escolha uma acima ou adicione o que comeu em "Comi outra coisa": só o que estiver marcado ou adicionado entra na conta.
          </p>
        )}

        {itens.length > 0 && (
          <ul className={'receipt' + (semEscolha ? ' muted' : '')} aria-label={semEscolha ? 'Da ficha (não conta até escolher uma opção)' : undefined}>
            {itens.map((it) => (
              <li key={it.id}>
                <Inline className="r-txt" text={it.texto} />
                {it.kcal != null && <span className="r-val">{Math.round(it.kcal)}</span>}
              </li>
            ))}
          </ul>
        )}

        {/* O que foi comido a mais hoje: entra só neste dia, a ficha não muda */}
        <DayFoods
          items={ms.dia}
          separada={itens.length > 0}
          label={itens.length || meal.opcoes.length ? 'Comi outra coisa' : 'Adicionar o que comi'}
          onAdd={(it) => setMeal(meal, (s) => { (s.dia ||= []).push({ ...it, id: it.id || uid('i') }); })}
          onRemove={(id) => setMeal(meal, (s) => { s.dia = (s.dia || []).filter((x) => x.id !== id); })}
        />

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
          </>
        )}
      </section>
    </li>
  );
}

/** Barrinha da meta da refeição: quanto já tem nela perto do ideal (~alvo). */
function MealTarget({ kcal, alvo, status }) {
  const pct = Math.min(100, (kcal / alvo) * 100);
  const acima = status !== 'ok';
  return (
    <div className={'meal-target ' + status}>
      <span className="mt-bar" aria-hidden="true"><i style={{ width: `${pct}%` }} /></span>
      <span className="mt-txt">
        {acima ? (
          <><b>{kcal - alvo} kcal acima</b> do ideal para esta refeição (~{alvo})</>
        ) : kcal > 0 ? (
          <>{kcal} de ~{alvo} kcal ideais nesta refeição</>
        ) : (
          <>Ideal: ~{alvo} kcal nesta refeição</>
        )}
      </span>
    </div>
  );
}
