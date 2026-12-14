import { useEffect, useId, useState } from 'react';
import { escapeHtml } from '../../core/text.js';
import { photosFor } from '../../content/seed.js';
import { Inline } from '../../ui/controls.jsx';
import { Sheet } from '../../ui/Sheet.jsx';
import { Check as CheckIcon, ImageIcon } from '../../ui/icons.jsx';

/**
 * Como fazer o exercício: fotos de assets/exercises/ (pelo nome) ou, se ele veio
 * da busca, imagens e descrição do wger. null quando não há nada para mostrar.
 */
export function guideFor(ex) {
  const local = photosFor(ex.nome);
  if (local) return { fotos: local.fotos, credito: local.credito, descricao: ex.wger?.descricao || '' };
  if (ex.wger && (ex.wger.imagens?.length || ex.wger.descricao)) {
    const link = `<a href="https://wger.de/exercise/${Number(ex.wger.id)}/view/" target="_blank" rel="noopener">wger.de</a>`;
    return {
      fotos: ex.wger.imagens || [],
      descricao: ex.wger.descricao || '',
      credito: 'Fonte: ' + escapeHtml(ex.wger.credito || '').replace(/^wger\.de/, link),
    };
  }
  return null;
}

/**
 * Linha do exercício: a bolinha marca/desmarca; tocar no nome abre o "como fazer"
 * (quando houver) ou marca o exercício (quando não houver).
 */
export function ExerciseRow({ ex, guide, checked, onToggle, onOpen }) {
  const id = useId();
  const body = (
    <>
      <span className="name-row">
        <Inline className="name" text={ex.nome} />
        {guide && <span className="see-ico" title="Como fazer"><ImageIcon size={15} /></span>}
        {ex.principal && <span className="tag">Principal</span>}
      </span>
      {ex.obs && <Inline className="obs" text={ex.obs} />}
    </>
  );

  return (
    <div className={'chk' + (checked ? ' on' : '')}>
      <label className="chk-box" htmlFor={id}>
        <input id={id} type="checkbox" checked={checked} onChange={(e) => onToggle(e.target.checked)} aria-label={ex.nome} />
      </label>
      {guide ? (
        <button type="button" className="txt chk-open" aria-label={`${ex.nome}: ver como fazer`} onClick={onOpen}>{body}</button>
      ) : (
        <label className="txt" htmlFor={id}>{body}</label>
      )}
      {ex.series && <span className="reps">{ex.series}</span>}
    </div>
  );
}

/** Folha com as fotos do exercício, alternando como uma animação, e a descrição. */
export function ExerciseSheet({ ex, guide, checked, onToggle, onClose }) {
  const [frame, setFrame] = useState(0);
  const [playing, setPlaying] = useState(true);
  const fotos = guide.fotos;

  // Alterna as fotos (posição inicial -> final) enquanto estiver "tocando"
  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!playing || reduce || fotos.length < 2) return;
    const t = setInterval(() => setFrame((f) => (f + 1) % fotos.length), 1100);
    return () => clearInterval(t);
  }, [playing, fotos.length]);

  const pick = (i) => { setFrame(i); setPlaying(false); };
  const label = (i) => (fotos.length === 2 ? (i === 0 ? 'Início' : 'Fim') : `Passo ${i + 1}`);

  const head = (
    <span className="name-row">
      <h2><Inline text={ex.nome} /></h2>
      {ex.principal && <span className="tag">Principal</span>}
    </span>
  );

  return (
    <Sheet head={head} sub={ex.series} onClose={onClose}>
      {fotos.length > 0 && (
        <div
          className="viewer"
          onClick={() => fotos.length > 1 && setPlaying(!playing)}
          role={fotos.length > 1 ? 'button' : undefined}
          aria-label={fotos.length > 1 ? (playing ? 'Pausar animação' : 'Retomar animação') : undefined}
        >
          {fotos.map((src, i) => (
            <img key={src} src={src} alt={`${ex.nome}: ${label(i)}`} className={i === frame ? 'show' : ''} />
          ))}
          {fotos.length > 1 && <span className="frame-label">{label(frame)}</span>}
        </div>
      )}

      {fotos.length > 1 && (
        <div className="frames">
          {fotos.map((src, i) => (
            <button key={src} type="button" className="frame-btn" aria-pressed={i === frame && !playing} onClick={() => pick(i)}>
              <img src={src} alt="" />
              <span>{label(i)}</span>
            </button>
          ))}
        </div>
      )}

      {ex.obs && <Inline as="p" className="sheet-obs" text={ex.obs} />}
      {guide.descricao && <p className="sheet-desc">{guide.descricao}</p>}
      {guide.credito && <p className="credit" dangerouslySetInnerHTML={{ __html: guide.credito }} />}

      <button type="button" className={'cta' + (checked ? ' done' : '')} aria-pressed={checked} onClick={() => onToggle(!checked)}>
        {checked && <CheckIcon size={20} />}
        {checked ? 'Feito' : 'Marcar como feito'}
      </button>
    </Sheet>
  );
}
