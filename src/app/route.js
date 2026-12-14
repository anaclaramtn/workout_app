// Rotas por hash: #dieta, #treino, #config, #config/calendario, #config/calorias, #dieta/editar, #dieta/editar/<refeição>, #treino/editar/<dia>
import { useEffect, useState } from 'react';

export function parseRoute(hash = location.hash) {
  const [tab, mode, ...rest] = hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
  return {
    hash,
    tab: tab === 'treino' || tab === 'config' ? tab : 'dieta',
    editing: mode === 'editar',
    param: mode === 'editar' && rest.length ? rest.join('/') : undefined,
    view: tab === 'config' ? mode : undefined, // tela dentro das configurações (ex.: calendario)
  };
}

export function useRoute() {
  const [route, setRoute] = useState(() => parseRoute());
  useEffect(() => {
    const on = () => setRoute(parseRoute());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}
