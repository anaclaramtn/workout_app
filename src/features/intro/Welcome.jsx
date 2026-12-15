import { useState } from 'react';
import { Sheet } from '../../ui/Sheet.jsx';
import { Calendar, Check, Cloud, Pencil, Utensils } from '../../ui/icons.jsx';
import { firebaseConfigured } from '../account/firebase.js';
import { useAccount } from '../account/account.js';
import { GoogleButton } from '../account/AccountUI.jsx';
import { introStore } from './install.js';

const STEPS = [
  {
    icon: <Utensils size={26} />,
    title: 'Boas-vindas ao Everyday',
    text: 'A dieta e o treino de cada dia num lugar só.' + (firebaseConfigured ? '' : ' Tudo fica salvo neste aparelho.'),
  },
  {
    conta: true,
    icon: <Cloud size={26} />,
    title: 'Salve na sua conta',
    text: 'Entrando com o Google, a dieta, o treino e os dias marcados ficam na sua conta e aparecem em qualquer aparelho. É opcional: sem login, tudo fica salvo só neste navegador.',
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
  const acc = useAccount();
  // Sem Firebase configurado, o passo da conta não aparece
  const steps = STEPS.filter((s) => !s.conta || firebaseConfigured);
  // Voltando do login por redirecionamento, continua do passo da conta
  const [i, setI] = useState(() => {
    const v = Number(sessionStorage.getItem('wz-step') || 0);
    sessionStorage.removeItem('wz-step');
    return Math.min(v, steps.length - 1);
  });
  const step = steps[i];
  const last = i === steps.length - 1;
  const conta = step.conta && !acc.user;
  const done = () => {
    introStore.update((x) => { x.tutorial = true; });
    onClose?.();
  };

  return (
    <Sheet title="Como usar" sub={`${i + 1} de ${steps.length}`} onClose={done} className="welcome">
      {(close) => (
        <div className="wz">
          <span className="wz-ico" aria-hidden="true">{step.icon}</span>
          <h3 className="wz-title">{step.title}</h3>
          <p className="wz-text">{step.text}</p>
          {step.conta && (
            <div className="wz-account">
              {acc.user ? (
                <p className="wz-linked">Conectado como <b>{acc.user.email}</b>. Tudo fica salvo na sua conta.</p>
              ) : (
                <>
                  <GoogleButton className="big" before={() => sessionStorage.setItem('wz-step', String(i))} />
                  <button type="button" className="link-btn wz-skip" onClick={() => setI(i + 1)}>
                    Continuar sem login
                  </button>
                  {acc.error && <p className="acc-error" role="alert">{acc.error}</p>}
                </>
              )}
            </div>
          )}
          <div className="wz-dots" aria-hidden="true">
            {steps.map((_, j) => <i key={j} className={j === i ? 'on' : ''} />)}
          </div>
          <div className="wz-actions">
            {i > 0 ? (
              <button type="button" className="rem-later" onClick={() => setI(i - 1)}>Voltar</button>
            ) : (
              <button type="button" className="rem-later" onClick={close}>Pular</button>
            )}
            {!conta && (
              <button type="button" className="rem-save" onClick={() => (last ? close() : setI(i + 1))}>
                {last ? 'Começar' : 'Próximo'}
              </button>
            )}
          </div>
        </div>
      )}
    </Sheet>
  );
}
