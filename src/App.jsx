import { useEffect, useRef, useState } from 'react';
import { Header, WeekStrip } from './components/Header.jsx';
import Dieta from './pages/Dieta.jsx';
import Treino from './pages/Treino.jsx';
import Molhos from './pages/Molhos.jsx';
import { loadDay, saveDay } from './lib/logic.js';
import { today } from './lib/dates.js';

const TABS = [
  ['dieta', 'Dieta'],
  ['treino', 'Treino'],
  ['molhos', 'Molhos'],
];

function hashTab() {
  const h = location.hash.slice(1);
  return TABS.some(([id]) => id === h) ? h : 'dieta';
}

export default function App() {
  const [cur, setCur] = useState(today);
  const [tab, setTab] = useState(hashTab);
  const [, setRev] = useState(0);
  const navRef = useRef(null);

  // Abas por hash (#dieta, #treino, #molhos)
  useEffect(() => {
    const onHash = () => {
      setTab(hashTab());
      const nav = navRef.current;
      if (nav) {
        const top = nav.getBoundingClientRect().top + window.scrollY;
        if (window.scrollY > top) window.scrollTo(0, top);
      }
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Ao reabrir o app num novo dia, volta para o "hoje"
  const lastToday = useRef(today());
  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState !== 'visible') return;
      const t = today();
      if (t !== lastToday.current) {
        setCur((c) => (c === lastToday.current ? t : c));
        lastToday.current = t;
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const day = loadDay(cur);
  const update = (fn) => {
    const d = loadDay(cur);
    fn(d);
    saveDay(cur, d);
    setRev((r) => r + 1);
  };

  return (
    <>
      <Header cur={cur} setCur={setCur} />
      <WeekStrip cur={cur} setCur={setCur} />
      <nav className="tabs" role="tablist" ref={navRef}>
        <div className="wrap">
          {TABS.map(([id, label]) => (
            <a key={id} href={'#' + id} role="tab" aria-selected={tab === id}>
              {label}
            </a>
          ))}
        </div>
      </nav>
      <main className="wrap" role="tabpanel">
        {tab === 'dieta' && <Dieta day={day} update={update} />}
        {tab === 'treino' && <Treino cur={cur} day={day} update={update} />}
        {tab === 'molhos' && <Molhos />}
      </main>
    </>
  );
}
