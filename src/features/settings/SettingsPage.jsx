import { Chip, Switch } from '../../ui/controls.jsx';
import { perfilStore } from '../calories/calories.js';
import { COPO_ML, litros, metaAguaMl } from '../diet/model.js';
import { EdSection, EditorBar } from '../../ui/form.jsx';
import { Check, Undo } from '../../ui/icons.jsx';
import { ShareButtons } from '../share/ShareButtons.jsx';
import { comDesfazer, confirmar } from '../../ui/feedback.jsx';
import { allKeys, onRemoteApplied, remoteApplied, removeKey } from '../../core/storage.js';
import { useEffect, useState } from 'react';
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
  const perfil = perfilStore.use();
  dietStore.use();
  workoutStore.use();
  const set = (k, v) => prefsStore.update((p) => { p[k] = v; });
  const [instalar, setInstalar] = useState(false);
  // Dias marcados no calendário (para mostrar o "Esvaziar o calendário" só quando há algo)
  const ehDia = (k) => /^d:\d{4}-\d{2}-\d{2}$/.test(k);
  const contarDias = () => allKeys().filter(ehDia).length;
  const [dias, setDias] = useState(contarDias);
  useEffect(() => onRemoteApplied(() => setDias(contarDias())), []);
  const esvaziarCalendario = async () => {
    const ok = await confirmar({
      titulo: 'Esvaziar o calendário?',
      texto: `Todos os ${dias} dias marcados (refeições, treinos, cardio) serão apagados deste aparelho e da sua conta, se estiver conectada. A dieta e o treino montados continuam. Logo depois dá para desfazer.`,
      ok: 'Esvaziar',
      perigo: true,
    });
    if (!ok) return;
    comDesfazer('Pronto. Calendário esvaziado.', ehDia, () => {
      for (const k of allKeys().filter(ehDia)) removeKey(k);
      remoteApplied();
    });
    setDias(0);
  };

  const fichas = [
    [dietStore, 'a dieta', 'Esvaziar a dieta', 'Pronto. Dieta esvaziada.'],
    [workoutStore, 'o treino', 'Esvaziar o treino', 'Pronto. Treino esvaziado.'],
  ].filter(([s]) => s.isCustom());

  return (
    <>
      <EditorBar back="#dieta" title="Configurações" semVoltarNoPc />

      <PerformanceCard />

      {/* No computador, os cards ficam em duas colunas (no celular, uma embaixo da outra, na mesma ordem) */}
      <div className="settings-grid">
      <div className="settings-col">
      <AccountSection />

      <CaloriesSummary />

      <EdSection title="Acompanhar no dia" hint="O que aparece na tela da dieta, além das refeições.">
        <div className="track-opts">
          <Switch checked={prefs.frutas} onChange={(v) => set('frutas', v)} label="Frutas do dia" sub="ideal de 2 a 3 por dia" />
          <Switch
            checked={prefs.agua}
            onChange={(v) => set('agua', v)}
            label="Água do dia"
            sub={`meta de ${litros(metaAguaMl(perfil.sexo))} por dia`}
          />
        </div>
        {prefs.agua && (
          <p className="sec-hint">
            A meta de água segue o sexo informado em Calorias: 1,5 L para mulheres e 2 L para homens, em copos de {litros(COPO_ML)}.
          </p>
        )}
      </EdSection>

      </div>
      <div className="settings-col">
      <EdSection title="Aparência" fold>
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
        <div className="track-opts ap-switch">
          <Switch
            checked={prefs.avisos}
            onChange={(v) => set('avisos', v)}
            label="Mostrar os avisos"
            sub="as explicações com fontes no fim da dieta e do treino (água, frutas, refeições, mobilidade e cardio)"
          />
        </div>
      </EdSection>


      <ImportSection />

      <EdSection title="Dados" fold>
        <p className="ed-status">
          Para passar a sua dieta e o seu treino para outra pessoa, exporte um arquivo. Vão só a dieta e o treino montados,
          sem o calendário (os dias marcados). Quem usa o arquivo fica com o próprio calendário.
        </p>
        <div className="ed-actions">
          <ShareButtons />
        </div>
        {(fichas.length > 0 || dias > 0) && (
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
            {dias > 0 && (
              <button type="button" className="add-btn danger" onClick={esvaziarCalendario}>
                <Undo size={18} /> Esvaziar o calendário
              </button>
            )}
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
      </div>
      </div>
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
