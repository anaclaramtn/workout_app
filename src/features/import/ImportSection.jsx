import { useRef, useState } from 'react';
import { EdSection } from '../../ui/form.jsx';
import { Sheet } from '../../ui/Sheet.jsx';
import { Copy, Download, Info, Upload } from '../../ui/icons.jsx';
import { dietStore } from '../diet/store.js';
import { baseKcal, fruitCounter, normalizeDiet, optionKcal } from '../diet/model.js';
import { workoutStore } from '../workout/store.js';
import { normalizeWorkout } from '../workout/model.js';
import { copyTemplate, downloadTemplate } from './template.js';
import { DAY_NAMES, fillKcal, parsePlan } from './plan.js';

const fmt = (n) => Math.round(n).toLocaleString('pt-BR');

/** Configurações: montar a dieta e o treino a partir de um modelo preenchido por uma IA. */
export function ImportSection() {
  const [info, setInfo] = useState(false);
  const [copied, setCopied] = useState(null); // true | false (não deu) | null
  const [open, setOpen] = useState(false);

  const copy = async () => {
    const ok = await copyTemplate();
    setCopied(ok);
    if (!ok) downloadTemplate();
    setTimeout(() => setCopied(null), 2500);
  };

  return (
    <EdSection
      title="Montar com IA"
      actions={
        <button
          type="button"
          className="info-btn sec-info"
          aria-label="Como funciona, passo a passo"
          aria-expanded={info}
          onClick={() => setInfo((v) => !v)}
        >
          <Info size={18} />
        </button>
      }
    >
      <p className="ed-status">
        Escreva o que você come e o seu treino do seu jeito, peça para uma IA passar para o modelo e importe aqui.
      </p>
      {info && (
        <ol className="info-panel steps">
          <li>Toque em <b>Copiar modelo</b> (ou <b>Baixar modelo</b>, para ter o arquivo).</li>
          <li>
            Abra uma IA (ChatGPT, Claude, Gemini…) e cole o modelo. Logo abaixo, cole a sua lista: o que você come em
            cada refeição e o que faz em cada dia de treino, do jeito que estiver escrito.
          </li>
          <li>Peça: <i>“preencha o modelo com a minha lista”</i>.</li>
          <li>Copie a resposta da IA, volte aqui e toque em <b>Importar</b>. Cole o texto (ou escolha o arquivo).</li>
          <li>
            Confira a prévia. Alimentos que vieram sem calorias são procurados na Tabela TACO; os que não forem
            encontrados ficam sem valor, para você completar em Editar dieta.
          </li>
          <li>
            Toque em <b>Substituir</b>. A dieta e o treino atuais são trocados pelos do texto (só a parte que veio
            nele). Se quiser guardar os atuais, salve um backup antes.
          </li>
        </ol>
      )}
      <div className="ed-actions">
        <button type="button" className="add-btn" onClick={copy}>
          <Copy size={18} /> {copied ? 'Modelo copiado' : 'Copiar modelo'}
        </button>
        <button type="button" className="add-btn" onClick={downloadTemplate}>
          <Download size={18} /> Baixar modelo
        </button>
        <button type="button" className="add-btn" onClick={() => setOpen(true)}>
          <Upload size={18} /> Importar
        </button>
      </div>
      {copied === false && <p className="sec-hint">Não deu para copiar aqui, então o modelo foi baixado como arquivo.</p>}
      {open && <ImportSheet onClose={() => setOpen(false)} />}
    </EdSection>
  );
}

function ImportSheet({ onClose }) {
  const [text, setText] = useState('');
  const [plan, setPlan] = useState(null);
  const [busy, setBusy] = useState(false);
  const file = useRef(null);

  const read = async (t) => {
    setBusy(true);
    const p = parsePlan(t);
    const { taco, semKcal } = await fillKcal(p.meals);
    setPlan({ ...p, taco, semKcal });
    setBusy(false);
  };

  const onFile = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    const t = await f.text();
    setText(t);
    read(t);
  };

  const apply = (close) => {
    if (plan.meals) {
      const atual = dietStore.get();
      const contadores = atual.refeicoes.filter((m) => m.tipo === 'contador');
      dietStore.update(() =>
        normalizeDiet({
          v: atual.v, metaKcal: plan.meta || atual.metaKcal, nota: atual.nota,
          refeicoes: [...plan.meals, ...(contadores.length ? contadores : [fruitCounter()])],
        }),
      );
    }
    if (plan.days) {
      const atual = workoutStore.get();
      workoutStore.update(() => normalizeWorkout({ ...atual, dias: plan.days }));
    }
    close();
    location.hash = plan.meals ? '#dieta' : '#treino';
  };

  const nada = plan && !plan.meals && !plan.days;

  return (
    <Sheet title="Importar dieta e treino" sub={plan ? 'Confira antes de substituir' : 'Cole a resposta da IA'} onClose={onClose}>
      {(close) =>
        !plan ? (
          <div className="import-paste">
            <label className="field-label sub" htmlFor="import-text">Texto do modelo preenchido</label>
            <textarea
              id="import-text"
              className="import-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={'# Refeição: Café da manhã\n- 2 ovos mexidos | 150\n…'}
              rows={10}
            />
            <button type="button" className="cta" disabled={!text.trim() || busy} onClick={() => read(text)}>
              {busy ? 'Procurando calorias…' : 'Ver prévia'}
            </button>
            <button type="button" className="manual-btn" onClick={() => file.current?.click()}>
              Ou escolher um arquivo .txt
            </button>
            <input ref={file} type="file" accept=".txt,.md,text/plain" hidden onChange={onFile} />
          </div>
        ) : (
          <div className="import-preview">
            {nada && (
              <p className="import-empty">
                Não achei refeições nem treinos no texto. Confira se ele tem linhas como “# Refeição: Almoço” ou
                “# Treino: Segunda — Inferiores”.
              </p>
            )}
            {plan.meals && (
              <>
                <h3 className="imp-h">Dieta <span>substitui a atual</span></h3>
                {plan.meta && <p className="imp-meta">Meta: {fmt(plan.meta)} kcal por dia</p>}
                <ul className="imp-list">
                  {plan.meals.map((m) => {
                    const b = baseKcal(m);
                    const ks = m.opcoes.map(optionKcal);
                    const min = b + (ks.length ? Math.min(...ks) : 0);
                    const max = b + (ks.length ? Math.max(...ks) : 0);
                    const n = m.base.length + m.opcoes.reduce((t, o) => t + o.itens.length, 0);
                    return (
                      <li key={m.id}>
                        <b>{m.titulo}</b>
                        <span>
                          {n} {n === 1 ? 'alimento' : 'alimentos'}
                          {m.opcoes.length > 0 && ` · ${m.opcoes.length} opções`}
                          {m.marcar.length > 1 && ` · ${m.marcar.length - 1} ${m.marcar.length === 2 ? 'extra' : 'extras'}`}
                        </span>
                        <em>{min === max ? fmt(min) : `${fmt(min)}–${fmt(max)}`} kcal</em>
                      </li>
                    );
                  })}
                </ul>
                {plan.taco.length > 0 && (
                  <details className="imp-details">
                    <summary>{plan.taco.length} {plan.taco.length === 1 ? 'alimento teve' : 'alimentos tiveram'} as calorias buscadas na TACO</summary>
                    <ul>
                      {plan.taco.map((t, i) => (
                        <li key={i}>{t.texto} → <i>{t.nome}</i> · {fmt(t.kcal)} kcal</li>
                      ))}
                    </ul>
                  </details>
                )}
                {plan.semKcal.length > 0 && (
                  <div className="imp-warn">
                    <p>Sem calorias (complete depois em Editar dieta):</p>
                    <ul>{plan.semKcal.map((t, i) => <li key={i}>{t}</li>)}</ul>
                  </div>
                )}
              </>
            )}
            {plan.days && (
              <>
                <h3 className="imp-h">Treino <span>substitui o atual</span></h3>
                <ul className="imp-list">
                  {DAY_NAMES.map((nome, d) => {
                    const w = plan.days[d];
                    const n = w ? w.secoes.reduce((t, s) => t + s.exercicios.length, 0) : 0;
                    return (
                      <li key={d} className={w ? '' : 'imp-rest'}>
                        <b>{nome}</b>
                        <span>{w ? w.titulo : 'Descanso'}</span>
                        <em>{w ? `${n} ${n === 1 ? 'exercício' : 'exercícios'}` : ''}</em>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
            {plan.avisos.length > 0 && (
              <details className="imp-details">
                <summary>{plan.avisos.length} {plan.avisos.length === 1 ? 'linha não foi entendida' : 'linhas não foram entendidas'}</summary>
                <ul>{plan.avisos.map((a, i) => <li key={i}>{a}</li>)}</ul>
              </details>
            )}
            {!nada && (
              <button type="button" className="cta" onClick={() => apply(close)}>
                Substituir {plan.meals && plan.days ? 'dieta e treino' : plan.meals ? 'a dieta' : 'o treino'}
              </button>
            )}
            <button type="button" className="manual-btn" onClick={() => setPlan(null)}>Voltar e editar o texto</button>
          </div>
        )
      }
    </Sheet>
  );
}
