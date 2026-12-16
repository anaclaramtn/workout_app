import { useEffect, useState } from 'react';

/** Computador (janela larga): barra de navegação no topo e o conteúdo com uma coluna de resumo ao lado. */
export const DESKTOP = '(min-width: 1100px)';

/** true enquanto a media query vale; atualiza ao redimensionar a janela. */
export function useMedia(query = DESKTOP) {
  const [ok, setOk] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setOk(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [query]);
  return ok;
}
