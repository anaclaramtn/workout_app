import { Check, Droplet } from '../../ui/icons.jsx';
import { COPO_ML, litros, metaAguaMl } from './model.js';
import { perfilStore } from '../calories/calories.js';

/** Copos além da meta, para registrar quando beber mais. */
const EXTRAS = 2;

/**
 * Água do dia: uma fileira de copos de 500 ml que "enchem" ao tocar. Tocar no 2º marca 1 litro;
 * tocar no último cheio esvazia ele. A meta vem do sexo informado em Calorias.
 */
export function WaterCard({ day, update }) {
  const { sexo } = perfilStore.use();
  const meta = metaAguaMl(sexo);
  const ml = day.agua || 0;
  const cheios = Math.round(ml / COPO_ML);
  const copos = Math.max(meta / COPO_ML + EXTRAS, cheios);
  const metaCopos = meta / COPO_ML;
  const ok = ml >= meta;
  const falta = meta - ml;

  const setCopos = (n) => update((d) => { d.agua = Math.max(0, n) * COPO_ML; });
  const tap = (i) => setCopos(i + 1 === cheios ? i : i + 1);

  return (
    <li className={'tl-item water' + (ok ? ' done' : '')}>
      <section className="entry">
        <div className="entry-head">
          {/* Meta cumprida: o ícone vira o check, como nas refeições feitas */}
          <span className="m-ico" aria-hidden="true">{ok ? <Check size={16} /> : <Droplet size={16} />}</span>
          <h2>Água do dia</h2>
          <span className="kc">{litros(COPO_ML)}<small> cada copo</small></span>
        </div>

        <div className="glasses" role="group" aria-label={`Água do dia: ${litros(ml)} de ${litros(meta)}`}>
          {Array.from({ length: copos }, (_, i) => {
            const on = i < cheios;
            return (
              <button
                key={i}
                type="button"
                className={'glass' + (on ? ' on' : '') + (i >= metaCopos ? ' extra' : '')}
                aria-label={`${litros((i + 1) * COPO_ML)}`}
                aria-pressed={on}
                onClick={() => tap(i)}
              >
                <i aria-hidden="true" />
              </button>
            );
          })}
        </div>

        <p className="tally-info">
          <b>{litros(ml).replace(/^0 ml$/, '0 L')}</b>
          <span>de {litros(meta)}</span>
          {ok ? <span className="ok">meta cumprida</span> : ml > 0 && <span>{falta === COPO_ML ? 'falta' : 'faltam'} {litros(falta)}</span>}
        </p>
      </section>
    </li>
  );
}
