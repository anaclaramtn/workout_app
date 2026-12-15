import { Sources } from '../../ui/Sources.jsx';
import { Droplet } from '../../ui/icons.jsx';

// Aviso sobre beber água, no fim da tela da dieta. Estudos de 2020 para cá: a necessidade de água
// varia muito e parte dela vem da comida; só beber mais água não emagrece, trocar bebida açucarada
// por água pode ajudar um pouco; beber mais diminui a vasopressina em quem bebe pouco.
// A meta de litros segue a referência oficial da EFSA (de 2010, ainda em vigor).
const FONTES = [
  ['Quanta água o corpo troca por dia: 5.604 pessoas em 23 países (Science, 2022)', 'https://pubmed.ncbi.nlm.nih.gov/36423296/'],
  ['Mais água e peso: revisão de 8 ensaios clínicos (Nutrients, 2024)', 'https://pubmed.ncbi.nlm.nih.gov/38612997/'],
  ['Mais água, menos vasopressina em quem bebe pouco (Scientific Reports, 2021)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8716535/'],
  ['EFSA: referência oficial de ingestão de água (2010, em vigor)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4472938/'],
];

/** "Beba água": lembrete curto, com o porquê e as fontes num "Saiba por quê". */
export function WaterNote() {
  return (
    <aside className="note" aria-label="Sobre beber água">
      <span className="note-ico" aria-hidden="true"><Droplet size={20} /></span>
      <div className="note-body">
        <p className="note-title">Beba água ao longo do dia</p>
        <p className="note-desc">
          Cerca de 1,5 litro por dia para mulheres e 2 para homens, em água e outras bebidas. Mais em dias de treino
          ou calor.
        </p>
        <details className="note-more">
          <summary>Saiba por quê</summary>
          <ul>
            <li>
              <b>Por que 1,5 litro:</b> a referência oficial europeia (EFSA) fala em 2 litros por dia para mulheres e
              2,5 para homens, contando toda a água do dia, inclusive a da comida. Um estudo de 2022 que mediu a água
              de 5.604 pessoas mostrou que a necessidade varia muito (com idade, tamanho, atividade e clima) e que só
              uma parte vem do que se bebe: o resto vem dos alimentos e do próprio metabolismo. Por isso a meta aqui é
              só do que você bebe, um pouco menor.
            </li>
            <li>
              <b>Peso:</b> numa revisão de 2024 com 8 ensaios clínicos em pessoas com sobrepeso, só aumentar a água não
              mudou o peso de forma significativa. Trocar refrigerante e sucos adoçados por água pode ajudar um pouco.
            </li>
            <li>
              <b>Retenção de líquidos:</b> quando você bebe pouco, o corpo libera mais vasopressina, o hormônio que faz
              os rins segurarem água. Num estudo de 2021 com pessoas que bebiam pouco, 1,5 litro a mais por dia, por 6
              semanas, baixou esse hormônio. A causa mais comum de inchaço, porém, é o excesso de sal.
            </li>
            <li>
              Quem tem doença nos rins ou no coração pode ter limite de líquidos: siga a orientação médica. Inchaço
              que não passa merece avaliação.
            </li>
          </ul>
          <Sources fontes={FONTES} />
        </details>
      </div>
    </aside>
  );
}
