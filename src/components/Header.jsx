import { DOW, DOW_S, addDays, diffDays, parse, pad, today } from '../lib/dates.js';
import { progress } from '../lib/logic.js';

export function Header({ cur, setCur }) {
  const t = today();
  const dd = diffDays(cur, t);
  const d = parse(cur);
  const rel = dd === 0 ? 'Hoje, ' : dd === -1 ? 'Ontem, ' : dd === 1 ? 'Amanhã, ' : '';
  let label = `${rel}${DOW[d.getDay()]} ${pad(d.getDate())}/${pad(d.getMonth() + 1)}`;
  if (d.getFullYear() !== new Date().getFullYear()) label += '/' + d.getFullYear();

  return (
    <header className="top">
      <div className="wrap">
        <h1>Meu dia</h1>
        <div className="dateline">
          <button className="icon-btn" aria-label="Dia anterior" onClick={() => setCur(addDays(cur, -1))}>‹</button>
          <div className="lbl" aria-live="polite">{label}</div>
          <button className="today-btn" disabled={dd === 0} onClick={() => setCur(t)}>Hoje</button>
          <button className="icon-btn" aria-label="Próximo dia" onClick={() => setCur(addDays(cur, 1))}>›</button>
        </div>
      </div>
    </header>
  );
}

export function WeekStrip({ cur, setCur }) {
  const t = today();
  const monday = addDays(cur, -((parse(cur).getDay() + 6) % 7));
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i));

  return (
    <div className="week wrap" aria-label="Semana">
      {days.map((day) => {
        const p = progress(day);
        const dt = parse(day);
        const cls = 'day' + (day === cur ? ' sel' : '') + (day === t ? ' today' : '');
        return (
          <button
            key={day}
            type="button"
            className={cls}
            aria-current={day === cur ? 'date' : undefined}
            aria-label={`${DOW[dt.getDay()]} ${pad(dt.getDate())}/${pad(dt.getMonth() + 1)}, ${p}% concluído`}
            onClick={() => setCur(day)}
          >
            <span className="dow">{DOW_S[dt.getDay()]}</span>
            <span className={'ring' + (p === 100 ? ' full' : '')} style={{ '--p': p }}>
              <span>{dt.getDate()}</span>
            </span>
            <span className="dot" />
          </button>
        );
      })}
    </div>
  );
}
