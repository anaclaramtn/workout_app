import { avisar } from './feedback.jsx';
// Campos dos editores de ficha.
import { useEffect, useId, useState } from 'react';
import { toNum } from '../core/text.js';
import { useMedia } from '../core/useMedia.js';
import { ArrowDown, ArrowUp, ChevronDown, ChevronLeft as ArrowLeft, Trash } from './icons.jsx';

export function TextField({ label, value, onChange, placeholder, multiline, className = '', ...rest }) {
  const id = useId();
  const Tag = multiline ? 'textarea' : 'input';
  return (
    <div className={'f ' + className}>
      {label && <label htmlFor={id}>{label}</label>}
      <Tag
        id={id}
        value={value ?? ''}
        placeholder={placeholder}
        rows={multiline ? 3 : undefined}
        onChange={(e) => onChange(e.target.value)}
        {...rest}
      />
    </div>
  );
}

/** Número opcional: vazio vira null. */
export function NumberField({ label, value, onChange, placeholder, suffix, className = '', ...rest }) {
  const id = useId();
  // Guarda o texto digitado ("12," no meio da digitação) e só sincroniza quando o valor muda de fora
  const [txt, setTxt] = useState(value ?? '');
  useEffect(() => {
    setTxt((t) => (toNum(t) === (value ?? null) ? t : value ?? ''));
  }, [value]);
  return (
    <div className={'f num ' + className}>
      {label && <label htmlFor={id}>{label}</label>}
      <div className="num-in">
        <input
          id={id}
          type="text"
          inputMode="decimal"
          value={txt}
          placeholder={placeholder}
          onChange={(e) => {
            setTxt(e.target.value);
            onChange(toNum(e.target.value));
          }}
          {...rest}
        />
        {suffix && <span>{suffix}</span>}
      </div>
    </div>
  );
}

export function IconButton({ label, onClick, children, danger, disabled }) {
  return (
    <button
      type="button"
      className={'ibtn' + (danger ? ' danger' : '')}
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}

/** Subir / descer / apagar um item de uma lista. */
export function RowActions({ list, index, onChange, apagado }) {
  const move = (d) => {
    const next = [...list];
    [next[index], next[index + d]] = [next[index + d], next[index]];
    onChange(next);
  };
  // Apaga na hora e oferece desfazer (mais rápido que perguntar antes)
  const remove = () => {
    const antes = list;
    onChange(list.filter((_, i) => i !== index));
    avisar(apagado || 'Pronto. Apagado.', { rotulo: 'Desfazer', fn: () => { onChange(antes); avisar('Desfeito.'); } });
  };
  return (
    <div className="row-actions">
      <IconButton label="Subir" disabled={index === 0} onClick={() => move(-1)}>
        <ArrowUp size={18} />
      </IconButton>
      <IconButton label="Descer" disabled={index === list.length - 1} onClick={() => move(1)}>
        <ArrowDown size={18} />
      </IconButton>
      <IconButton label="Apagar" danger onClick={remove}>
        <Trash size={18} />
      </IconButton>
    </div>
  );
}

export function AddButton({ onClick, children, icon }) {
  return (
    <button type="button" className="add-btn" onClick={onClick}>
      {icon}
      {children}
    </button>
  );
}

/**
 * Topo das telas de edição: voltar + título. `semVoltarNoPc`: no computador a barra de cima já
 * leva a essa parte (Configurações e o que fica dentro dela), então o voltar some.
 */
export function EditorBar({ back, title, sub, semVoltarNoPc = false }) {
  const wide = useMedia();
  return (
    <div className="ed-bar">
      {!(semVoltarNoPc && wide) && (
        <a className="ibtn back" href={back} aria-label="Voltar">
          <ArrowLeft size={20} />
        </a>
      )}
      <div className="m-title">
        <h2>{title}</h2>
        {sub && <span className="m-sub">{sub}</span>}
      </div>
    </div>
  );
}

/** Grupo de campos com título. Com `fold`, começa fechado e abre ao tocar no título. */
export function EdSection({ title, hint, children, actions, fold }) {
  const [aberta, setAberta] = useState(false);
  if (fold)
    return (
      <section className={'card ed-sec fold' + (aberta ? ' open' : '')}>
        <button type="button" className="sec-head fold-head" aria-expanded={aberta} onClick={() => setAberta((v) => !v)}>
          <h3 className="sec-title">{title}</h3>
          <ChevronDown size={20} />
        </button>
        {aberta && (
          <>
            {hint && <p className="sec-hint">{hint}</p>}
            {children}
          </>
        )}
      </section>
    );
  return (
    <section className="card ed-sec">
      {(title || actions) && (
        <div className="sec-head">
          <h3 className="sec-title">{title}</h3>
          {actions}
        </div>
      )}
      {hint && <p className="sec-hint">{hint}</p>}
      {children}
    </section>
  );
}
