import { Chip } from '../../ui/controls.jsx';
import { EdSection, EditorBar } from '../../ui/form.jsx';
import { Check, Undo } from '../../ui/icons.jsx';
import { BackupButtons } from '../../app/BackupButtons.jsx';
import { dietStore } from '../diet/store.js';
import { workoutStore } from '../workout/store.js';
import { COLORS, prefsStore, TEXT_SIZES, THEMES } from './prefs.js';

/** #config: só o essencial (aparência, dados e créditos). */
export default function SettingsPage() {
  const prefs = prefsStore.use();
  dietStore.use();
  workoutStore.use();
  const set = (k, v) => prefsStore.update((p) => { p[k] = v; });

  const fichas = [
    [dietStore, 'a ficha de dieta', 'Voltar a dieta ao padrão'],
    [workoutStore, 'a ficha de treino', 'Voltar o treino ao padrão'],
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

      <EdSection title="Dados">
        <p className="ed-status">
          Tudo fica salvo só neste aparelho. Salve um backup de vez em quando para não perder nada ao trocar ou limpar o celular.
        </p>
        <div className="ed-actions">
          <BackupButtons />
        </div>
        {fichas.length > 0 && (
          <div className="ed-actions">
            {fichas.map(([s, nome, label]) => (
              <button
                key={s.key}
                type="button"
                className="add-btn danger"
                onClick={() => window.confirm(`Voltar ${nome} para o padrão? As suas alterações serão perdidas.`) && s.reset()}
              >
                <Undo size={18} /> {label}
              </button>
            ))}
          </div>
        )}
      </EdSection>

      <EdSection title="Sobre">
        <p className="ed-status">Meu dia: dieta e treino do dia. Valores de calorias são aproximados.</p>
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
