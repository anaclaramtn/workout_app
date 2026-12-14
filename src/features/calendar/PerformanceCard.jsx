import { addDays, DOW_S, parse, today } from '../../core/dates.js';
import { Calendar as CalendarIcon, ChevronRight } from '../../ui/icons.jsx';
import { progress } from '../day/dayLog.js';

/**
 * Configurações: o primeiro cartão, em destaque, leva ao calendário. Mostra uma prévia
 * dos últimos 7 dias e quantos dias do mês foram completos.
 */
export function PerformanceCard() {
  const t = today();
  const semana = Array.from({ length: 7 }, (_, i) => addDays(t, i - 6));
  const hoje = parse(t);
  const doMes = Array.from({ length: hoje.getDate() }, (_, i) => addDays(t, -i));
  const completos = doMes.filter((d) => progress(d) === 100).length;

  return (
    <a className="perf-card" href="#config/calendario">
      <span className="perf-ico" aria-hidden="true"><CalendarIcon size={22} /></span>
      <span className="perf-body">
        <b className="perf-title">Seu desempenho</b>
        <span className="perf-sub">Toque aqui para ver o calendário com cada dia que você cumpriu</span>
        <span className="perf-week" aria-hidden="true">
          {semana.map((d) => (
            <span key={d} className="perf-day" style={{ '--p': progress(d) }}>
              <i />
              <small>{DOW_S[parse(d).getDay()].slice(0, 1)}</small>
            </span>
          ))}
        </span>
        <span className="perf-stat">
          {completos} {completos === 1 ? 'dia completo' : 'dias completos'} este mês
        </span>
      </span>
      <ChevronRight size={22} className="perf-go" />
    </a>
  );
}
