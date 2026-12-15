import { useState } from 'react';
import { Check as CheckIcon, Moon, Pencil } from '../../ui/icons.jsx';
import { workoutStore } from './store.js';
import { isEmptyWorkout, sectionsProgress, workoutFor } from './model.js';
import { Toggle } from '../../ui/controls.jsx';
import { ExerciseRow, ExerciseSheet, guideFor } from './Exercise.jsx';

export default function WorkoutPage({ cur, day, update }) {
  const ficha = workoutStore.use();
  const w = workoutFor(ficha, cur);
  const [aberto, setAberto] = useState(null); // exercício com o "como fazer" aberto

  const editLink = (
    <div className="page-tools">
      <a className="edit-link" href="#treino/editar">
        <Pencil size={15} /> Editar treino
      </a>
    </div>
  );

  if (isEmptyWorkout(ficha)) {
    return (
      <section className="card empty">
        <p>Nenhum treino montado ainda.</p>
        <a className="cta" href="#treino/editar">Montar o treino</a>
      </section>
    );
  }

  if (w.rest) {
    return (
      <>
        <section className="card rest summary">
          <span className="rest-icon"><Moon size={30} /></span>
          <h2>Dia de descanso</h2>
          {w.msg && <p>{w.msg}</p>}
        </section>
        {editLink}
      </>
    );
  }

  const secoes = sectionsProgress(w.secoes, day.treino.ex);
  const total = secoes.reduce((t, s) => t + s.meta, 0);
  const marked = secoes.reduce((t, s) => t + Math.min(s.feitos, s.meta), 0);
  // O treino está feito quando todos os blocos estão completos; marcar o último exercício já conclui
  const completo = (ex) => total > 0 && sectionsProgress(w.secoes, ex).every((s) => s.completa);
  const feito = total > 0 ? completo(day.treino.ex) : day.treino.feito;
  const setEx = (id, v) =>
    update((d) => {
      d.treino.ex[id] = v;
      d.treino.feito = completo(d.treino.ex);
    });
  // Atalho: marca todos os exercícios de uma vez (sem exercícios, só marca o treino)
  const concluir = () =>
    update((d) => {
      if (total > 0) for (const s of w.secoes) for (const e of s.exercicios) d.treino.ex[e.id] = true;
      d.treino.feito = total > 0 ? true : !d.treino.feito;
    });

  return (
    <>
      <section className={'card hero summary' + (feito ? ' done' : '')}>
        <h2 className="w-title">{w.titulo}</h2>
        {w.sub && <p className="w-sub">{w.sub}</p>}

        {/* Um segmento por exercício que conta: dá para ver o treino "enchendo" */}
        <div className="progress">
          <div className="segs" aria-hidden="true" style={{ '--n': Math.max(total, 1) }}>
            {Array.from({ length: total }, (_, i) => <i key={i} className={i < marked ? 'on' : ''} />)}
          </div>
          <div className="progress-text">
            <span>{marked} de {total} exercícios</span>
          </div>
        </div>

        <button
          type="button"
          className={'cta' + (feito ? ' done' : '')}
          aria-pressed={feito}
          disabled={feito && total > 0}
          onClick={concluir}
        >
          {feito && <CheckIcon size={20} />}
          {feito ? 'Treino concluído' : 'Marcar treino como feito'}
        </button>
      </section>
      {editLink}

      {/* Em todo dia de treino, antes dos blocos: a mobilidade/aquecimento */}
      <section className={'card block-sec mob' + (day.treino.mob ? ' done' : '')}>
        <div className="sec-head">
          <span className="sec-num" aria-hidden="true">00</span>
          <h3 className="sec-title">Mobilidade / aquecimento</h3>
          {day.treino.mob && <span className="sec-count ok"><CheckIcon size={14} /> feita</span>}
        </div>
        <Toggle
          pressed={!!day.treino.mob}
          onClick={() => update((d) => { d.treino.mob = !d.treino.mob; })}
          label="Fiz a mobilidade e o aquecimento"
        />
      </section>

      {secoes.map((s, si) => (
        <section className={'card block-sec' + (s.completa ? ' done' : '')} key={s.id}>
          <div className="sec-head">
            <span className="sec-num" aria-hidden="true">{String(si + 1).padStart(2, '0')}</span>
            <h3 className="sec-title">{s.titulo}</h3>
            <span className={'sec-count' + (s.completa ? ' ok' : '')}>
              {s.completa ? <><CheckIcon size={14} /> completa</> : `${s.feitos}/${s.meta}`}
            </span>
          </div>
          {s.minimo != null && s.meta < s.exercicios.length && !s.completa && (
            <p className="sec-hint">Escolha {s.meta} para completar</p>
          )}
          <div className="ex-list">
            {s.exercicios.map((e) => {
              const guide = guideFor(e);
              return (
                <ExerciseRow
                  key={e.id}
                  ex={e}
                  guide={guide}
                  checked={!!day.treino.ex[e.id]}
                  onToggle={(v) => setEx(e.id, v)}
                  onOpen={() => setAberto({ ex: e, guide })}
                />
              );
            })}
          </div>
        </section>
      ))}

      {aberto && (
        <ExerciseSheet
          ex={aberto.ex}
          guide={aberto.guide}
          checked={!!day.treino.ex[aberto.ex.id]}
          onToggle={(v) => setEx(aberto.ex.id, v)}
          onClose={() => setAberto(null)}
        />
      )}
    </>
  );
}
