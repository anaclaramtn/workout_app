import { Sources } from '../../ui/Sources.jsx';
import { Info } from '../../ui/icons.jsx';
import { calcular, FIBRA_DIA, perfilStore } from '../calories/calories.js';
import { prefsStore } from '../settings/prefs.js';
import { avaliar, nutrientesDoDia, useNutrientes } from './nutrients.js';

const FONTES = [
  ['Proteína acima da RDA preserva massa magra ao perder peso (Advances in Nutrition, 2020)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7231581/'],
  ['Proteína e massa magra com musculação: 74 ensaios clínicos (J Cachexia Sarcopenia Muscle, 2022)', 'https://pubmed.ncbi.nlm.nih.gov/35187864/'],
  ['OMS: pelo menos 25 g de fibras por dia (2023)', 'https://www.who.int/publications/i/item/9789240073593'],
  ['Proteína e fibra dos alimentos: Tabela TACO (NEPA/UNICAMP)', 'https://nepa.unicamp.br/'],
];

const um = (x) => (Math.round(x * 10) / 10).toLocaleString('pt-BR');

/**
 * Aviso vermelho, no fim da dieta, quando a proteína ou as fibras do que já foi comido estão baixas.
 * Não some com a chave "Mostrar os avisos": é um alerta sobre o dia, não uma explicação.
 */
export function NutrientAlert({ diet, day }) {
  useNutrientes(); // re-renderiza quando a TACO terminar de carregar
  const perfil = perfilStore.use();
  const { frutas } = prefsStore.use();
  const r = calcular(perfil);
  const t = nutrientesDoDia(diet, day, { frutas });
  const av = avaliar(t, diet.metaKcal, r?.proteina);
  if (!av || (!av.protBaixa && !av.fibraBaixa)) return null;
  const ambos = av.protBaixa && av.fibraBaixa;
  return (
    <aside className="note alert" role="status" aria-label="Proteína ou fibras baixas">
      <span className="note-ico" aria-hidden="true"><Info size={20} /></span>
      <div className="note-body">
        <p className="note-title">
          {ambos ? 'Proteína e fibras baixas hoje' : av.protBaixa ? 'Proteína baixa hoje' : 'Fibras baixas hoje'}
        </p>
        {av.protBaixa && (
          <p className="note-desc">
            <b>Proteína:</b> cerca de {av.prot} g até agora; para o que você já comeu, o mínimo seria uns {av.protMin} g.
            Ovo, frango, peixe, carne magra, feijão, lentilha, iogurte e queijo ajudam.
          </p>
        )}
        {av.fibraBaixa && (
          <p className="note-desc">
            <b>Fibras:</b> cerca de {av.fibra} g até agora; no ritmo de {FIBRA_DIA} g por dia, seriam uns {av.fibraMin} g.
            Feijão, lentilha, aveia, pão e arroz integrais, frutas, verduras e legumes ajudam.
          </p>
        )}
        <details className="note-more">
          <summary>Como é calculado</summary>
          <ul>
            <li>
              <b>Proteína:</b> {r?.proteina
                ? `a sua faixa é de ${r.proteina.min} a ${r.proteina.max} g por dia (${r.proteina.alvo} g como referência), pelo peso e treinos informados em Calorias.`
                : 'sem o seu peso em Calorias, o mínimo usado é 10% das calorias do dia vindo de proteína.'}{' '}
              Mais do que ~1,6 g por kg não trouxe ganho que valha nos estudos: não é preciso exagerar.
            </li>
            <li>
              <b>Fibras:</b> a OMS recomenda pelo menos {FIBRA_DIA} g por dia para adultos. Cada fruta marcada conta ~2 g.
            </li>
            <li>
              <b>Como o app soma:</b> pela proteína e fibra de cada alimento (TACO ou rótulo), proporcional ao que já
              foi comido. Itens só com nome e calorias não entram, então o valor é aproximado.
            </li>
          </ul>
          <p className="nut-head">O que entrou hoje</p>
          <ul className="nut-list">
            {t.lista.map((x, i) => (
              <li key={i}>
                <span className="nut-txt">{x.texto}</span>
                <span className="nut-val">{x.p == null ? 'sem dados' : `${um(x.p)} g prot. · ${um(x.f)} g fibra`}</span>
              </li>
            ))}
            {t.frutas > 0 && (
              <li>
                <span className="nut-txt">{t.frutas} {t.frutas === 1 ? 'fruta marcada' : 'frutas marcadas'}</span>
                <span className="nut-val">~{um(t.fibraFrutas)} g fibra</span>
              </li>
            )}
          </ul>
          <Sources fontes={FONTES} />
        </details>
      </div>
    </aside>
  );
}
