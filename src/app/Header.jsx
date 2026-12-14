import { DOW, DOW_S, MESES, addDays, diffDays, parse, pad, today } from '../core/dates.js';
import { progress } from '../features/day/dayLog.js';
import { ChevronLeft, ChevronRight, Settings } from '../ui/icons.jsx';

/**
 * Topo como a página de um diário: dia da semana grande, data e a semana em colunas
 * que se enchem conforme o dia é cumprido. Nos editores e configurações (slim: texto
 * do aviso) mostra só o nome do app, porque a ficha vale para todos os dias.
 */
export function Header({ cur, setCur, slim }) {
  const t = today();
  const dd = diffDays(cur, t);
  const d = parse(cur);
  const rel =
    dd === 0 ? 'Hoje' : dd === -1 ? 'Ontem' : dd === 1 ? 'Amanhã' : dd < 0 ? `Há ${-dd} dias` : `Daqui a ${dd} dias`;
  let data = `${d.getDate()} de ${MESES[d.getMonth()]}`;
  if (d.getFullYear() !== new Date().getFullYear()) data += ` de ${d.getFullYear()}`;

  return (
    <header className={'top' + (slim ? ' slim' : '')}>
      <div className="wrap">
        <div className="top-row">
          <span className="brand">Everyday</span>
          <div className="top-actions">
            {slim && <span className="slim-note">{slim}</span>}
            {!slim && dd !== 0 && (
              <button type="button" className="today-btn" onClick={() => setCur(t)}>
                Ir para hoje
              </button>
            )}
            <a className="sq-btn" href="#config" aria-label="Configurações">
              <Settings size={20} />
            </a>
          </div>
        </div>

        {!slim && (
          <>
            <div className="dateline">
              <div className="date" aria-live="polite">
                <span className="date-rel">{rel}</span>
                <h1 className="date-main">{DOW[d.getDay()]}</h1>
                <span className="date-sub">{data}</span>
              </div>
              <div className="date-nav">
                <button type="button" className="sq-btn" aria-label="Dia anterior" onClick={() => setCur(addDays(cur, -1))}>
                  <ChevronLeft size={20} />
                </button>
                <button type="button" className="sq-btn" aria-label="Próximo dia" onClick={() => setCur(addDays(cur, 1))}>
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>

            <WeekStrip cur={cur} setCur={setCur} />
          </>
        )}
      </div>
    </header>
  );
}

function WeekStrip({ cur, setCur }) {
  const t = today();
  const monday = addDays(cur, -((parse(cur).getDay() + 6) % 7));
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i));

  return (
    <div className="week" aria-label="Semana">
      {days.map((day) => {
        const p = progress(day);
        const dt = parse(day);
        const cls = 'day' + (day === cur ? ' sel' : '') + (day === t ? ' today' : '') + (p === 100 ? ' full' : '');
        return (
          <button
            key={day}
            type="button"
            className={cls}
            style={{ '--p': p }}
            aria-current={day === cur ? 'date' : undefined}
            aria-label={`${DOW[dt.getDay()]} ${pad(dt.getDate())}/${pad(dt.getMonth() + 1)}, ${p}% concluído`}
            onClick={() => setCur(day)}
          >
            <span className="dow">{DOW_S[dt.getDay()].slice(0, 1)}</span>
            <span className="num">{dt.getDate()}</span>
          </button>
        );
      })}
    </div>
  );
}
