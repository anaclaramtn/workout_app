import { useRef, useState } from 'react';
import { Check as CheckIcon, Moon, Pencil } from '../../ui/icons.jsx';
import { workoutStore } from './store.js';
import { prefsStore } from '../settings/prefs.js';
import { blocosCompletos, isEmptyWorkout, sectionsProgress, workoutFor, workoutStatus } from './model.js';
import { CardioSection } from './Cardio.jsx';
import { avisar } from '../../ui/feedback.jsx';
import { MobilityNote } from './MobilityNote.jsx';
import { CardioNote } from './CardioNote.jsx';
import { Split } from '../../ui/Split.jsx';
import { Toggle } from '../../ui/controls.jsx';
import { ExerciseRow, ExerciseSheet, guideFor } from './Exercise.jsx';

export default function WorkoutPage({ cur, day, update }) {
  const ficha = workoutStore.use();
  const w = workoutFor(ficha, cur);
  const [aberto, setAberto] = useState(null); // exercício com o "como fazer" aberto
  const cardioRef = useRef(null);
  const { avisos } = prefsStore.use(); // avisos com explicação (Configurações → Aparência)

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
      <Split
        bottom={
          <>
            {editLink}
            {avisos && <MobilityNote />}
            {avisos && <CardioNote />}
          </>
        }
      >
        <section className="card rest summary">
          <span className="rest-icon"><Moon size={30} /></span>
          <h2>Dia de descanso</h2>
          {w.msg && <p>{w.msg}</p>}
        </section>
      </Split>
    );
  }

  const secoes = sectionsProgress(w.secoes, day.treino.ex);
  const total = secoes.reduce((t, s) => t + s.meta, 0);
  const marked = secoes.reduce((t, s) => t + Math.min(s.feitos, s.meta), 0);
  // Completo = blocos completos + mobilidade + cardio registrado (ver workoutStatus)
  const st = workoutStatus(w, day.treino, cur);
  const feito = st.completo;
  // Segmentos: mobilidade, um por exercício que conta e o cardio
  const segs = st.exige ? [st.mob, ...Array.from({ length: total }, (_, i) => i < marked), st.cardio] : Array.from({ length: total }, (_, i) => i < marked);
  const setEx = (id, v) =>
    update((d) => {
      d.treino.ex[id] = v;
      d.treino.feito = total > 0 && blocosCompletos(w.secoes, d.treino);
    });
  const irParaCardio = () => {
    cardioRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    cardioRef.current?.querySelector('button')?.focus({ preventScroll: true });
  };
  // Atalho: marca todos os exercícios e a mobilidade (sem exercícios, marca o treino). O cardio
  // precisa de tipo e tempo, então, se faltar, leva até ele.
  const concluir = () => {
    if (st.blocos && st.mob && !st.cardio) return irParaCardio();
    update((d) => {
      if (total > 0) for (const s of w.secoes) for (const e of s.exercicios) d.treino.ex[e.id] = true;
      d.treino.feito = total > 0 ? true : !d.treino.feito;
      if (st.exige) d.treino.mob = true;
    });
    if (st.exige && !st.cardio) setTimeout(irParaCardio, 150);
  };
  const salvarCardio = (c) => {
    const antes = day.treino.cardio;
    update((d) => { d.treino.cardio = c; });
    if (!c) avisar('Pronto. Cardio apagado.', { rotulo: 'Desfazer', fn: () => { update((d) => { d.treino.cardio = antes; }); avisar('Desfeito.'); } });
  };
  // Desmarca tudo do dia (exercícios, mobilidade e cardio), com "Desfazer"
  const algoMarcado = day.treino.feito || day.treino.mob || !!day.treino.cardio || Object.values(day.treino.ex).some(Boolean);
  const zerar = () => {
    const antes = structuredClone(day.treino);
    update((d) => { d.treino = { ...d.treino, feito: false, mob: false, cardio: null, ex: {} }; });
    avisar('Pronto. Treino do dia zerado.', { rotulo: 'Desfazer', fn: () => { update((d) => { d.treino = antes; }); avisar('Desfeito.'); } });
  };
  const rotulo = feito
    ? 'Treino concluído'
    : st.blocos && st.mob && !st.cardio
      ? 'Registrar o cardio'
      : 'Marcar treino como feito';

  // No computador: blocos na coluna principal; progresso, editar e avisos na coluna ao lado
  return (
    <>
      <Split
        top={
          <>
      <section className={'card hero summary' + (feito ? ' done' : '')}>
        <h2 className="w-title">{w.titulo}</h2>
        {w.sub && <p className="w-sub">{w.sub}</p>}

        {/* Um segmento por exercício que conta: dá para ver o treino "enchendo" */}
        <div className="progress">
          <div className="segs" aria-hidden="true" style={{ '--n': Math.max(segs.length, 1) }}>
            {segs.map((on, i) => <i key={i} className={on ? 'on' : ''} />)}
          </div>
          <div className="progress-text">
            <span>{marked} de {total} exercícios</span>
            {st.faltam.length > 0 && <span>falta {st.faltam.join(' e ')}</span>}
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
          {rotulo}
        </button>
      </section>
      {editLink}
          </>
        }
        bottom={
          <>
            {avisos && <MobilityNote />}
            {avisos && <CardioNote />}
          </>
        }
      >

      {/* Em todo dia de treino, antes dos blocos: a mobilidade/aquecimento */}
      <section className={'card block-sec mob' + (day.treino.mob ? ' done' : '')}>
        <div className="sec-head">
          <span className="sec-num" aria-hidden="true">00</span>
          <h3 className="sec-title">Mobilidade / aquecimento</h3>
          {day.treino.mob ? (
            <span className="sec-count ok"><CheckIcon size={14} /> feita</span>
          ) : (
            st.exige && <span className="sec-count">obrigatória</span>
          )}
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

      <CardioSection
        num={secoes.length + 1}
        cardio={day.treino.cardio}
        exige={st.exige}
        onSave={salvarCardio}
        sectionRef={cardioRef}
      />

      {algoMarcado && (
        <div className="reset-day">
          <button type="button" className="link-btn" onClick={zerar}>Desmarcar tudo e zerar o treino do dia</button>
        </div>
      )}
      </Split>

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
