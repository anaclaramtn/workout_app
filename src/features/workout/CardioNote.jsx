import { Sources } from '../../ui/Sources.jsx';
import { Pulse } from '../../ui/icons.jsx';

// Aviso sobre cardio, no fim da tela do treino: a recomendação da OMS (2020) e o que estudos de
// 2020 para cá mostram sobre saúde e peso, sem prometer mais do que a evidência sustenta.
const FONTES = [
  ['OMS: recomendações de atividade física (Br J Sports Med, 2020)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7719906/'],
  ['Condicionamento aeróbico e saúde: 26 revisões, 199 coortes (Br J Sports Med, 2024)', 'https://pubmed.ncbi.nlm.nih.gov/38599681/'],
  ['Passos por dia e mortalidade: 15 coortes (Lancet Public Health, 2022)', 'https://pubmed.ncbi.nlm.nih.gov/35247352/'],
  ['Exercício aeróbico e perda de peso: 116 ensaios (JAMA Netw Open, 2024)', 'https://pubmed.ncbi.nlm.nih.gov/39724371/'],
  ['Exercício, perda de peso e massa magra: 12 revisões (Obesity Reviews, 2021)', 'https://pubmed.ncbi.nlm.nih.gov/33955140/'],
];

/** Quanto cardio fazer na semana e por quê. */
export function CardioNote() {
  return (
    <aside className="note" aria-label="Sobre cardio">
      <span className="note-ico" aria-hidden="true"><Pulse size={20} /></span>
      <div className="note-body">
        <p className="note-title">Cardio: de 150 a 300 minutos por semana</p>
        <p className="note-desc">
          É a recomendação da OMS para adultos, em intensidade moderada (caminhada rápida, bike, elíptico), além da
          musculação. Uns 30 minutos nos dias de treino, mais caminhadas nos outros, já chegam lá.
        </p>
        <details className="note-more">
          <summary>Saiba por quê</summary>
          <ul>
            <li>
              <b>Quanto:</b> a OMS recomenda de 150 a 300 minutos por semana de atividade moderada, ou de 75 a 150 de
              intensa, além de musculação, e diz que qualquer quantidade já é melhor do que nada.
            </li>
            <li>
              <b>Coração e longevidade:</b> numa revisão de 2024 que reuniu 199 estudos, ter condicionamento aeróbico
              alto veio com cerca de metade do risco de morte de quem tem condicionamento baixo; cada degrau a mais
              (1 MET) veio com 11% a 17% menos risco.
            </li>
            <li>
              <b>Caminhar também conta:</b> em 15 grupos acompanhados por anos, quem andava mais passos por dia morreu
              menos: no grupo que mais andava, o risco foi cerca de metade do grupo que menos andava. O benefício se
              estabiliza perto de 6 a 8 mil passos por dia depois dos 60 anos e de 8 a 10 mil antes.
            </li>
            <li>
              <b>Peso:</b> numa metanálise de 2024 com 116 ensaios, cada 30 minutos de aeróbico por semana veio com cerca
              de 0,5 kg a menos, e uma diferença que conta pediu mais de 150 minutos por semana. Junto com a dieta, o
              efeito soma; a musculação ajuda a não perder massa magra enquanto o peso cai (2021).
            </li>
            <li>
              Quem tem doença do coração, pressão alta sem controle ou sente dor no peito, tontura ou falta de ar fora do
              comum no esforço deve conversar com um médico antes de aumentar o cardio.
            </li>
          </ul>
          <Sources fontes={FONTES} />
        </details>
      </div>
    </aside>
  );
}
