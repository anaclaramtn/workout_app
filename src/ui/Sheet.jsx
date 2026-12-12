import { useEffect, useId, useRef } from 'react';
import { X } from './icons.jsx';

/**
 * Folha que sobe de baixo (modal). Fecha pelo botão, Esc, toque fora ou "voltar".
 * `head` substitui o título simples quando precisa de algo além de texto.
 */
export function Sheet({ title, sub, head, onClose, children, className = '' }) {
  const ref = useRef(null);
  const titleId = useId();
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  const close = () => {
    if (ref.current?.open) ref.current.close();
    closeRef.current();
  };

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    const done = () => closeRef.current();
    const cancel = (e) => {
      e.preventDefault();
      close();
    };
    d.addEventListener('close', done);
    d.addEventListener('cancel', cancel);
    if (!d.open) d.showModal();
    return () => {
      d.removeEventListener('close', done);
      d.removeEventListener('cancel', cancel);
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className={'sheet ' + className}
      aria-labelledby={titleId}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="sheet-in">
        <div className="sheet-head">
          <div className="m-title" id={titleId}>
            {head || <h2>{title}</h2>}
            {sub && <span className="m-sub">{sub}</span>}
          </div>
          <button type="button" className="close-btn" aria-label="Fechar" onClick={close}>
            <X size={20} />
          </button>
        </div>
        {typeof children === 'function' ? children(close) : children}
      </div>
    </dialog>
  );
}
