import { useState } from 'react';
import { workoutFor } from '../lib/logic.js';
import { photosFor } from '../content/index.js';
import { ExerciseRow, ExerciseSheet } from '../components/Exercise.jsx';
import { Check as CheckIcon, Moon } from '../components/icons.jsx';

// "★ Agachamento livre" no markdown vira o selo "Principal"
const STAR = /^\s*★\s*/;

export default function Treino({ cur, day, update }) {
  const w = workoutFor(cur);
  const [aberto, setAberto] = useState(null); // exercício com as fotos abertas

  if (w.rest) {
    return (
      <section className="card rest">
        <span className="rest-icon"><Moon size={30} /></span>
        <h2>Dia de descanso</h2>
        <p>{w.msg}</p>
        {w.phase && <span className="pill">{w.phase}</span>}
      </section>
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
  const pct = total ? Math.round((marked / total) * 100) : 0;
  const feito = day.treino.feito;
  const setEx = (id, v) => update((d) => { d.treino.ex[id] = v; });

  return (
    <>
      <section className={'card hero' + (feito ? ' done' : '')}>
        <span className="pill">{w.phase}</span>
        <h2 className="w-title">{w.titulo}</h2>
        {w.sub && <p className="w-sub">{w.sub}</p>}

        <div className="progress">
          <div className="progress-text">
            <span>{marked} de {total} exercícios</span>
            <span>{pct}%</span>
          </div>
          <div className={'bar' + (pct === 100 ? ' full' : '')}>
            <i style={{ width: pct + '%' }} />
          </div>
        </div>

        <button
          type="button"
          className={'cta' + (feito ? ' done' : '')}
          aria-pressed={feito}
          onClick={() => update((d) => { d.treino.feito = !d.treino.feito; })}
        >
          {feito && <CheckIcon size={20} />}
          {feito ? 'Treino concluído' : 'Marcar treino como feito'}
        </button>
      </section>

      {secoes.map((s) => (
        <section className="card" key={s.idx}>
          <div className="sec-head">
            <h3 className="sec-title">{s.titulo}</h3>
            <span className={'pill' + (s.completa ? ' ok' : '')}>
              {s.completa ? 'Completa' : `${s.feitos} de ${s.meta}`}
            </span>
          </div>
          {s.minimo != null && s.meta < s.exercicios.length && !s.completa && (
            <p className="sec-hint">Escolha {s.meta} para completar</p>
          )}
          <div className="ex-list">
            {s.exercicios.map((e) => {
              const ex = {
                id: e.id,
                nome: e.nome.replace(STAR, ''),
                tag: STAR.test(e.nome) ? 'Principal' : null,
                obs: e.obs,
                series: e.series,
                fotos: photosFor(e.nome),
              };
              return (
                <ExerciseRow
                  key={e.id}
                  {...ex}
                  checked={!!day.treino.ex[e.id]}
                  onToggle={(v) => setEx(e.id, v)}
                  onOpen={() => setAberto(ex)}
                />
              );
            })}
          </div>
        </section>
      ))}

      {aberto && (
        <ExerciseSheet
          ex={aberto}
          checked={!!day.treino.ex[aberto.id]}
          onToggle={(v) => setEx(aberto.id, v)}
          onClose={() => setAberto(null)}
        />
      )}
    </>
  );
}
