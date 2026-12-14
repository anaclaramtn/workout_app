import { useState } from 'react';
import { Sheet } from '../../ui/Sheet.jsx';
import { Calendar, Check, Pencil, Utensils } from '../../ui/icons.jsx';
import { introStore } from './install.js';

const STEPS = [
  {
    icon: <Utensils size={26} />,
    title: 'Boas-vindas ao Everyday',
    text: 'A dieta e o treino de cada dia num lugar só. Tudo fica salvo neste aparelho.',
  },
  {
    icon: <Pencil size={26} />,
    title: 'Monte a sua ficha',
    text: 'Toque em Editar dieta e Editar treino para colocar o que você come e os seus exercícios. Se preferir, em Configurações dá para calcular as calorias do dia e montar tudo com a ajuda de uma IA.',
  },
  {
    icon: <Check size={26} />,
    title: 'Marque o que fez',
    text: 'Ao longo do dia, marque cada refeição, as frutas e os exercícios. A barra de calorias fica verde quando a meta é cumprida.',
  },
  {
    icon: <Calendar size={26} />,
    title: 'Acompanhe a semana',
    text: 'Os dias no topo se enchem conforme você cumpre o dia. O calendário completo fica em Configurações. De vez em quando, salve um backup.',
  },
];

/** Tutorial curto na primeira vez que o app abre (e de novo em Configurações → Ver o tutorial). */
export function Welcome({ onClose }) {
  const [i, setI] = useState(0);
  const step = STEPS[i];
  const last = i === STEPS.length - 1;
  const done = () => {
    introStore.update((x) => { x.tutorial = true; });
    onClose?.();
  };

  return (
    <Sheet title="Como usar" sub={`${i + 1} de ${STEPS.length}`} onClose={done} className="welcome">
      {(close) => (
        <div className="wz">
          <span className="wz-ico" aria-hidden="true">{step.icon}</span>
          <h3 className="wz-title">{step.title}</h3>
          <p className="wz-text">{step.text}</p>
          <div className="wz-dots" aria-hidden="true">
            {STEPS.map((_, j) => <i key={j} className={j === i ? 'on' : ''} />)}
          </div>
          <div className="wz-actions">
            {i > 0 ? (
              <button type="button" className="rem-later" onClick={() => setI(i - 1)}>Voltar</button>
            ) : (
              <button type="button" className="rem-later" onClick={close}>Pular</button>
            )}
            <button type="button" className="rem-save" onClick={() => (last ? close() : setI(i + 1))}>
              {last ? 'Começar' : 'Próximo'}
            </button>
          </div>
        </div>
      )}
    </Sheet>
  );
}
