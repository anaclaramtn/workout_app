import { AppleFruit } from '../../ui/icons.jsx';

// Aviso sobre o contador de frutas não somar calorias, no fim da tela da dieta.
const FONTES = [
  ['Fruta inteira, quanto se come e o peso: revisão (2019)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6518666/'],
  ['Frutas e mudança de peso em 133 mil adultos (2015)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4578962/'],
  ['OMS: alimentação saudável', 'https://www.who.int/news-room/fact-sheets/detail/healthy-diet'],
  ['Tabela TACO (calorias das frutas)', 'https://nepa.unicamp.br/'],
];

/** Por que as "Frutas do dia" não entram na soma de calorias. */
export function FruitNote() {
  return (
    <aside className="note" aria-label="Sobre as frutas do dia">
      <span className="note-ico" aria-hidden="true"><AppleFruit size={20} /></span>
      <div className="note-body">
        <p className="note-title">Frutas do dia não somam calorias</p>
        <p className="note-desc">
          É de propósito: a ideia é incentivar 2 a 3 frutas por dia, sem que elas pareçam “gastar” a sua meta.
        </p>
        <details className="note-more">
          <summary>Saiba por quê</summary>
          <ul>
            <li>
              <b>Poucas calorias, muita saciedade:</b> a fruta inteira tem muita água e fibra e poucas calorias para o
              volume (uma maçã ou uma banana fica perto de 50 a 100 kcal). Em estudos, comer fruta antes ou no lugar
              de outros alimentos fez as pessoas comerem menos depois.
            </li>
            <li>
              <b>O que os estudos mostram:</b> numa revisão de 2019, acrescentar fruta à dieta ajudou a manter o peso
              ou a perder um pouco. Num acompanhamento de mais de 130 mil adultos, quem passou a comer mais frutas
              ganhou menos peso ao longo dos anos, principalmente com frutas vermelhas, maçã e pera.
            </li>
            <li>
              <b>Recomendação:</b> a OMS recomenda pelo menos 400 g de frutas, verduras e legumes por dia, cerca de 5
              porções.
            </li>
            <li>
              <b>Quando vale contar:</b> fruta tem calorias, sim, e o açúcar natural também entra no total do dia.
              Se o peso estagnou, ou se você está ajustando cada caloria, várias porções grandes fazem diferença. Nesses
              casos, adicione as frutas como alimento na refeição, e aí elas entram na conta. Por isso o app mostra o
              ideal de 2 a 3 por dia.
            </li>
            <li>
              <b>Frutas mais calóricas:</b> abacate, coco e açaí (principalmente o adoçado) têm bem mais energia por
              porção do que morango, mamão ou maçã. Em 100 g, o coco tem cerca de 400 kcal, o abacate 96 e o açaí com
              xarope 110, contra 30 do morango, 40 do mamão e 56 da maçã. Essas, e também suco e fruta seca, é melhor
              adicionar como alimento.
            </li>
          </ul>
          <p className="note-src">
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
