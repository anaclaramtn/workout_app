import { useRef } from 'react';
import { FICHA_KEYS, exportFicha, importFicha } from './share.js';
import { avisar, confirmar, desfazer } from '../../ui/feedback.jsx';
import { snapshotKeys } from '../../core/storage.js';
import { Download, Upload } from '../../ui/icons.jsx';

/** Exportar a ficha (dieta e treino) para outra pessoa e usar a ficha que alguém mandou. */
export function ShareButtons() {
  const file = useRef(null);
  const ehFicha = (k) => FICHA_KEYS.includes(k);

  const onFile = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    const ok = await confirmar({
      titulo: 'Usar esta ficha?',
      texto: 'A sua dieta e o seu treino serão trocados pelos do arquivo. O seu calendário continua como está. Logo depois dá para desfazer.',
      ok: 'Usar ficha',
    });
    if (!ok) return;
    const antes = snapshotKeys(ehFicha);
    for (const k of FICHA_KEYS) if (!(k in antes)) antes[k] = null;
    try {
      const veio = await importFicha(f);
      const o = veio.dieta && veio.treino ? 'Dieta e treino trocados' : veio.dieta ? 'Dieta trocada' : 'Treino trocado';
      desfazer(`Pronto. ${o}.`, antes, ehFicha);
    } catch (err) {
      avisar(err.message || 'Não foi possível ler o arquivo.');
    }
  };

  return (
    <>
      <button type="button" className="add-btn" onClick={exportFicha}>
        <Download size={18} /> Exportar dieta e treino
      </button>
      <button type="button" className="add-btn" onClick={() => file.current?.click()}>
        <Upload size={18} /> Usar ficha de outra pessoa
      </button>
      <input ref={file} type="file" accept="application/json,.json" hidden onChange={onFile} />
    </>
  );
}
