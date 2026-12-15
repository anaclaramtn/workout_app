import { Utensils } from '../../ui/icons.jsx';
import { MARGEM_LIMITE_PCT, MARGEM_OK_PCT } from './model.js';

// Aviso sobre a meta de cada refeição, no fim da tela da dieta.
const FONTES = [
  ['Mais calorias de manhã ou à noite: estudo de 2022 (Cell Metabolism)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9605877/'],
];

/** De onde vem o "ideal" de cada refeição e por que é só uma referência. */
export function MealTargetNote() {
  return (
    <aside className="note" aria-label="Sobre a meta de cada refeição">
      <span className="note-ico" aria-hidden="true"><Utensils size={20} /></span>
      <div className="note-body">
        <p className="note-title">Meta de cada refeição</p>
        <p className="note-desc">
          É uma referência para distribuir o dia, não uma regra: o que mais importa é o total do dia. As cores seguem a
          mesma margem do dia: até {MARGEM_OK_PCT}% acima do ideal está tudo certo, entre {MARGEM_OK_PCT}% e{' '}
          {MARGEM_LIMITE_PCT}% acima fica amarelo e passando de {MARGEM_LIMITE_PCT}% fica vermelho.
        </p>
        <details className="note-more">
          <summary>Como é calculada</summary>
          <ul>
            <li>
              <b>Divisão usada:</b> a mais comum na prática de nutrição. Café da manhã 20 a 25% da meta do dia, lanche
              da manhã 5 a 10%, almoço 30 a 35%, lanche da tarde 10 a 15%, jantar 20 a 25% e ceia cerca de 5%. Se você
              não faz alguma dessas refeições, a parte dela é dividida entre as outras.
            </li>
            <li>
              <b>Do seu jeito:</b> em Editar dieta, cada refeição pode ter a própria meta (por exemplo, um jantar maior
              em dia de treino à noite). As que ficam em branco dividem o resto da meta do dia. A IA também pode sugerir
              as metas quando monta a dieta.
            </li>
            <li>
              <b>O que os estudos mostram:</b> não há uma divisão comprovadamente melhor para emagrecer. Num estudo de
              2022, comer a maior parte das calorias de manhã ou à noite deu a mesma perda de peso; com o café da manhã
              maior, as pessoas sentiram menos fome ao longo do dia. Concentrar quase tudo numa refeição costuma deixar
              muita fome no resto do dia.
            </li>
            <li>
              <b>Fora da conta:</b> as frutas do dia e o que está em "Fora do plano" não entram na meta das refeições.
            </li>
          </ul>
          <p className="note-src">
            Fonte:{' '}
            {FONTES.map(([nome, url]) => (
              <a key={url} href={url} target="_blank" rel="noopener">{nome}</a>
            ))}
          </p>
        </details>
      </div>
    </aside>
  );
}
