import { Sources } from '../../ui/Sources.jsx';
import { Stretch } from '../../ui/icons.jsx';

// Aviso sobre mobilidade, aquecimento e alongamento, no fim da tela do treino. Estudos de 2020 para
// cá: aquecimento com movimento ajuda; alongamento parado longo tira um pouco da força máxima;
// não há evidência de que alongar previna lesões; alongar e treinar força aumentam a amplitude.
const FONTES = [
  ['Tipos de aquecimento e força explosiva: metanálise (BMC Sports Sci Med Rehabil, 2023)', 'https://pubmed.ncbi.nlm.nih.gov/37644585/'],
  ['Alongamento antes e perda de força: 83 estudos (J Sport Health Sci, 2024)', 'https://pubmed.ncbi.nlm.nih.gov/38735533/'],
  ['O que não sabemos sobre alongamento: 300 ensaios (Sports Medicine, 2024)', 'https://pubmed.ncbi.nlm.nih.gov/38457105/'],
  ['Alongamento por semanas e amplitude: 77 estudos (J Sport Health Sci, 2024)', 'https://pubmed.ncbi.nlm.nih.gov/37301370/'],
  ['Musculação ou alongamento para a amplitude (Healthcare, 2021)', 'https://pubmed.ncbi.nlm.nih.gov/33917036/'],
];

/** Por que fazer a mobilidade/aquecimento e como alongar sem atrapalhar o treino. */
export function MobilityNote() {
  return (
    <aside className="note" aria-label="Sobre mobilidade e alongamento">
      <span className="note-ico" aria-hidden="true"><Stretch size={20} /></span>
      <div className="note-body">
        <p className="note-title">Mobilidade e alongamento</p>
        <p className="note-desc">
          Uns 7 a 10 minutos de aquecimento com movimento antes do treino ajudam a render mais. Para alongar antes,
          prefira movimentos dinâmicos; os alongamentos parados e longos ficam melhor depois.
        </p>
        <details className="note-more">
          <summary>Saiba por quê</summary>
          <ul>
            <li>
              <b>Aquecer com movimento ajuda:</b> numa metanálise de 2023, o alongamento dinâmico (movimentos amplos e
              controlados) melhorou o salto e a corrida curta, com o melhor resultado entre 7 e 10 minutos. O
              alongamento parado sozinho piorou a corrida curta.
            </li>
            <li>
              <b>Alongamento parado antes do treino:</b> numa revisão de 2024 com 83 estudos, segurar o alongamento por
              mais de 60 segundos diminuiu a força máxima medida logo depois; salto e corrida curta não pioraram de forma
              significativa. Não há motivo para proibir alongar dentro de um aquecimento com movimento.
            </li>
            <li>
              <b>Lesões:</b> numa revisão de 2024 com 300 ensaios sobre alongamento em atletas, só 5 mediram lesões, e
              eles não mostram que alongar previna lesões. O aquecimento continua valendo pelo desempenho.
            </li>
            <li>
              <b>Amplitude de movimento:</b> alongar por 2 semanas ou mais aumenta a amplitude de forma duradoura (77
              estudos, 2024), mais com alongamento parado do que dinâmico. A musculação feita com amplitude completa deu
              ganhos parecidos aos do alongamento (2021).
            </li>
            <li>
              Dor que aparece sempre no mesmo movimento, ou que não passa, merece avaliação de um profissional.
            </li>
          </ul>
          <Sources fontes={FONTES} />
        </details>
      </div>
    </aside>
  );
}
