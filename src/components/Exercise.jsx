import { useEffect, useId, useRef, useState } from 'react';
import { Inline } from './ui.jsx';
import { Check as CheckIcon, ImageIcon, X } from './icons.jsx';

/**
 * Linha do exercício: a bolinha marca/desmarca; tocar no nome abre as fotos
 * (quando houver) ou marca o exercício (quando não houver).
 */
export function ExerciseRow({ nome, tag, obs, series, fotos, checked, onToggle, onOpen }) {
  const id = useId();
  const body = (
    <>
      <span className="name-row">
        <Inline className="name" text={nome} />
        {tag && <span className="tag">{tag}</span>}
      </span>
      {obs && <Inline className="obs" text={obs} />}
      {fotos && (
        <span className="see">
          <ImageIcon size={14} /> Ver como fazer
        </span>
      )}
    </>
  );

  return (
    <div className={'chk' + (checked ? ' on' : '')}>
      <label className="chk-box" htmlFor={id}>
        <input id={id} type="checkbox" checked={checked} onChange={(e) => onToggle(e.target.checked)} aria-label={nome} />
      </label>
      {fotos ? (
        <button type="button" className="txt chk-open" onClick={onOpen}>{body}</button>
      ) : (
        <label className="txt" htmlFor={id}>{body}</label>
      )}
      {series && <span className="reps">{series}</span>}
    </div>
  );
}

/** Folha com as fotos do exercício, alternando como uma animação. */
export function ExerciseSheet({ ex, checked, onToggle, onClose }) {
  const ref = useRef(null);
  const [frame, setFrame] = useState(0);
  const [playing, setPlaying] = useState(true);
  const fotos = ex.fotos.fotos;

  // Abre como modal e avisa quando fechar (botão, Esc, toque fora ou "voltar")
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
    // Esc: fecha pelo mesmo caminho dos botões
    const cancel = (e) => { e.preventDefault(); close(); };
    d.addEventListener('close', done);
    d.addEventListener('cancel', cancel);
    if (!d.open) d.showModal();
    return () => {
      d.removeEventListener('close', done);
      d.removeEventListener('cancel', cancel);
    };
  }, []);

  // Alterna as fotos (posição inicial -> final) enquanto estiver "tocando"
  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!playing || reduce || fotos.length < 2) return;
    const t = setInterval(() => setFrame((f) => (f + 1) % fotos.length), 1100);
    return () => clearInterval(t);
  }, [playing, fotos.length]);

  const pick = (i) => { setFrame(i); setPlaying(false); };
  const label = (i) => (fotos.length === 2 ? (i === 0 ? 'Início' : 'Fim') : `Passo ${i + 1}`);

  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-labelledby="sheet-title"
      onClick={(e) => { if (e.target === ref.current) close(); }}
    >
      <div className="sheet-in">
        <div className="sheet-head">
          <div className="m-title">
            <span className="name-row">
              <h2 id="sheet-title"><Inline text={ex.nome} /></h2>
              {ex.tag && <span className="tag">{ex.tag}</span>}
            </span>
            {ex.series && <span className="m-sub">{ex.series}</span>}
          </div>
          <button type="button" className="close-btn" aria-label="Fechar" onClick={close}>
            <X size={20} />
          </button>
        </div>

        <div
          className="viewer"
          onClick={() => fotos.length > 1 && (playing ? setPlaying(false) : setPlaying(true))}
          role={fotos.length > 1 ? 'button' : undefined}
          aria-label={fotos.length > 1 ? (playing ? 'Pausar animação' : 'Retomar animação') : undefined}
        >
          {fotos.map((src, i) => (
            <img key={src} src={src} alt={`${ex.nome}: ${label(i)}`} className={i === frame ? 'show' : ''} />
          ))}
          {fotos.length > 1 && <span className="frame-label">{label(frame)}</span>}
        </div>

        {fotos.length > 1 && (
          <div className="frames">
            {fotos.map((src, i) => (
              <button
                key={src}
                type="button"
                className="frame-btn"
                aria-pressed={i === frame && !playing}
                onClick={() => pick(i)}
              >
                <img src={src} alt="" />
                <span>{label(i)}</span>
              </button>
            ))}
          </div>
        )}

        {ex.obs && <Inline as="p" className="sheet-obs" text={ex.obs} />}
        {ex.fotos.credito && <p className="credit" dangerouslySetInnerHTML={{ __html: ex.fotos.credito }} />}

        <button type="button" className={'cta' + (checked ? ' done' : '')} aria-pressed={checked} onClick={() => onToggle(!checked)}>
          {checked && <CheckIcon size={20} />}
          {checked ? 'Feito' : 'Marcar como feito'}
        </button>
      </div>
    </dialog>
  );
}
