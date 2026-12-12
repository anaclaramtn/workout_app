import { useState } from 'react';
import { DOW } from '../../../core/dates.js';
import { fold, uid } from '../../../core/text.js';
import { Chip } from '../../../ui/controls.jsx';
import { AddButton, EdSection, EditorBar, NumberField, RowActions, TextField } from '../../../ui/form.jsx';
import { Copy, Moon, Pencil, Plus, Search } from '../../../ui/icons.jsx';
import { DataCard } from '../../../app/DataCard.jsx';
import { updateDay, workoutStore } from '../store.js';
import { ExerciseSearch } from './ExerciseSearch.jsx';

const WEEK = [1, 2, 3, 4, 5, 6, 0]; // segunda primeiro

/** #treino/editar e #treino/editar/<dia da semana, 0 = domingo> */
export default function WorkoutEditor({ dow }) {
  const w = workoutStore.use();
  const n = Number(dow);
  if (dow != null && n >= 0 && n <= 6) return <DayEditor w={w} dow={n} />;
  return <Overview w={w} />;
}

/* ---------- Visão geral ---------- */

function Overview({ w }) {
  const set = (fn) => workoutStore.update(fn);
  return (
    <>
      <EditorBar back="#treino" title="Editar treino" sub="A semana inteira" />

      <EdSection>
        <div className="ed-grid">
          <TextField label="Nome do plano" value={w.nome} onChange={(v) => set((x) => { x.nome = v; })} />
          <TextField label="Mensagem nos dias de descanso" value={w.descanso} onChange={(v) => set((x) => { x.descanso = v; })} />
        </div>
      </EdSection>

      <EdSection title="Dias da semana" hint="Toque num dia para mudar exercícios, séries e seções.">
        <div className="ed-list">
          {WEEK.map((i) => {
            const d = w.dias[i];
            const count = d ? d.secoes.reduce((t, s) => t + s.exercicios.length, 0) : 0;
            return (
              <div className="ed-item" key={i}>
                <a className="ed-open" href={'#treino/editar/' + i}>
                  <span className="m-icon sm">{d ? <b>{DOW[i].slice(0, 3)}</b> : <Moon size={18} />}</span>
                  <span className="m-title">
                    <b>{DOW[i]}</b>
                    <span className="m-sub">{d ? `${d.titulo || 'Treino'} · ${count} exercícios` : 'Descanso'}</span>
                  </span>
                  <Pencil size={16} />
                </a>
              </div>
            );
          })}
        </div>
      </EdSection>

      <DataCard store={workoutStore} nome="a ficha de treino" origem="assets/workout" />
    </>
  );
}

/* ---------- Um dia ---------- */

function DayEditor({ w, dow }) {
  const day = w.dias[dow];
  const set = (fn) => updateDay(dow, fn);
  const [busca, setBusca] = useState(null); // id da seção recebendo o exercício

  const setRest = (rest) => {
    if (rest) {
      if (day?.secoes.some((s) => s.exercicios.length) && !window.confirm(`Transformar ${DOW[dow]} em descanso? Os exercícios deste dia serão apagados.`)) return;
      workoutStore.update((x) => { x.dias[dow] = null; });
    } else {
      workoutStore.update((x) => { x.dias[dow] = { titulo: 'Treino', sub: '', secoes: [] }; });
    }
  };

  const copyFrom = (from) => {
    const src = w.dias[from];
    if (!src) return;
    if (day.secoes.length && !window.confirm(`Substituir o treino de ${DOW[dow]} pelo de ${DOW[from]}?`)) return;
    workoutStore.update((x) => {
      x.dias[dow] = {
        ...structuredClone(src),
        secoes: src.secoes.map((s) => ({ ...structuredClone(s), id: uid('s'), exercicios: s.exercicios.map((e) => ({ ...structuredClone(e), id: uid('e') })) })),
      };
    });
  };

  const setSec = (id, fn) => set((d) => fn(d.secoes.find((s) => s.id === id)));

  /** Copia a seção para os outros dias de treino (troca a seção de mesmo nome ou adiciona). */
  const spread = (sec) => {
    const outros = WEEK.filter((i) => i !== dow && w.dias[i]);
    if (!outros.length) return;
    if (!window.confirm(`Copiar "${sec.titulo}" para ${outros.map((i) => DOW[i]).join(', ')}? Onde já existir uma seção com esse nome, ela será substituída.`)) return;
    workoutStore.update((x) => {
      for (const i of outros) {
        const d = x.dias[i];
        const alvo = d.secoes.find((s) => fold(s.titulo) === fold(sec.titulo));
        // Mantém o id de exercícios que já existiam lá, para não perder o que foi marcado
        const exercicios = sec.exercicios.map((e) => ({
          ...structuredClone(e),
          id: alvo?.exercicios.find((a) => fold(a.nome) === fold(e.nome))?.id || uid('e'),
        }));
        if (alvo) Object.assign(alvo, { minimo: sec.minimo, exercicios });
        else d.secoes.splice(Math.min(day.secoes.indexOf(sec), d.secoes.length), 0, { id: uid('s'), titulo: sec.titulo, minimo: sec.minimo, exercicios });
      }
    });
  };

  return (
    <>
      <EditorBar back="#treino/editar" title={DOW[dow]} sub={day ? day.titulo : 'Descanso'} />

      <EdSection>
        <div className="chips">
          <Chip pressed={!!day} onClick={() => !day && setRest(false)}>Dia de treino</Chip>
          <Chip pressed={!day} onClick={() => day && setRest(true)}>Descanso</Chip>
        </div>
        {day && (
          <>
            <div className="ed-grid">
              <TextField label="Título" value={day.titulo} onChange={(v) => set((d) => { d.titulo = v; })} placeholder="Ex.: Inferiores" />
              <TextField label="Subtítulo" value={day.sub} onChange={(v) => set((d) => { d.sub = v; })} placeholder="Ex.: Foco quadríceps" />
            </div>
            <div className="f">
              <label htmlFor="copy-from">Copiar o treino de outro dia</label>
              <select id="copy-from" className="ed-select" value="" onChange={(e) => e.target.value && copyFrom(Number(e.target.value))}>
                <option value="">Escolha um dia…</option>
                {WEEK.filter((i) => i !== dow && w.dias[i]).map((i) => (
                  <option key={i} value={i}>{DOW[i]} · {w.dias[i].titulo}</option>
                ))}
              </select>
            </div>
          </>
        )}
      </EdSection>

      {day?.secoes.map((s, si) => (
        <EdSection
          key={s.id}
          title={s.titulo || 'Seção'}
          actions={
            <RowActions
              list={day.secoes}
              index={si}
              onChange={(list) => set((d) => { d.secoes = list; })}
              confirmDelete={`Apagar a seção "${s.titulo}" e os exercícios dela?`}
            />
          }
        >
          <div className="ed-grid">
            <TextField label="Nome da seção" className="wide" value={s.titulo} onChange={(v) => setSec(s.id, (x) => { x.titulo = v; })} />
            <NumberField
              label="Completa com"
              value={s.minimo}
              onChange={(v) => setSec(s.id, (x) => { x.minimo = v; })}
              placeholder="todos"
              suffix="exercícios"
            />
          </div>

          <div className="ed-items">
            {s.exercicios.map((e, ei) => {
              const setEx = (fn) => setSec(s.id, (x) => fn(x.exercicios.find((y) => y.id === e.id)));
              return (
                <div className="ed-ex" key={e.id}>
                  <div className="ed-ex-head">
                    {e.wger?.imagens?.[0] && <img className="ed-thumb" src={e.wger.imagens[0]} alt="" />}
                    <TextField className="grow" value={e.nome} aria-label="Nome do exercício" placeholder="Nome do exercício" onChange={(v) => setEx((x) => { x.nome = v; })} />
                  </div>
                  <div className="ed-grid">
                    <TextField label="Séries" value={e.series} placeholder="Ex.: 3x12" onChange={(v) => setEx((x) => { x.series = v; })} />
                    <TextField label="Observação" value={e.obs} placeholder="Ex.: carga moderada" onChange={(v) => setEx((x) => { x.obs = v; })} />
                  </div>
                  <div className="ed-ex-foot">
                    <label className="ed-check">
                      <input type="checkbox" checked={!!e.principal} onChange={(ev) => setEx((x) => { x.principal = ev.target.checked; })} />
                      Principal
                    </label>
                    <RowActions list={s.exercicios} index={ei} onChange={(list) => setSec(s.id, (x) => { x.exercicios = list; })} />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="ed-actions">
            <AddButton icon={<Search size={18} />} onClick={() => setBusca(s.id)}>Buscar exercício</AddButton>
            <AddButton
              icon={<Plus size={18} />}
              onClick={() => setSec(s.id, (x) => { x.exercicios.push({ id: uid('e'), nome: '', series: '', obs: '', principal: false }); })}
            >
              Exercício manual
            </AddButton>
            {WEEK.some((i) => i !== dow && w.dias[i]) && (
              <AddButton icon={<Copy size={18} />} onClick={() => spread(s)}>Copiar para os outros dias</AddButton>
            )}
          </div>
        </EdSection>
      ))}

      {day && (
        <div className="ed-actions center">
          <AddButton
            icon={<Plus size={18} />}
            onClick={() => set((d) => { d.secoes.push({ id: uid('s'), titulo: 'Nova seção', minimo: null, exercicios: [] }); })}
          >
            Nova seção
          </AddButton>
        </div>
      )}

      {busca && (
        <ExerciseSearch
          onPick={(ex) => setSec(busca, (x) => { x.exercicios.push(ex); })}
          onClose={() => setBusca(null)}
        />
      )}
    </>
  );
}
