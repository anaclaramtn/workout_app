import { comDesfazer } from '../../ui/feedback.jsx';
import { useRef, useState } from 'react';
import { EdSection } from '../../ui/form.jsx';
import { Sheet } from '../../ui/Sheet.jsx';
import { Copy, Download, Info, Upload } from '../../ui/icons.jsx';
import { dietStore } from '../diet/store.js';
import { baseKcal, fruitCounter, mealTargets, normalizeDiet, optionKcal } from '../diet/model.js';
import { workoutStore } from '../workout/store.js';
import { normalizeWorkout } from '../workout/model.js';
import { buildTemplate, copyTemplate, downloadTemplate } from './template.js';
import { calcular, perfilStore } from '../calories/calories.js';
import { margens } from '../diet/model.js';
import { DAY_NAMES, fillKcal, parsePlan } from './plan.js';

const fmt = (n) => Math.round(n).toLocaleString('pt-BR');

/** Configurações: montar a dieta e o treino a partir de um modelo preenchido por uma IA. */
export function ImportSection() {
  const perfil = perfilStore.use();
  const calc = calcular(perfil); // o modelo leva a meta do dia: sem o cálculo, não sai
  const [info, setInfo] = useState(false);
  const [copied, setCopied] = useState(null); // true | false (não deu) | null
  const [open, setOpen] = useState(false);

  const copy = async () => {
    const text = buildTemplate(calc);
    const ok = await copyTemplate(text);
    setCopied(ok);
    if (!ok) downloadTemplate(text);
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
          <li>
            Calcule as suas <b>Calorias do dia</b> (logo acima). O modelo leva essa meta para a IA montar a dieta dentro
            dela; salada e frutas não contam.
          </li>
          <li>Toque em <b>Copiar modelo</b> (ou <b>Baixar modelo</b>, para ter o arquivo).</li>
          <li>
            Abra uma IA (ChatGPT, Claude, Gemini…) e cole o modelo. Logo abaixo, escreva do seu jeito o que você costuma
            comer em cada refeição e como é o seu treino. Pode ser lista ou texto, ex.: <i>“no café como pão com ovo ou
            tapioca, às vezes cuscuz”</i>. O que varia vira opções da refeição.
          </li>
          <li>
            Peça: <i>“preencha o modelo”</i>. A IA monta as opções, calcula as porções, ajusta o que não couber na meta
            (ex.: fast-food todo dia, porções grandes) e explica cada mudança e suposição no começo da resposta.
          </li>
          <li>Copie a resposta da IA, volte aqui e toque em <b>Importar</b>. Cole o texto (ou escolha o arquivo).</li>
          <li>
            Confira a prévia: o que a IA mudou e por quê, e se o dia fica dentro da meta. Alimentos que vieram sem calorias são procurados na Tabela TACO; os que não forem
            encontrados ficam sem valor, para você completar em Editar dieta.
          </li>
          <li>
            Toque em <b>Substituir</b>. A dieta e o treino atuais são trocados pelos do texto (só a parte que veio
            nele). Logo depois aparece a opção de desfazer.
          </li>
        </ol>
      )}
      {!calc && (
        <p className="imp-lock">
          Para gerar o modelo, primeiro calcule as suas calorias do dia: a meta vai junto para a IA.{' '}
          <a className="link-btn" href="#config/calorias">Calcular agora</a>
        </p>
      )}
      <div className="ed-actions">
        {calc && (
          <>
            <button type="button" className="add-btn" onClick={copy}>
              <Copy size={18} /> {copied ? 'Modelo copiado' : 'Copiar modelo'}
            </button>
            <button type="button" className="add-btn" onClick={() => downloadTemplate(buildTemplate(calc))}>
              <Download size={18} /> Baixar modelo
            </button>
          </>
        )}
        <button type="button" className="add-btn" onClick={() => setOpen(true)}>
          <Upload size={18} /> Importar
        </button>
      </div>
      {calc && <p className="sec-hint">O modelo vai com a meta de {fmt(calc.meta)} kcal por dia.</p>}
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

  const apply = (close) => comDesfazer(
    plan.meals && plan.days ? 'Pronto. Dieta e treino trocados.' : plan.meals ? 'Pronto. Dieta trocada.' : 'Pronto. Treino trocado.',
    [dietStore.key, workoutStore.key],
    () => applyNow(close),
  );
  const applyNow = (close) => {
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

  const linhas = plan ? plan.avisos.filter((a) => a.startsWith('Linha ')) : [];
  const alertas = plan ? plan.avisos.filter((a) => !a.startsWith('Linha ')) : [];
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
            {/* Avisos sobre o texto todo (cortado, refeição repetida) ficam à vista; linhas soltas, recolhidas */}
            {alertas.length > 0 && (
              <ul className="kcal-warn imp-alerts" role="alert">{alertas.map((a, i) => <li key={i}>{a}</li>)}</ul>
            )}
            {plan.ajustes.length > 0 && (
              <div className="imp-ajustes">
                <p>O que a IA mudou na sua lista</p>
                <ul>{plan.ajustes.map((a, i) => <li key={i}>{a}</li>)}</ul>
              </div>
            )}
            {plan.meals && (
              <>
                <h3 className="imp-h">Dieta <span>substitui a atual</span></h3>
                <DayTotal meals={plan.meals} meta={plan.meta || dietStore.get().metaKcal} />
                <ul className="imp-list">
                  {plan.meals.map((m, _i, todas) => {
                    const alvo = mealTargets({ metaKcal: plan.meta || dietStore.get().metaKcal, refeicoes: todas })[m.id];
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
                          {m.opcoes.length > 0 && ` · ${m.opcoes.length} ${m.opcoes.length === 1 ? 'opção' : 'opções'}`}
                          {m.marcar.length > 1 && ` · ${m.marcar.length - 1} ${m.marcar.length === 2 ? 'extra' : 'extras'}`}
                          {alvo?.kcal > 0 && ` · ideal ~${fmt(alvo.kcal)}${alvo.auto ? '' : ' (da IA)'}`}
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
            {linhas.length > 0 && (
              <details className="imp-details">
                <summary>{linhas.length} {linhas.length === 1 ? 'linha não foi entendida' : 'linhas não foram entendidas'}</summary>
                <ul>{linhas.map((a, i) => <li key={i}>{a}</li>)}</ul>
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

/** Total do dia (menor e maior combinação de opções) comparado com a meta e a margem. */
function DayTotal({ meals, meta }) {
  let min = 0;
  let max = 0;
  for (const m of meals) {
    const ks = m.opcoes.map(optionKcal);
    min += baseKcal(m) + (ks.length ? Math.min(...ks) : 0);
    max += baseKcal(m) + (ks.length ? Math.max(...ks) : 0);
  }
  const { ok: margem } = margens(meta);
  const dentro = (k) => Math.abs(k - meta) <= margem;
  const ok = dentro(min) && dentro(max);
  return (
    <p className={'imp-total' + (ok ? ' ok' : ' warn')}>
      Dia: {min === max ? fmt(min) : `${fmt(min)} a ${fmt(max)}`} kcal · meta {fmt(meta)} kcal
      <span>
        {ok
          ? 'dentro da meta'
          : max > meta + margem
            ? 'passa da meta em alguma combinação; ajuste depois em Editar dieta'
            : 'abaixo da meta em alguma combinação; confira os alimentos sem calorias'}
      </span>
    </p>
  );
}
