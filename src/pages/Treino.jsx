import { workoutFor } from '../lib/logic.js';
import { Check } from '../components/ui.jsx';

export default function Treino({ cur, day, update }) {
  const w = workoutFor(cur);

  if (w.rest) {
    return (
      <div className="card rest">
        {w.phase && <span className="badge">{w.phase}</span>}
        <div className="emoji" aria-hidden="true">🌙</div>
        <h2>Descanso</h2>
        <p>{w.msg}</p>
      </div>
    );
  }

  // Cada seção vale no máximo o seu "mínimo" (ex.: mobilidade completa com 3 marcados)
  const secoes = w.secoes
    .filter((s) => s.exercicios.length > 0)
    .map((s) => {
      const meta = s.minimo ? Math.min(s.minimo, s.exercicios.length) : s.exercicios.length;
      const feitos = s.exercicios.filter((e) => day.treino.ex[e.id]).length;
      return { ...s, meta, feitos, completa: feitos >= meta };
    });
  const total = secoes.reduce((t, s) => t + s.meta, 0);
  const marked = secoes.reduce((t, s) => t + Math.min(s.feitos, s.meta), 0);
  const feito = day.treino.feito;

  return (
    <>
      <div className="card">
        <span className="badge">{w.phase}</span>
        <h2 className="w-title">{w.titulo}</h2>
        {w.sub && <p className="w-sub">{w.sub}</p>}
        <p className="w-count">{marked} de {total} exercícios marcados</p>
      </div>

      <button
        type="button"
        className={'big-btn' + (feito ? ' done' : '')}
        aria-pressed={feito}
        onClick={() => update((d) => { d.treino.feito = !d.treino.feito; })}
      >
        {feito ? 'Treino feito! ✓' : 'Marcar treino como feito'}
      </button>

      {secoes.map((s) => (
        <div className="card" key={s.idx}>
          <div className="sec-head">
            <h3 className="sec-title">{s.titulo}</h3>
            {s.minimo != null && (
              <span className={'sec-status' + (s.completa ? ' ok' : '')}>
                {s.completa ? 'Completa' : `${s.feitos} de ${s.meta}`}
              </span>
            )}
          </div>
          {s.minimo != null && !s.completa && (
            <p className="sec-hint">Escolha {s.meta} para completar</p>
          )}
          <div className="ex-list">
            {s.exercicios.map((e) => (
              <Check
                key={e.id}
                checked={!!day.treino.ex[e.id]}
                onChange={(v) => update((d) => { d.treino.ex[e.id] = v; })}
                label={e.nome}
                obs={e.obs}
                extra={e.series}
                extraClass="reps"
              />
            ))}
          </div>
        </div>
      ))}
    </>
  );
}
