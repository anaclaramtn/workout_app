// Modelo de texto para montar a dieta e o treino com a ajuda de uma IA.
// A pessoa cola este modelo e a própria lista numa IA, que devolve o modelo preenchido;
// o texto preenchido é lido por plan.js. Linhas que começam com ">" são instruções ou
// comentários da IA: o app não importa, mas mostra os "> AJUSTE:" na prévia.
//
// O modelo leva a meta de calorias calculada em Configurações → Calorias do dia, então
// só pode ser copiado/baixado depois desse cálculo.

import { MARGEM_LIMITE_PCT, MARGEM_OK_PCT, margens } from '../diet/model.js';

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
> 1. No fim desta mensagem a pessoa conta o que come e como treina, do jeito dela: pode ser uma
>    lista, um texto corrido, frases soltas, áudio transcrito, tudo misturado e sem quantidades.
>    Exemplos do que pode vir:
>      "no café costumo comer pão com ovo ou tapioca, às vezes cuscuz com queijo"
>      "almoço é sempre arroz, feijão e salada, a carne varia entre frango, carne moída e peixe"
>      "à tarde belisco bolacha" / "janto o que sobrou do almoço" / "fim de semana como pizza"
>      "faço musculação segunda, quarta e sexta: perna na segunda, braço na quarta..."
>    Interprete tudo e transforme no formato abaixo. Os exemplos do modelo são só ilustração:
>    troque pelos dados da pessoa. Não faça perguntas: decida o mais provável e registre a
>    decisão numa linha "> AJUSTE:" (item 7).
> 2. Hábitos com alternativas ("ou", "às vezes", "depende do dia", "varia entre") viram OPÇÕES
>    da refeição ("## Opção: Nome"). O que ela come sempre, em qualquer opção, fica antes da
>    primeira opção. Ex.: "arroz, feijão e uma carne que varia" → arroz e feijão fixos +
>    uma opção para cada carne, com "Escolha: Proteína".
> 3. Monte de 2 a 4 opções por refeição, quando fizer sentido, a partir do que a pessoa contou:
>    se ela citou só uma coisa para uma refeição, sugira mais 1 ou 2 opções no mesmo estilo
>    (mesmos tipos de alimento, mesmo preparo, nada que ela não comeria) e avise no AJUSTE.
> 4. Sem quantidade, use porções caseiras comuns convertidas em gramas (ex.: 1 pão francês = 50 g,
>    1 concha de feijão = 140 g, 1 filé de frango = 120 g) e ajuste as porções para caber na meta.
> 5. A dieta precisa caber na meta: a soma de uma refeição de cada tipo (qualquer opção escolhida)
>    deve ficar entre ${fmt(meta - margem)} e ${fmt(meta + margem)} kcal. Divida a meta entre as refeições.
>    Opções da mesma refeição devem ter calorias parecidas (diferença de até ~50 kcal), para que
>    qualquer escolha mantenha o dia na meta.
> 5b. Meta de cada refeição (opcional): o app divide a meta do dia sozinho (café 20–25%, lanche
>    da manhã 5–10%, almoço 30–35%, lanche da tarde 10–15%, jantar 20–25%, ceia ~5%) e avisa
>    quando uma refeição passa ${MARGEM_OK_PCT}% do ideal dela (vermelho acima de ${MARGEM_LIMITE_PCT}%). Se a rotina da pessoa pedir outra divisão
>    (ex.: treina à noite e janta mais, não toma café da manhã, faz um lanche grande), escreva
>    "Meta: N" dentro da refeição, logo abaixo do "# Refeição", e explique num "> AJUSTE:".
>    As metas das refeições devem somar a meta do dia. Se a divisão padrão servir, não escreva.
> 6. Se algo não cabe na meta ou não é saudável para todo dia (ex.: fast-food, fritura,
>    refrigerante, doce todos os dias, porções muito grandes, "belisco o dia todo"), NÃO copie
>    sem pensar: ajuste (troque, diminua a porção, transforme em opção ocasional) e avise.
> 7. Toda mudança, suposição ou sugestão tem que ser explícita. No começo da resposta, escreva
>    uma linha "> AJUSTE:" para cada uma, dizendo o que foi feito e por quê. Exemplos:
>    > AJUSTE: Café da manhã: "pão com ovo ou tapioca, às vezes cuscuz" virou 3 opções
>      (Pão com ovo, Tapioca, Cuscuz com queijo), com porções para dar ~300 kcal cada.
>    > AJUSTE: Café da manhã: as 5 coisas da lista juntas dariam ~900 kcal, bem acima da meta;
>      viraram 3 opções diferentes em vez de uma refeição só.
>    > AJUSTE: Lanche: você citou só iogurte; sugeri também "Pão integral com queijo" no mesmo estilo.
>    > AJUSTE: Almoço: troquei batata frita por batata cozida (de ~310 para ~130 kcal), porque
>      fritura todo dia não cabe na meta.
>    > AJUSTE: Jantar: McDonald's todo dia ficaria em ~1.100 kcal só no jantar; virou uma opção
>      de jantar leve e o lanche ficou como algo ocasional, fora da ficha.
>    > AJUSTE: Jantar: você treina à noite, então o jantar ficou com meta de 450 kcal (mais que o
>      padrão) e o café da manhã com 250.
>    > AJUSTE: Treino: você não disse as séries; usei 3x10 a 3x12, que é o comum para musculação.
>    Se não precisou mudar nada, escreva "> AJUSTE: nenhum, o que você contou já cabia na meta.".
> 8. Depois das linhas de ajuste, responda só com o modelo preenchido, sem outros comentários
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
> "Meta: N" dentro de uma refeição (opcional): kcal ideais dessa refeição (ver item 5b).
>
> FORMATO DO TREINO
> "# Treino: Dia — Nome" começa o treino de um dia (ex.: "# Treino: Segunda — Inferiores").
>   Mesmo treino em vários dias: "# Treino: Segunda e Quinta — Inferiores".
>   Dias que não aparecem ficam como descanso.
> "## Seção" agrupa os exercícios (ex.: Principal, Acessórios, Core).
>   Não crie seção de cardio nem de mobilidade: o app já tem, em todo dia de treino, a
>   "Mobilidade / aquecimento" e o "Cardio" (a pessoa registra o tipo e o tempo no dia).
>   Se a pessoa contar o cardio que faz, cite o tempo sugerido num "> AJUSTE".
> "- Exercício | séries | observação", ex.: "- Agachamento livre | 4x10 | carga moderada".
>   Escreva "principal" na observação do exercício principal do dia.
>
> Se a pessoa falar só da dieta, apague a parte do treino (e vice-versa).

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
## Principal
- Agachamento livre | 4x10 | principal
- Leg press | 3x12 | carga moderada

# Treino: Terça — Superiores
## Principal
- Supino com halteres | 3x10
- Remada baixa | 3x12

> SOBRE MIM: escreva abaixo, do seu jeito, o que você costuma comer em cada refeição (o que
> varia, o que é sempre igual, o que come às vezes) e como é o seu treino. Pode ser lista ou texto.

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
