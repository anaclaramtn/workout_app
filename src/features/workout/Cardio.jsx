import { useEffect, useState } from 'react';
import { Check as CheckIcon } from '../../ui/icons.jsx';
import { Chip } from '../../ui/controls.jsx';
import { NumberField } from '../../ui/form.jsx';
import { CARDIO_MINUTOS, CARDIO_TIPOS, cardioFeito } from './model.js';

/**
 * "Registrar cardio": tipo e minutos. Em dia de treino é obrigatório para o treino ficar completo.
 * `cardio` = { tipo, min } ou null; `onSave(null)` apaga o registro.
 */
export function CardioSection({ num, cardio, exige, onSave, sectionRef }) {
  const feito = cardioFeito(cardio);
  const [editando, setEditando] = useState(!feito);
  const [tipo, setTipo] = useState(cardio?.tipo || null);
  const [min, setMin] = useState(cardio?.min ?? null);

  // Trocou de dia: o formulário segue o que está salvo naquele dia
  useEffect(() => {
    setEditando(!cardioFeito(cardio));
    setTipo(cardio?.tipo || null);
    setMin(cardio?.min ?? null);
  }, [cardio?.tipo, cardio?.min]);

  const pronto = !!tipo && min > 0;
  const salvar = () => {
    if (!pronto) return;
    onSave({ tipo, min: Math.round(min) });
    setEditando(false);
  };

  return (
    <section className={'card block-sec cardio' + (feito ? ' done' : '')} ref={sectionRef} id="cardio" aria-labelledby="cardio-title">
      <div className="sec-head">
        <span className="sec-num" aria-hidden="true">{String(num).padStart(2, '0')}</span>
        <h3 className="sec-title" id="cardio-title">Cardio</h3>
        {feito ? (
          <span className="sec-count ok"><CheckIcon size={14} /> registrado</span>
        ) : (
          exige && <span className="sec-count">obrigatório</span>
        )}
      </div>

      {feito && !editando ? (
        <div className="cardio-done">
          <p>
            <b>{cardio.min} min</b> de {cardio.tipo.toLowerCase()}
          </p>
          <button type="button" className="link-btn" onClick={() => setEditando(true)}>Alterar</button>
        </div>
      ) : (
        <div className="cardio-form">
          {exige && !feito && <p className="sec-hint">Registre o cardio do dia para o treino contar como completo.</p>}
          <p className="field-label">Tipo</p>
          <div className="chips">
            {CARDIO_TIPOS.map((t) => (
              <Chip key={t} pressed={tipo === t} onClick={() => setTipo(tipo === t ? null : t)}>{t}</Chip>
            ))}
          </div>
          <p className="field-label">Tempo</p>
          <div className="chips">
            {CARDIO_MINUTOS.map((m) => (
              <Chip key={m} pressed={min === m} onClick={() => setMin(m)}>{m} min</Chip>
            ))}
          </div>
          <NumberField className="cardio-min" label="Ou digite os minutos" value={min} onChange={setMin} suffix="min" />
          <div className="cardio-actions">
            {feito && (
              <button type="button" className="link-btn danger" onClick={() => onSave(null)}>Apagar registro</button>
            )}
            <button type="button" className="cta small" disabled={!pronto} onClick={salvar}>
              <CheckIcon size={18} /> Registrar cardio
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
