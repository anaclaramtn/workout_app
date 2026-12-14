import { useEffect, useState } from 'react';
import { Chip } from '../../ui/controls.jsx';
import { backupInfo, persistenceStatus, requestPersistence } from '../backup/backup.js';
import { diffDays, parse, pad, today } from '../../core/dates.js';
import { EdSection, EditorBar } from '../../ui/form.jsx';
import { Calendar as CalendarIcon, Check, Undo } from '../../ui/icons.jsx';
import { BackupButtons } from '../backup/BackupButtons.jsx';
import { dietStore } from '../diet/store.js';
import { workoutStore } from '../workout/store.js';
import { COLORS, prefsStore, TEXT_SIZES, THEMES } from './prefs.js';
import { CaloriesSummary } from '../calories/CaloriesSection.jsx';
import { ImportSection } from '../import/ImportSection.jsx';
import { introStore, isInstalled } from '../intro/install.js';

/** #config: aparência, calendário, calorias do dia, dados e créditos. */
export default function SettingsPage() {
  const prefs = prefsStore.use();
  dietStore.use();
  workoutStore.use();
  const set = (k, v) => prefsStore.update((p) => { p[k] = v; });
  const info = backupInfo.use();
  const [persist, setPersist] = useState(undefined);
  useEffect(() => {
    persistenceStatus().then(setPersist);
  }, []);

  const ultimo = info.ultimo
    ? (() => {
        const d = parse(info.ultimo);
        const n = diffDays(today(), info.ultimo);
        return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} (${n === 0 ? 'hoje' : n === 1 ? 'ontem' : `há ${n} dias`})`;
      })()
    : 'nunca';

  const fichas = [
    [dietStore, 'a dieta', 'Esvaziar a dieta'],
    [workoutStore, 'o treino', 'Esvaziar o treino'],
  ].filter(([s]) => s.isCustom());

  return (
    <>
      <EditorBar back="#dieta" title="Configurações" />

      <EdSection title="Aparência">
        <p className="field-label sub">Tema</p>
        <div className="chips">
          {THEMES.map(([k, label]) => (
            <Chip key={k} pressed={prefs.tema === k} onClick={() => set('tema', k)}>{label}</Chip>
          ))}
        </div>
        {prefs.tema === 'auto' && <p className="sec-hint">Segue o modo claro ou escuro do celular.</p>}
        <p className="field-label sub">Cor</p>
        <div className="swatches">
          {COLORS.map(([k, label, hex]) => (
            <button key={k} type="button" className="swatch" aria-pressed={prefs.cor === k} onClick={() => set('cor', k)}>
              <i style={{ background: hex }}>{prefs.cor === k && <Check size={18} />}</i>
              {label}
            </button>
          ))}
        </div>
        <p className="field-label sub">Tamanho do texto</p>
        <div className="chips">
          {TEXT_SIZES.map(([k, label]) => (
            <Chip key={k} pressed={prefs.texto === k} onClick={() => set('texto', k)}>{label}</Chip>
          ))}
        </div>
      </EdSection>

      <EdSection title="Calendário">
        <p className="ed-status">Todos os dias do mês, pintados conforme o quanto de cada um foi cumprido.</p>
        <div className="ed-actions">
          <a className="add-btn" href="#config/calendario">
            <CalendarIcon size={18} /> Ver calendário
          </a>
        </div>
      </EdSection>

      <CaloriesSummary />

      <ImportSection />

      <EdSection title="Dados">
        <p className="ed-status">
          Tudo fica salvo só neste aparelho. Salve um backup de vez em quando para não perder nada ao trocar ou limpar o celular.
        </p>
        <dl className="facts">
          <div>
            <dt>Último backup</dt>
            <dd>{ultimo}</dd>
          </div>
          <div>
            <dt>Proteção contra limpeza</dt>
            <dd>
              {persist === true && 'Ativa: o navegador não apaga os dados quando falta espaço'}
              {persist === false && (
                <>
                  Não concedida pelo navegador.{' '}
                  <button type="button" className="link-btn" onClick={() => requestPersistence().then(setPersist)}>
                    Pedir de novo
                  </button>
                </>
              )}
              {persist === null && 'Este navegador não oferece'}
            </dd>
          </div>
        </dl>
        <div className="ed-actions">
          <BackupButtons />
        </div>
        <p className="sec-hint">O app lembra você de salvar um backup a cada 2 semanas.</p>
        {fichas.length > 0 && (
          <div className="ed-actions">
            {fichas.map(([s, nome, label]) => (
              <button
                key={s.key}
                type="button"
                className="add-btn danger"
                onClick={() => window.confirm(`Esvaziar ${nome} e começar do zero? Tudo o que você montou será apagado (salve um backup antes, se quiser guardar).`) && s.reset()}
              >
                <Undo size={18} /> {label}
              </button>
            ))}
          </div>
        )}
      </EdSection>

      <EdSection title="Sobre">
        <p className="ed-status">Everyday: dieta e treino do dia. Valores de calorias são aproximados.</p>
        <div className="ed-actions">
          <button
            type="button"
            className="add-btn"
            onClick={() => { introStore.update((x) => { x.tutorial = false; }); location.hash = '#dieta'; }}
          >
            Ver o tutorial
          </button>
          {!isInstalled() && (
            <button
              type="button"
              className="add-btn"
              onClick={() => { introStore.update((x) => { x.instalar = false; }); location.hash = '#dieta'; }}
            >
              Como instalar o app
            </button>
          )}
        </div>
        <p className="sec-hint">Versão {__APP_VERSION__}</p>
        <p className="credit">
          Alimentos: Tabela TACO (NEPA/UNICAMP) e{' '}
          <a href="https://world.openfoodfacts.org" target="_blank" rel="noopener">Open Food Facts</a>. Exercícios:{' '}
          <a href="https://wger.de" target="_blank" rel="noopener">wger.de</a> e{' '}
          <a href="https://github.com/yuhonas/free-exercise-db" target="_blank" rel="noopener">free-exercise-db</a>.
        </p>
      </EdSection>
    </>
  );
}
