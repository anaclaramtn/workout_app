import { useRef, useState } from 'react';
import { DOW, DOW_S, MESES, addDays, diffDays, parse, pad, today } from '../core/dates.js';
import { progress } from '../features/day/dayLog.js';
import { Calendar, Dumbbell, Settings, Utensils } from '../ui/icons.jsx';

/**
 * Topo como a página de um diário: dia da semana grande, data e a semana em colunas
 * que se enchem conforme o dia é cumprido (tocar num dia abre ele). Só nas telas do dia;
 * editores e configurações têm a própria barra.
 */
export function Header({ cur, setCur, wide }) {
  const t = today();
  const dd = diffDays(cur, t);
  const d = parse(cur);
  const rel =
    dd === 0 ? 'Hoje' : dd === -1 ? 'Ontem' : dd === 1 ? 'Amanhã' : dd < 0 ? `Há ${-dd} dias` : `Daqui a ${dd} dias`;
  let data = `${d.getDate()} de ${MESES[d.getMonth()]}`;
  if (d.getFullYear() !== new Date().getFullYear()) data += ` de ${d.getFullYear()}`;

  // Computador: a barra de navegação fica em DeskBar; aqui só a data e a semana, lado a lado
  if (wide)
    return (
      <header className="top dk-day">
        <div className="dk-wrap">
          <div className="dk-date">
            <div className="date" aria-live="polite">
              <h1 className="date-main">{DOW[d.getDay()]}</h1>
              <span className="date-sub">
                <b className="date-rel">{rel}</b>, {data}
              </span>
            </div>
            {dd !== 0 && (
              <button type="button" className="today-btn" onClick={() => setCur(t)}>
                Ir para hoje
              </button>
            )}
          </div>
          {/* A semana fica na mesma largura da coluna de resumo (a régua), alinhada à direita */}
          <div className="dk-week">
            <WeekStrip cur={cur} setCur={setCur} />
          </div>
        </div>
      </header>
    );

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
            <a className="sq-btn plain" href="#config" aria-label="Configurações">
              <Settings size={22} />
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

/** Semana de segunda a domingo. Arrastar para o lado troca de semana (o mesmo dia da semana). */
function WeekStrip({ cur, setCur }) {
  const t = today();
  const monday = addDays(cur, -((parse(cur).getDay() + 6) % 7));
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i));

  const drag = useRef(null); // { x, y, id, moved }
  const [dx, setDx] = useState(0);
  const [entra, setEntra] = useState(''); // direção da animação da semana nova
  const moved = useRef(false);

  const down = (e) => {
    drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId, h: null };
    moved.current = false;
  };
  const move = (e) => {
    const g = drag.current;
    if (!g || g.id !== e.pointerId) return;
    const mx = e.clientX - g.x;
    const my = e.clientY - g.y;
    if (g.h === null && Math.abs(mx) + Math.abs(my) > 8) g.h = Math.abs(mx) > Math.abs(my);
    if (!g.h) return;
    moved.current = true;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setDx(mx);
  };
  const up = (e) => {
    const g = drag.current;
    drag.current = null;
    if (!g || !g.h) return setDx(0);
    const w = e.currentTarget.offsetWidth;
    const mx = e.clientX - g.x;
    setDx(0);
    if (Math.abs(mx) > Math.min(60, w / 5)) {
      const k = mx < 0 ? 1 : -1;
      setEntra(k > 0 ? 'from-right' : 'from-left');
      setCur(addDays(cur, 7 * k));
    }
  };

  return (
    <div
      className="week-viewport"
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onClickCapture={(e) => {
        if (moved.current) {
          e.stopPropagation();
          e.preventDefault();
          moved.current = false;
        }
      }}
    >
      <div
        key={monday}
        className={'week' + (dx ? ' dragging' : '') + (entra ? ' ' + entra : '')}
        aria-label="Semana (arraste para o lado para trocar de semana)"
        style={dx ? { transform: `translateX(${dx}px)`, opacity: 1 - Math.min(Math.abs(dx) / 400, 0.5) } : undefined}
        onAnimationEnd={() => setEntra('')}
      >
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
    </div>
  );
}

/** Computador: barra fixa no topo com a marca, as seções do app e as Configurações. */
export function DeskBar({ route }) {
  const links = [
    ['#dieta', 'Dieta', Utensils, route.tab === 'dieta'],
    ['#treino', 'Treino', Dumbbell, route.tab === 'treino'],
    ['#config/calendario', 'Calendário', Calendar, route.tab === 'config' && route.view === 'calendario'],
  ];
  const cfg = route.tab === 'config' && route.view !== 'calendario';
  return (
    <div className="dk-bar">
      <div className="dk-wrap">
        <a className="brand" href="#dieta">Everyday</a>
        <nav className="dk-nav" aria-label="Seções">
          {links.map(([href, label, Icon, on]) => (
            <a key={href} href={href} aria-current={on ? 'page' : undefined}>
              <Icon size={18} /> {label}
            </a>
          ))}
        </nav>
        <a className="dk-cfg" href="#config" aria-current={cfg ? 'page' : undefined}>
          <Settings size={18} /> Configurações
        </a>
      </div>
    </div>
  );
}
