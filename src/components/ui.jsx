import { marked } from 'marked';

/** Texto vindo do markdown, com **negrito**, _itálico_ etc. */
export function Inline({ text, className, as: Tag = 'span' }) {
  return <Tag className={className} dangerouslySetInnerHTML={{ __html: marked.parseInline(text) }} />;
}

export function Check({ checked, onChange, label, obs, extra, extraClass = 'extra' }) {
  return (
    <label className="chk">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="txt">
        <Inline className="name" text={label} />
        {obs && <Inline className="obs" text={obs} />}
      </span>
      {extra && <span className={extraClass}>{extra}</span>}
    </label>
  );
}

export function Chip({ pressed, onClick, children }) {
  return (
    <button type="button" className="chip" aria-pressed={pressed} onClick={onClick}>
      {children}
    </button>
  );
}
