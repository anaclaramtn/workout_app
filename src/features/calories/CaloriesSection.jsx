import { Chip } from '../../ui/controls.jsx';
import { EdSection, NumberField } from '../../ui/form.jsx';
import { Calculator, Check } from '../../ui/icons.jsx';
import { dietStore } from '../diet/store.js';
import { calcular, faltando, INTENSIDADES, MINIMO, perfilStore, RITMOS, SEXOS } from './calories.js';

const fmt = (n) => Math.round(n).toLocaleString('pt-BR');
const kg = (n) => n.toLocaleString('pt-BR', { maximumFractionDigits: 2 });

function tempo(semanas) {
  if (semanas < 9) return `${semanas} ${semanas === 1 ? 'semana' : 'semanas'}`;
  const meses = Math.round(semanas / 4.35);
  return `${meses} meses (${semanas} semanas)`;
}

/** Proteína e fibras por dia, junto das calorias. */
function Macros({ r }) {
  if (!r.proteina) return null;
  return (
    <span className="kcal-macros">
      <span><b>{r.proteina.alvo} g</b> de proteína <small>(de {r.proteina.min} a {r.proteina.max} g)</small></span>
      <span><b>{r.fibra} g</b> de fibras, no mínimo</span>
    </span>
  );
}

/** Configurações: só o resultado (ou o convite para calcular) e o link para a página do cálculo. */
export function CaloriesSummary() {
  const p = perfilStore.use();
  const diet = dietStore.use();
  const r = calcular(p);
  const emUso = r && diet.metaKcal === r.meta;
  return (
    <EdSection title="Calorias do dia">
      {r ? (
        <div className="kcal-result">
          <span className="kcal-big">{fmt(r.meta)}<small> kcal por dia</small></span>
          <span className="kcal-goal">{emUso ? 'é a meta da dieta' : `a meta da dieta está em ${fmt(diet.metaKcal)} kcal`}</span>
          <Macros r={r} />
        </div>
      ) : (
        <p className="ed-status">Calcule quantas calorias comer por dia, pelo seu peso, altura, idade e treinos.</p>
      )}
      <div className="ed-actions">
        <a className="add-btn" href="#config/calorias">
          <Calculator size={18} /> {r ? 'Ajustar o cálculo' : 'Calcular'}
        </a>
      </div>
    </EdSection>
  );
}

/** Página do cálculo: estima as calorias do dia e permite usar o valor como meta da dieta. */
export function CaloriesSection() {
  const p = perfilStore.use();
  const diet = dietStore.use();
  const set = (k, v) => perfilStore.update((x) => { x[k] = v; });
  const r = calcular(p);
  const falta = faltando(p);
  const emUso = r && diet.metaKcal === r.meta;

  return (
    <EdSection hint="Uma estimativa para orientar a meta da dieta; não substitui um nutricionista.">
      <p className="field-label sub">Sexo</p>
      <div className="chips">
        {SEXOS.map(([k, label]) => (
          <Chip key={k} pressed={p.sexo === k} onClick={() => set('sexo', k)}>{label}</Chip>
        ))}
      </div>

      <div className="ed-grid">
        <NumberField label="Idade" value={p.idade} onChange={(v) => set('idade', v)} suffix="anos" />
        <NumberField label="Altura" value={p.altura} onChange={(v) => set('altura', v)} suffix="cm" />
        <NumberField label="Peso atual" value={p.peso} onChange={(v) => set('peso', v)} suffix="kg" />
        <NumberField label="Meta de peso" value={p.metaPeso} onChange={(v) => set('metaPeso', v)} suffix="kg" placeholder="Opcional" />
      </div>

      <p className="field-label sub">Exercícios: intensidade</p>
      <div className="chips">
        {INTENSIDADES.map(([k, label]) => (
          <Chip key={k} pressed={p.intensidade === k} onClick={() => set('intensidade', k)}>{label}</Chip>
        ))}
      </div>
      <p className="sec-hint">Ex.: {INTENSIDADES.find(([k]) => k === p.intensidade)[3]}.</p>

      <p className="field-label sub">Exercícios: dias por semana</p>
      <div className="chips days">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((n) => (
          <Chip key={n} pressed={p.dias === n} onClick={() => set('dias', n)}>{n}</Chip>
        ))}
      </div>
      {p.dias > 0 && (
        <div className="ed-grid">
          <NumberField label="Duração de cada treino" value={p.minutos} onChange={(v) => set('minutos', v)} suffix="min" />
        </div>
      )}

      {r && r.objetivo !== 'manter' && (
        <>
          <p className="field-label sub">Ritmo para {r.objetivo} peso</p>
          <div className="chips">
            {RITMOS.map(([k, label, perder, ganhar]) => (
              <Chip key={k} pressed={p.ritmo === k} onClick={() => set('ritmo', k)}>
                {label} · {kg(r.objetivo === 'perder' ? perder : ganhar)} kg/sem
              </Chip>
            ))}
          </div>
        </>
      )}

      {!r ? (
        <p className="ed-status kcal-wait">Preencha {falta.join(', ').replace(/, ([^,]*)$/, ' e $1')} para ver o cálculo.</p>
      ) : (
        <>
          <div className="kcal-result">
            <span className="kcal-big">{fmt(r.meta)}<small> kcal por dia</small></span>
            <span className="kcal-goal">
              {r.objetivo === 'manter' && 'para manter o peso'}
              {r.objetivo === 'perder' && `para perder cerca de ${kg(r.kgSemana)} kg por semana`}
              {r.objetivo === 'ganhar' && `para ganhar cerca de ${kg(r.kgSemana)} kg por semana`}
            </span>
            <Macros r={r} />
          </div>

          <details className="kcal-details">
            <summary>Ver como foi calculado</summary>
          <dl className="facts">
            <div>
              <dt>Gasto em repouso</dt>
              <dd>{fmt(r.tmb)} kcal</dd>
            </div>
            <div>
              <dt>Gasto no dia a dia, sem treino</dt>
              <dd>{fmt(r.base)} kcal</dd>
            </div>
            <div>
              <dt>Exercícios (média por dia)</dt>
              <dd>{p.dias ? `+ ${fmt(r.exercicio)} kcal` : 'nenhum'}</dd>
            </div>
            <div>
              <dt>Para manter o peso</dt>
              <dd>{fmt(r.manter)} kcal</dd>
            </div>
            {r.objetivo !== 'manter' && (
              <div>
                <dt>{r.objetivo === 'perder' ? 'Déficit' : 'Superávit'}</dt>
                <dd>{fmt(Math.abs(r.ajuste))} kcal por dia</dd>
              </div>
            )}
            {r.proteina && (
              <div>
                <dt>Proteína</dt>
                <dd>
                  {kg(r.proteina.fator)} g por kg{r.proteina.ajustado ? ` de ${r.proteina.ref} kg (peso com IMC 25)` : ''}
                </dd>
              </div>
            )}
            {r.semanas && (
              <div>
                <dt>Tempo até {kg(p.metaPeso)} kg</dt>
                <dd>cerca de {tempo(r.semanas)}</dd>
              </div>
            )}
          </dl>
          </details>

          {r.limitada && (
            <p className="kcal-warn">
              O ritmo escolhido levaria a menos de {fmt(MINIMO[p.sexo])} kcal, o mínimo indicado sem acompanhamento. A meta foi
              mantida nesse valor e o prazo ficou maior.
            </p>
          )}
          {r.imcMeta && r.imcMeta < 18.5 && (
            <p className="kcal-warn">A meta de peso fica abaixo do peso saudável para a sua altura (IMC {kg(Math.round(r.imcMeta * 10) / 10)}).</p>
          )}

          <div className="ed-actions">
            <button
              type="button"
              className="add-btn"
              disabled={emUso}
              onClick={() => dietStore.update((d) => { d.metaKcal = r.meta; })}
            >
              <Check size={18} /> {emUso ? 'Já é a meta da dieta' : 'Usar como meta da dieta'}
            </button>
          </div>
          {!emUso && <p className="sec-hint">A meta atual da dieta é {fmt(diet.metaKcal)} kcal.</p>}
        </>
      )}
    </EdSection>
  );
}
