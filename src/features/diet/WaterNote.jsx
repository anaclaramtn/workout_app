import { Droplet } from '../../ui/icons.jsx';

// Aviso sobre beber água, no fim da tela da dieta. O texto segue o que os estudos mostram,
// sem exagero: o efeito de "acelerar o metabolismo" não se confirmou; o que tem evidência é
// a água antes das refeições ajudar a comer menos, e a hidratação baixa elevar a vasopressina.
const FONTES = [
  ['EFSA: ingestão de água recomendada', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4472938/'],
  ['Água e gasto de energia: reavaliação (2015)', 'https://pubmed.ncbi.nlm.nih.gov/26690288/'],
  ['500 ml de água antes das refeições (2010)', 'https://pubmed.ncbi.nlm.nih.gov/19661958/'],
  ['Água antes das refeições na atenção primária (2015)', 'https://pubmed.ncbi.nlm.nih.gov/26237305/'],
  ['Mais água e menos vasopressina (2019)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6541888/'],
];

/** "Beba água": lembrete curto, com o porquê e as fontes num "Saiba por quê". */
export function WaterNote() {
  return (
    <aside className="water" aria-label="Sobre beber água">
      <span className="water-ico" aria-hidden="true"><Droplet size={20} /></span>
      <div className="water-body">
        <p className="water-title">Beba água ao longo do dia</p>
        <p className="water-text">
          Cerca de 1,5 litro por dia para mulheres e 2 para homens, em água e outras bebidas. Mais em dias de treino
          ou calor.
        </p>
        <details className="water-more">
          <summary>Saiba por quê</summary>
          <ul>
            <li>
              <b>Por que 1,5 litro:</b> a referência europeia (EFSA) fala em 2 litros por dia para mulheres e 2,5 para
              homens, mas esse é o total de água do dia, e de 20% a 30% dele já vem da comida (frutas, legumes, arroz,
              feijão, sopas). Por isso a meta aqui é só do que você bebe, um pouco menor e mais fácil de cumprir.
            </li>
            <li>
              <b>Fome e dieta:</b> beber cerca de 500 ml de água antes das refeições ajudou a comer menos e a perder
              de 1,3 a 2 kg a mais em 12 semanas, em estudos com dieta.
            </li>
            <li>
              <b>Metabolismo:</b> a água participa de todo o metabolismo, mas beber mais não “acelera” o gasto de
              energia de forma relevante. Um estudo de 2003 viu esse efeito, mas os estudos seguintes não repetiram.
            </li>
            <li>
              <b>Retenção de líquidos:</b> quando você bebe pouco, o corpo libera mais vasopressina, o hormônio que faz
              os rins segurarem água; beber mais diminui esse hormônio. A causa mais comum de inchaço, porém, é o
              excesso de sal.
            </li>
            <li>
              Quem tem doença nos rins ou no coração pode ter limite de líquidos: siga a orientação médica. Inchaço
              que não passa merece avaliação.
            </li>
          </ul>
          <p className="water-src">
            Fontes:{' '}
            {FONTES.map(([nome, url], i) => (
              <span key={url}>
                <a href={url} target="_blank" rel="noopener">{nome}</a>
                {i < FONTES.length - 1 ? ' · ' : ''}
              </span>
            ))}
          </p>
        </details>
      </div>
    </aside>
  );
}
