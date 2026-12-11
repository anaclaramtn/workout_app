import { marked } from 'marked';
import { Check as CheckIcon, Plus } from './icons.jsx';

/** Texto vindo do markdown, com **negrito**, _itálico_ etc. */
export function Inline({ text, className, as: Tag = 'span' }) {
  return <Tag className={className} dangerouslySetInnerHTML={{ __html: marked.parseInline(text) }} />;
}

/** Botão principal de uma refeição ("Tomei o café da manhã"). */
export function DoneButton({ pressed, onClick, children }) {
  return (
    <button type="button" className="done-btn" aria-pressed={pressed} onClick={onClick}>
      <span className="box">{pressed && <CheckIcon size={16} />}</span>
      <Inline text={children} />
    </button>
  );
}

/** Botão secundário liga/desliga ("Salada", "Fruta", "Whey"). */
export function Toggle({ pressed, onClick, label, extra }) {
  return (
    <button type="button" className="toggle" aria-pressed={pressed} onClick={onClick}>
      {pressed ? <CheckIcon size={16} /> : <Plus size={16} />}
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
