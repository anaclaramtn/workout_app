// Modelo de texto para montar a dieta e o treino com a ajuda de uma IA.
// A pessoa cola este modelo e a própria lista numa IA, que devolve o modelo preenchido;
// o texto preenchido é lido por plan.js. Linhas que começam com ">" são instruções ou
// comentários da IA: o app não importa, mas mostra os "> AJUSTE:" na prévia.
//
// O modelo leva a meta de calorias calculada em Configurações → Calorias do dia, então
// só pode ser copiado/baixado depois desse cálculo.

import { MARGEM_OK_PCT, margens } from '../diet/model.js';

const fmt = (n) => Math.round(n).toLocaleString('pt-BR');
const kg = (n) => n.toLocaleString('pt-BR', { maximumFractionDigits: 2 });

/** Frase do objetivo, a partir do resultado de calcular() em calories.js. */
function objetivo(r) {
  if (r.objetivo === 'perder') return `perder cerca de ${kg(r.kgSemana)} kg por semana`;
  if (r.objetivo === 'ganhar') return `ganhar cerca de ${kg(r.kgSemana)} kg por semana`;
  return 'manter o peso';
}

/** Monta o modelo com a meta do dia (r = resultado do cálculo de calorias). */
export function buildTemplate(r) {
  const meta = r.meta;
  const margem = margens(meta).ok;
  return `> EVERYDAY: MODELO DE DIETA E TREINO
>
> META DA PESSOA: ${fmt(meta)} kcal por dia, para ${objetivo(r)}.
> (Calculada no app pelo peso, altura, idade e treinos. Margem aceita: ${MARGEM_OK_PCT}% da meta, ${fmt(margem)} kcal, para cima ou para baixo.)
> Salada (folhas e legumes crus) e frutas NÃO contam calorias no app:
>   - salada entra como extra sem calorias ("+ Salada");
>   - frutas não entram nas refeições: o app tem um contador de frutas do dia à parte.
>
> INSTRUÇÕES PARA A IA
> 1. Preencha este modelo com a dieta e o treino da lista que está no fim (ou na mensagem).
>    Os exemplos abaixo são só ilustração: troque pelos dados da lista.
> 2. A dieta precisa caber na meta: a soma de uma refeição de cada tipo (qualquer opção escolhida)
>    deve ficar entre ${fmt(meta - margem)} e ${fmt(meta + margem)} kcal. Divida a meta entre as refeições.
> 3. Opções da mesma refeição devem ter calorias parecidas (diferença de até ~50 kcal), para que
>    qualquer escolha mantenha o dia na meta.
> 4. Se a lista tiver algo que não cabe na meta ou não é saudável para comer todo dia
>    (ex.: fast-food, fritura, refrigerante, doce todos os dias, porções muito grandes),
>    NÃO copie sem pensar: ajuste (troque, diminua a porção, transforme em opção ocasional)
>    e avise.
> 5. Toda mudança na lista da pessoa tem que ser explícita. No começo da resposta, escreva
>    uma linha "> AJUSTE:" para cada mudança, dizendo o que mudou e por quê. Exemplos:
>    > AJUSTE: Café da manhã: as 5 coisas da lista viraram 3 opções diferentes (Tapioca, Pão com ovo,
>      Iogurte com aveia), porque comer tudo junto daria cerca de 900 kcal, bem acima da meta.
>    > AJUSTE: Almoço: troquei batata frita por batata cozida (de ~310 para ~130 kcal), porque
>      fritura todo dia não cabe na meta.
>    > AJUSTE: Jantar: McDonald's todo dia ficaria em ~1.100 kcal só no jantar; virou uma opção
>      de jantar leve e o lanche ficou como sugestão para 1 vez por semana, fora da ficha.
>    Se não precisou mudar nada, escreva "> AJUSTE: nenhum, a lista já cabia na meta.".
> 6. Depois das linhas de ajuste, responda só com o modelo preenchido, sem outros comentários
>    e sem blocos de código. Linhas que começam com ">" não são importadas pelo app.
>
> FORMATO DA DIETA
> "Meta: ${meta}": deixe esta linha como está.
> "# Refeição: Nome" começa uma refeição (ex.: Café da manhã, Almoço, Lanche da tarde, Jantar, Ceia).
> "- alimento | kcal": um alimento por linha, com a quantidade no começo,
>   ex.: "- 100 g de arroz branco cozido | 128". Use gramas sempre que possível.
>   Se não souber as calorias, deixe sem o número ("- 100 g de arroz branco cozido"):
>   o app procura na Tabela TACO.
> "## Opção: Nome" quando a refeição tem cardápios para escolher (ex.: Tapioca OU Cuscuz).
>   Os alimentos logo abaixo são dessa opção; os que vêm antes da primeira opção entram em todas.
> "Escolha: Nome" (opcional): nome da escolha entre as opções (ex.: Proteína).
> "+ Extra | kcal": caixinha opcional para marcar (ex.: "+ Whey | 120"; "+ Salada" sem kcal).
> "Obs: texto": observação da refeição.
>
> FORMATO DO TREINO
> "# Treino: Dia — Nome" começa o treino de um dia (ex.: "# Treino: Segunda — Inferiores").
>   Mesmo treino em vários dias: "# Treino: Segunda e Quinta — Inferiores".
>   Dias que não aparecem ficam como descanso.
> "## Seção" agrupa os exercícios (ex.: Aquecimento, Principal, Alongamento).
> "- Exercício | séries | observação", ex.: "- Agachamento livre | 4x10 | carga moderada".
>   Escreva "principal" na observação do exercício principal do dia.
>
> Se a lista tiver só a dieta, apague a parte do treino (e vice-versa).

> AJUSTE: (exemplo) Café da manhã: pão francês com manteiga e tapioca viraram duas opções, porque juntos passavam da meta.

Meta: ${meta}

# Refeição: Café da manhã
## Opção: Tapioca
- 60 g de tapioca | 210
- 50 g de ovo cozido | 73
## Opção: Pão com ovo
- 1 pão francês (50 g) | 150
- 50 g de ovo mexido | 100
Obs: Café sem açúcar

# Refeição: Almoço
Escolha: Proteína
- 100 g de arroz branco cozido | 128
- 140 g de feijão carioca cozido | 106
## Opção: Frango
- 120 g de peito de frango grelhado | 191
## Opção: Carne
- 100 g de patinho grelhado | 219
+ Salada

# Refeição: Jantar
- 1 omelete de 2 ovos com queijo | 250
+ Salada

# Treino: Segunda e Quinta — Inferiores
## Aquecimento
- Bike | 5 min
## Principal
- Agachamento livre | 4x10 | principal
- Leg press | 3x12 | carga moderada

# Treino: Terça — Superiores
## Principal
- Supino com halteres | 3x10
- Remada baixa | 3x12

> MINHA LISTA (cole abaixo o que você come e o seu treino, do jeito que estiver escrito):

`;
}

export function downloadTemplate(text) {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'everyday-modelo.txt';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/** Copia o modelo; devolve false quando o navegador não deixa. */
export async function copyTemplate(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
