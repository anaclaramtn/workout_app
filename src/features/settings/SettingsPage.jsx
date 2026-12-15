import { useEffect, useState } from 'react';
import { Chip } from '../../ui/controls.jsx';
import { backupInfo, persistenceStatus, requestPersistence } from '../backup/backup.js';
import { diffDays, parse, pad, today } from '../../core/dates.js';
import { EdSection, EditorBar } from '../../ui/form.jsx';
import { Check, Undo } from '../../ui/icons.jsx';
import { BackupButtons } from '../backup/BackupButtons.jsx';
import { comDesfazer, confirmar } from '../../ui/feedback.jsx';
import { dietStore } from '../diet/store.js';
import { workoutStore } from '../workout/store.js';
import { COLORS, prefsStore, TEXT_SIZES, THEMES } from './prefs.js';
import { CaloriesSummary } from '../calories/CaloriesSection.jsx';
import { ImportSection } from '../import/ImportSection.jsx';
import { PerformanceCard } from '../calendar/PerformanceCard.jsx';
import { introStore, isInstalled } from '../intro/install.js';
import { AccountSection } from '../account/AccountUI.jsx';
import { InstallSheet } from '../intro/InstallCard.jsx';

/** #config: aparência, calendário, calorias do dia, dados e créditos. */
export default function SettingsPage() {
  const prefs = prefsStore.use();
  dietStore.use();
  workoutStore.use();
  const set = (k, v) => prefsStore.update((p) => { p[k] = v; });
  const info = backupInfo.use();
  const [persist, setPersist] = useState(undefined);
  const [instalar, setInstalar] = useState(false);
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
    [dietStore, 'a dieta', 'Esvaziar a dieta', 'Pronto. Dieta esvaziada.'],
    [workoutStore, 'o treino', 'Esvaziar o treino', 'Pronto. Treino esvaziado.'],
  ].filter(([s]) => s.isCustom());

  return (
    <>
      <EditorBar back="#dieta" title="Configurações" />

      <PerformanceCard />

      <AccountSection />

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
        <p className="field-label sub" id="txt-label">Tamanho do texto</p>
        <TextSizeSlider value={prefs.texto} onChange={(k) => set('texto', k)} />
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
            {fichas.map(([s, nome, label, pronto]) => (
              <button
                key={s.key}
                type="button"
                className="add-btn danger"
                onClick={async () => {
                  const ok = await confirmar({
                    titulo: `Esvaziar ${nome}?`,
                    texto: 'Tudo o que você montou será apagado e você começa do zero. Logo depois dá para desfazer.',
                    ok: 'Esvaziar',
                    perigo: true,
                  });
                  if (ok) comDesfazer(pronto, [s.key], s.reset);
                }}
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
              onClick={() => setInstalar(true)}
            >
              Como instalar o app
            </button>
          )}
        </div>
        {instalar && <InstallSheet onClose={() => setInstalar(false)} />}
        <p className="sec-hint">Versão {__APP_VERSION__}</p>
        <p className="credit">
          Alimentos: Tabela TACO (NEPA/UNICAMP) e{' '}
          <a href="https://world.openfoodfacts.org" target="_blank" rel="noopener">Open Food Facts</a>. Exercícios:{' '}
          <a href="https://wger.de" target="_blank" rel="noopener">wger.de</a> e{' '}
          <a href="https://github.com/yuhonas/free-exercise-db" target="_blank" rel="noopener">free-exercise-db</a>.
        </p>
        <p className="credit">
          © 2026 Ana Clara · Código aberto sob a{' '}
          <a href="https://github.com/anaclaramtn/workout_app/blob/main/LICENSE" target="_blank" rel="noopener">licença MIT</a> ·{' '}
          <a href="https://github.com/anaclaramtn/workout_app" target="_blank" rel="noopener">Código no GitHub</a>
        </p>
      </EdSection>
    </>
  );
}

/** Tamanho do texto: um controle deslizante com as 3 faixas (Pequeno, Normal, Grande). */
function TextSizeSlider({ value, onChange }) {
  const i = Math.max(0, TEXT_SIZES.findIndex(([k]) => k === value));
  return (
    <div className="txt-size">
      <div className="txt-size-row">
        <span className="txt-a txt-a-sm" aria-hidden="true">A</span>
        <input
          type="range"
          min={0}
          max={TEXT_SIZES.length - 1}
          step={1}
          value={i}
          aria-labelledby="txt-label"
          aria-valuetext={TEXT_SIZES[i][1]}
          style={{ '--pos': `${(i / (TEXT_SIZES.length - 1)) * 100}%` }}
          onChange={(e) => onChange(TEXT_SIZES[Number(e.target.value)][0])}
        />
        <span className="txt-a txt-a-lg" aria-hidden="true">A</span>
      </div>
      <div className="txt-size-labels">
        {TEXT_SIZES.map(([k, label]) => (
          <button key={k} type="button" className={k === value ? 'on' : ''} onClick={() => onChange(k)}>
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
