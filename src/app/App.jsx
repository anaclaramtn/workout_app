import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { DeskBar, Header } from './Header.jsx';
import { useMedia } from '../core/useMedia.js';
import { useRoute } from './route.js';
import { InstallCard } from '../features/intro/InstallCard.jsx';
import { Welcome } from '../features/intro/Welcome.jsx';
import { introStore } from '../features/intro/install.js';
import { Dumbbell, Utensils } from '../ui/icons.jsx';
import { today } from '../core/dates.js';
import { loadDay, saveDay } from '../features/day/dayLog.js';
import { dietStore } from '../features/diet/store.js';
import { workoutStore } from '../features/workout/store.js';
import DietPage from '../features/diet/DietPage.jsx';
import WorkoutPage from '../features/workout/WorkoutPage.jsx';
import { applyPrefs, prefsStore } from '../features/settings/prefs.js';
import { initAccount } from '../features/account/account.js';
import { AccountConflict } from '../features/account/AccountUI.jsx';
import { onRemoteApplied } from '../core/storage.js';
import { FeedbackHost } from '../ui/feedback.jsx';

// Os editores só são baixados quando abertos
const DietEditor = lazy(() => import('../features/diet/editor/DietEditor.jsx'));
const WorkoutEditor = lazy(() => import('../features/workout/editor/WorkoutEditor.jsx'));
const SettingsPage = lazy(() => import('../features/settings/SettingsPage.jsx'));
const CalendarPage = lazy(() => import('../features/calendar/CalendarPage.jsx'));
const CaloriesPage = lazy(() => import('../features/calories/CaloriesPage.jsx'));

const TABS = [
  ['dieta', 'Dieta', Utensils],
  ['treino', 'Treino', Dumbbell],
];

export default function App() {
  const [cur, setCur] = useState(today);
  const route = useRoute();
  const [, setRev] = useState(0);
  const navRef = useRef(null);
  // O anel da semana depende das fichas: re-renderiza quando elas mudam
  dietStore.use();
  workoutStore.use();
  const prefs = prefsStore.use();
  const intro = introStore.use();
  useEffect(() => applyPrefs(prefs), [prefs]);
  // Conta: retoma a sincronização e redesenha quando chegam dados de outro aparelho
  useEffect(() => {
    initAccount();
    return onRemoteApplied(() => setRev((r) => r + 1));
  }, []);
  const fullPage = route.editing || route.tab === 'config';
  const wide = useMedia(); // computador: barra no topo e coluna de resumo

  // Ao trocar de tela, volta a aba para o topo (e o editor abre do começo)
  const prev = useRef(route);
  useEffect(() => {
    const was = prev.current;
    prev.current = route;
    if (route.editing || was.editing || route.tab === 'config' || was.tab === 'config') {
      window.scrollTo(0, 0);
      return;
    }
    const nav = navRef.current;
    if (nav) {
      const top = nav.getBoundingClientRect().top + window.scrollY;
      if (window.scrollY > top) window.scrollTo(0, top);
    }
  }, [route.hash]);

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
      {/* Subpáginas (editores, configurações) têm a própria barra com voltar e título */}
      {wide && <DeskBar route={route} />}
      {!fullPage && <Header cur={cur} setCur={setCur} wide={wide} />}
      {/* Abas Dieta/Treino só nas telas do dia; editores e configurações têm o botão de voltar */}
      {!fullPage && !wide && (
        <nav className="tabs" role="tablist" ref={navRef}>
          <div className="wrap">
            <div className="seg">
              {TABS.map(([id, label, Icon]) => (
                <a key={id} href={'#' + id} role="tab" aria-selected={route.tab === id}>
                  <Icon size={18} />
                  {label}
                </a>
              ))}
            </div>
          </div>
        </nav>
      )}
      <main className={'wrap' + (fullPage ? ' sub' : '') + (wide ? ' dk-main' : '')} role={fullPage ? undefined : 'tabpanel'}>
        {!fullPage && <InstallCard />}
        <Suspense fallback={<p className="loading">Carregando…</p>}>
          {route.tab === 'dieta' &&
            (route.editing ? <DietEditor mealId={route.param} /> : <DietPage day={day} update={update} />)}
          {route.tab === 'treino' &&
            (route.editing ? <WorkoutEditor dow={route.param} /> : <WorkoutPage cur={cur} day={day} update={update} />)}
          {route.tab === 'config' &&
            (route.view === 'calendario' ? <CalendarPage setCur={setCur} /> : route.view === 'calorias' ? <CaloriesPage /> : <SettingsPage />)}
        </Suspense>
      </main>
      {/* Tutorial curto na primeira vez que o app abre */}
      {!fullPage && !intro.tutorial && <Welcome />}
      <AccountConflict />
      <FeedbackHost />
    </>
  );
}
