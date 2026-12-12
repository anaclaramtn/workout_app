import { inlineHtml } from '../core/text.js';
import { Check as CheckIcon } from './icons.jsx';

/** Texto com **negrito**, _itálico_ e links (HTML cru é escapado). */
export function Inline({ text, className, as: Tag = 'span' }) {
  return <Tag className={className} dangerouslySetInnerHTML={{ __html: inlineHtml(text) }} />;
}

/** Ação principal de uma refeição ("Tomei o café da manhã"): um carimbo quando feita. */
export function DoneButton({ pressed, onClick, children }) {
  return (
    <button type="button" className="done-btn" aria-pressed={pressed} onClick={onClick}>
      <span className="box">{pressed && <CheckIcon size={16} />}</span>
      <Inline text={children} />
      {pressed && <span className="stamp">feito</span>}
    </button>
  );
}

/** Complemento liga/desliga ("Salada", "Fruta", "Whey"): caixinha quadrada e texto. */
export function Toggle({ pressed, onClick, label, extra }) {
  return (
    <button type="button" className="toggle" aria-pressed={pressed} onClick={onClick}>
      <span className="sq">{pressed && <CheckIcon size={13} />}</span>
      <Inline text={label} />
      {extra && <span className="k">{extra}</span>}
    </button>
  );
}

export function Chip({ pressed, onClick, children }) {
  return (
    <button type="button" className="chip" aria-pressed={pressed} onClick={onClick}>
      {children}
    </button>
  );
}
