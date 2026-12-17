import { useState } from 'react';
import { DOW, MESES, pad, parse, today, ymd } from '../../core/dates.js';
import { EdSection, EditorBar } from '../../ui/form.jsx';
import { ChevronLeft, ChevronRight, Download } from '../../ui/icons.jsx';
import { calendarPNG, shareOrDownload } from './exportImage.js';
import { pendencias, progress } from '../day/dayLog.js';
import { useMedia } from '../../core/useMedia.js';
import { Split } from '../../ui/Split.jsx';

const HEAD = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D']; // segunda primeiro

/** Dias do mês em semanas de segunda a domingo (null = espaço antes do dia 1 ou depois do último). */
function monthGrid(y, m) {
  const first = new Date(y, m, 1);
  const n = new Date(y, m + 1, 0).getDate();
  const cells = Array((first.getDay() + 6) % 7).fill(null);
  for (let d = 1; d <= n; d++) cells.push(ymd(new Date(y, m, d)));
  while (cells.length % 7) cells.push(null);
  return cells;
}

/** Com mouse: a lista aparece ao passar por cima do dia. No toque: o dia é escolhido e a lista fica abaixo. */
const COM_MOUSE = '(hover: hover) and (pointer: fine)';

/** O que ficou de fora num dia: título com data e %, e a lista (ou "Tudo feito"). */
function DayInfo({ d, p, hoje }) {
  const dt = parse(d);
  const { faltam } = pendencias(d);
  return (
    <>
      <p className="cal-tip-title">
        {DOW[dt.getDay()]}, {pad(dt.getDate())}/{pad(dt.getMonth() + 1)} <span>· {p}%</span>
      </p>
      {faltam.length === 0 ? (
        <p className="cal-tip-ok">Tudo feito</p>
      ) : p === 0 && !hoje ? (
        <p className="cal-tip-sub">Nada marcado</p>
      ) : (
        <>
          <p className="cal-tip-sub">{hoje ? 'Ainda falta' : 'Ficou faltando'}</p>
          <ul>
            {faltam.map((x) => <li key={x}>{x}</li>)}
          </ul>
        </>
      )}
    </>
  );
}

/** #config/calendario: o mês inteiro, cada dia pintado conforme o quanto foi cumprido. */
export default function CalendarPage({ setCur }) {
  const t = today();
  const [mes, setMes] = useState(() => {
    const d = parse(t);
    return { y: d.getFullYear(), m: d.getMonth() };
  });
  const move = (k) =>
    setMes(({ y, m }) => {
      const d = new Date(y, m + k, 1);
      return { y: d.getFullYear(), m: d.getMonth() };
    });

  const cells = monthGrid(mes.y, mes.m);
  const passados = cells.filter((d) => d && d <= t).map((d) => ({ d, p: progress(d) }));
  const completos = passados.filter((x) => x.p === 100).length;
  const parciais = passados.filter((x) => x.p > 0 && x.p < 100).length;
  const media = passados.length ? Math.round(passados.reduce((s, x) => s + x.p, 0) / passados.length) : 0;
  const pOf = Object.fromEntries(passados.map((x) => [x.d, x.p]));
  const isThisMonth = parse(t).getFullYear() === mes.y && parse(t).getMonth() === mes.m;

  const [salvando, setSalvando] = useState(false);
  const exportar = async () => {
    setSalvando(true);
    try {
      const blob = await calendarPNG({ y: mes.y, m: mes.m, cells, pOf, hoje: t, stats: { completos, parciais, media } });
      await shareOrDownload(blob, `everyday-${MESES[mes.m]}-${mes.y}.png`);
    } finally {
      setSalvando(false);
    }
  };

  const mouse = useMedia(COM_MOUSE);
  const [sel, setSel] = useState(t); // no toque: dia escolhido, com a lista abaixo do mês
  const selNoMes = sel && cells.includes(sel) ? sel : null;

  const open = (d) => {
    setCur(d);
    location.hash = 'dieta';
  };

  const resumo = (
      <EdSection title="Resumo do mês">
        <dl className="cal-stats">
          <div>
            <dd>{completos}</dd>
            <dt>{completos === 1 ? 'dia completo' : 'dias completos'}</dt>
          </div>
          <div>
            <dd>{parciais}</dd>
            <dt>{parciais === 1 ? 'dia em parte' : 'dias em parte'}</dt>
          </div>
          <div>
            <dd>{media}%</dd>
            <dt>média dos dias</dt>
          </div>
        </dl>
        <p className="sec-hint">
          O preenchimento de cada dia conta as refeições marcadas como feitas, os contadores e o treino (quando há treino
          no dia), pela ficha atual. O treino só conta como completo com os exercícios, a mobilidade e o cardio registrado.
        </p>
      </EdSection>
  );

  return (
    <>
      <EditorBar back="#config" title="Calendário" sub="Como foi cada dia" semVoltarNoPc />

      {/* No computador: o mês à esquerda e o resumo na coluna ao lado, como na tela inicial */}
      <Split bottom={resumo}>
      <EdSection>
        <div className="cal-nav">
          <button type="button" className="sq-btn" aria-label="Mês anterior" onClick={() => move(-1)}>
            <ChevronLeft size={20} />
          </button>
          <h3 className="cal-title">
            {MESES[mes.m]} <span>{mes.y}</span>
          </h3>
          <button type="button" className="sq-btn" aria-label="Próximo mês" onClick={() => move(1)} disabled={isThisMonth}>
            <ChevronRight size={20} />
          </button>
        </div>

        <div className="cal-grid" role="grid" aria-label={`${MESES[mes.m]} de ${mes.y}`}>
          {HEAD.map((h, i) => (
            <span key={i} className="cal-head" aria-hidden="true">{h}</span>
          ))}
          {cells.map((d, i) => {
            if (!d) return <span key={i} className="cal-blank" />;
            const dt = parse(d);
            const futuro = d > t;
            const p = pOf[d] ?? 0;
            const cls = 'day cal-day' + (d === t ? ' today' : '') + (p === 100 ? ' full' : '') + (futuro ? ' future' : '') + (!mouse && d === selNoMes ? ' sel' : '');
            const col = i % 7;
            return (
              <div key={d} className={'cal-cell' + (col < 2 ? ' left' : col > 4 ? ' right' : '')}>
                <button
                  type="button"
                  className={cls}
                  style={{ '--p': p }}
                  disabled={futuro}
                  aria-label={`${DOW[dt.getDay()]} ${pad(dt.getDate())}/${pad(dt.getMonth() + 1)}${futuro ? '' : `, ${p}% concluído`}`}
                  aria-pressed={!mouse ? d === selNoMes : undefined}
                  onClick={() => (mouse ? open(d) : setSel(d))}
                >
                  <span className="num">{dt.getDate()}</span>
                </button>
                {mouse && !futuro && (
                  <div className="cal-tip" role="tooltip">
                    <DayInfo d={d} p={p} hoje={d === t} />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="cal-legend" aria-hidden="true">
          <span><i className="lg full" /> Completo</span>
          <span><i className="lg half" /> Em parte</span>
          <span><i className="lg none" /> Nada marcado</span>
        </div>
        {!mouse && selNoMes && (
          <div className="cal-detail" aria-live="polite">
            <DayInfo d={selNoMes} p={pOf[selNoMes] ?? 0} hoje={selNoMes === t} />
            <button type="button" className="edit-link" onClick={() => open(selNoMes)}>Abrir este dia</button>
          </div>
        )}
        <p className="sec-hint">
          {mouse ? 'Passe o mouse num dia para ver o que faltou; clique para abrir.' : 'Toque num dia para ver o que faltou nele.'}
        </p>
        <button type="button" className="cal-export" onClick={exportar} disabled={salvando}>
          <Download size={17} /> {salvando ? 'Gerando imagem…' : 'Baixar PNG'}
        </button>
      </EdSection>

      </Split>
    </>
  );
}
