import { DOW, DOW_S, MESES, addDays, diffDays, parse, pad, today } from '../core/dates.js';
import { progress } from '../features/day/dayLog.js';
import { Settings } from '../ui/icons.jsx';

/**
 * Topo como a página de um diário: dia da semana grande, data e a semana em colunas
 * que se enchem conforme o dia é cumprido (tocar num dia abre ele). Só nas telas do dia;
 * editores e configurações têm a própria barra.
 */
export function Header({ cur, setCur }) {
  const t = today();
  const dd = diffDays(cur, t);
  const d = parse(cur);
  const rel =
    dd === 0 ? 'Hoje' : dd === -1 ? 'Ontem' : dd === 1 ? 'Amanhã' : dd < 0 ? `Há ${-dd} dias` : `Daqui a ${dd} dias`;
  let data = `${d.getDate()} de ${MESES[d.getMonth()]}`;
  if (d.getFullYear() !== new Date().getFullYear()) data += ` de ${d.getFullYear()}`;

  return (
    <header className="top">
      <div className="wrap">
        <div className="top-row">
          <span className="brand">Everyday</span>
          <div className="top-actions">
            {dd !== 0 && (
              <button type="button" className="today-btn" onClick={() => setCur(t)}>
                Ir para hoje
              </button>
            )}
            <a className="sq-btn" href="#config" aria-label="Configurações">
              <Settings size={20} />
            </a>
          </div>
        </div>

        <>
            <div className="dateline">
              <div className="date" aria-live="polite">
                <h1 className="date-main">{DOW[d.getDay()]}</h1>
                <span className="date-sub">
                  <b className="date-rel">{rel}</b>, {data}
                </span>
              </div>
            </div>

            <WeekStrip cur={cur} setCur={setCur} />
        </>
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
