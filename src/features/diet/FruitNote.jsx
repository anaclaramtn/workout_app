import { Sources } from '../../ui/Sources.jsx';
import { AppleFruit } from '../../ui/icons.jsx';

// Aviso sobre o contador de frutas não somar calorias, no fim da tela da dieta.
const FONTES = [
  ['OMS: alimentação saudável (recomendação atual)', 'https://www.who.int/news-room/fact-sheets/detail/healthy-diet'],
  ['Suco 100% de fruta e peso: 42 estudos (JAMA Pediatrics, 2024)', 'https://pubmed.ncbi.nlm.nih.gov/38227336/'],
  ['Tabela TACO, da Unicamp (calorias das frutas)', 'https://nepa.unicamp.br/'],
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
              <b>Poucas calorias para o volume:</b> a fruta inteira tem muita água e fibra. Pela Tabela TACO, 100 g de
              maçã têm 56 kcal, de mamão 40 e de morango 30; uma banana média fica perto de 80 a 100 kcal.
            </li>
            <li>
              <b>Recomendação:</b> a OMS recomenda pelo menos 400 g de frutas, verduras e legumes por dia, cerca de 5
              porções, para reduzir o risco de doenças crônicas e garantir fibra suficiente.
            </li>
            <li>
              <b>Suco não é fruta inteira:</b> numa revisão de 2024 com 42 estudos, cada copo a mais de suco 100% por
              dia veio com mais ganho de peso em crianças; em adultos, a ligação apareceu quando não se contavam as
              calorias do suco. Os autores recomendam limitar o suco. Por isso suco entra como alimento, não no contador.
            </li>
            <li>
              <b>Quando vale contar:</b> fruta tem calorias, sim, e o açúcar natural também entra no total do dia.
              Se o peso estagnou, ou se você está ajustando cada caloria, várias porções grandes fazem diferença. Nesses
              casos, adicione as frutas como alimento na refeição, e aí elas entram na conta. Por isso o app mostra o
              ideal de 2 a 3 por dia.
            </li>
            <li>
              <b>Frutas mais calóricas:</b> abacate, coco e açaí (principalmente o adoçado) têm bem mais energia por
              porção. Em 100 g, o coco tem cerca de 400 kcal, o abacate 96 e o açaí com xarope 110. Essas, e também
              suco e fruta seca, é melhor adicionar como alimento.
            </li>
          </ul>
          <Sources fontes={FONTES} />
        </details>
      </div>
    </aside>
  );
}
