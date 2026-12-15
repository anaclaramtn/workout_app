import { comDesfazer, confirmar } from '../../../ui/feedback.jsx';
import { useState } from 'react';
import { DOW } from '../../../core/dates.js';
import { fold, uid } from '../../../core/text.js';
import { Chip } from '../../../ui/controls.jsx';
import { AddButton, EdSection, EditorBar, NumberField, RowActions, TextField } from '../../../ui/form.jsx';
import { ArrowDown, Copy, Moon, Pencil, Plus, Search } from '../../../ui/icons.jsx';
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

    </>
  );
}

/* ---------- Um dia ---------- */

function DayEditor({ w, dow }) {
  const day = w.dias[dow];
  const set = (fn) => updateDay(dow, fn);
  const [busca, setBusca] = useState(null); // id da seção recebendo o exercício
  const [open, setOpen] = useState(null); // exercício aberto para editar

  const setRest = async (rest) => {
    if (rest) {
      const temEx = day?.secoes.some((s) => s.exercicios.length);
      if (temEx && !(await confirmar({ titulo: `${DOW[dow]} vira descanso?`, texto: 'Os exercícios deste dia serão apagados. Logo depois dá para desfazer.', ok: 'Virar descanso', perigo: true }))) return;
      comDesfazer(`Pronto. ${DOW[dow]} agora é descanso.`, [workoutStore.key], () => workoutStore.update((x) => { x.dias[dow] = null; }));
    } else {
      workoutStore.update((x) => { x.dias[dow] = { titulo: 'Treino', sub: '', secoes: [] }; });
    }
  };

  const copyFrom = async (from) => {
    const src = w.dias[from];
    if (!src) return;
    if (day.secoes.length && !(await confirmar({ titulo: `Substituir o treino de ${DOW[dow]}?`, texto: `Ele fica igual ao de ${DOW[from]}. Logo depois dá para desfazer.`, ok: 'Substituir' }))) return;
    comDesfazer(`Pronto. ${DOW[dow]} copiou o treino de ${DOW[from]}.`, [workoutStore.key], () => workoutStore.update((x) => {
      x.dias[dow] = {
        ...structuredClone(src),
        secoes: src.secoes.map((s) => ({ ...structuredClone(s), id: uid('s'), exercicios: s.exercicios.map((e) => ({ ...structuredClone(e), id: uid('e') })) })),
      };
    }));
  };

  const setSec = (id, fn) => set((d) => fn(d.secoes.find((s) => s.id === id)));

  /** Copia a seção para os outros dias de treino (troca a seção de mesmo nome ou adiciona). */
  const spread = async (sec) => {
    const outros = WEEK.filter((i) => i !== dow && w.dias[i]);
    if (!outros.length) return;
    const nomes = outros.map((i) => DOW[i]).join(', ');
    if (!(await confirmar({ titulo: `Copiar "${sec.titulo}"?`, texto: `Vai para ${nomes}. Onde já existir uma seção com esse nome, ela será substituída. Logo depois dá para desfazer.`, ok: 'Copiar' }))) return;
    comDesfazer(`Pronto. "${sec.titulo}" copiada para ${nomes}.`, [workoutStore.key], () => workoutStore.update((x) => {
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
    }));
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
              apagado={`Pronto. Seção "${s.titulo}" apagada.`}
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

          <ExerciseList
            items={s.exercicios}
            open={open}
            setOpen={setOpen}
            onChange={(list) => setSec(s.id, (x) => { x.exercicios = list; })}
          />

          <div className="ed-actions">
            <AddButton icon={<Search size={18} />} onClick={() => setBusca(s.id)}>Buscar exercício</AddButton>
            <AddButton
              icon={<Plus size={18} />}
              onClick={() => {
                const id = uid('e');
                setSec(s.id, (x) => { x.exercicios.push({ id, nome: '', series: '', obs: '', principal: false }); });
                setOpen(id);
              }}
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

/* ---------- Exercícios: uma linha cada, abre ao tocar (como os alimentos no editor da dieta) ---------- */

function ExerciseList({ items, open, setOpen, onChange }) {
  const setEx = (id, fn) => onChange(items.map((e) => (e.id === id ? { ...e, ...fn(e) } : e)));
  const move = (i, d) => {
    const next = [...items];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };

  if (!items.length) return <p className="foods-empty">Nenhum exercício nesta seção ainda.</p>;
  return (
    <ul className="food-list">
      {items.map((e, i) => {
        const isOpen = open === e.id;
        const sub = [e.principal && 'Principal', e.obs].filter(Boolean).join(' · ');
        return (
          <li key={e.id} className={'food' + (isOpen ? ' open' : '')}>
            <button type="button" className="food-row" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : e.id)}>
              {e.wger?.imagens?.[0] && <img className="ed-thumb" src={e.wger.imagens[0]} alt="" />}
              <span className="food-main">
                <b>{e.nome || 'Exercício sem nome'}</b>
                {sub && <small>{sub}</small>}
              </span>
              {e.series && <span className="ex-series">{e.series}</span>}
              <ArrowDown size={18} className="food-chev" />
            </button>
            {isOpen && (
              <div className="food-edit">
                <TextField label="Exercício" value={e.nome} placeholder="Ex.: Agachamento livre" onChange={(v) => setEx(e.id, () => ({ nome: v }))} />
                <div className="ed-grid">
                  <TextField label="Séries" value={e.series} placeholder="Ex.: 3x12" onChange={(v) => setEx(e.id, () => ({ series: v }))} />
                  <TextField label="Observação" value={e.obs} placeholder="Opcional" onChange={(v) => setEx(e.id, () => ({ obs: v }))} />
                </div>
                <label className="ed-check">
                  <input type="checkbox" checked={!!e.principal} onChange={(ev) => setEx(e.id, () => ({ principal: ev.target.checked }))} />
                  Exercício principal do dia
                </label>
                <div className="food-actions">
                  <button type="button" className="link-btn" disabled={i === 0} onClick={() => move(i, -1)}>Subir</button>
                  <button type="button" className="link-btn" disabled={i === items.length - 1} onClick={() => move(i, 1)}>Descer</button>
                  <button
                    type="button"
                    className="link-btn danger"
                    onClick={() => { onChange(items.filter((x) => x.id !== e.id)); setOpen(null); }}
                  >
                    Remover
                  </button>
                </div>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
