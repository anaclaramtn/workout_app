// Modelo de texto para montar a dieta e o treino com a ajuda de uma IA.
// A pessoa cola este modelo e a própria lista numa IA, que devolve o modelo preenchido;
// o texto preenchido é lido por plan.js. Linhas que começam com ">" são instruções.

export const TEMPLATE = `> EVERYDAY: MODELO DE DIETA E TREINO
>
> INSTRUÇÕES PARA A IA
> Preencha este modelo com a dieta e o treino da lista que está no fim (ou na mensagem).
> Siga exatamente o formato abaixo. Os exemplos são só ilustração: troque pelos dados da lista.
> Responda só com o texto preenchido, sem comentários antes ou depois e sem blocos de código.
> Linhas que começam com ">" são instruções: pode apagá-las ou deixá-las, o app ignora.
>
> DIETA
> "Meta: 1400" (opcional): meta de calorias do dia.
> "# Refeição: Nome" começa uma refeição (ex.: Café da manhã, Almoço, Lanche da tarde, Jantar, Ceia).
> "- alimento | kcal": um alimento por linha, com a quantidade no começo,
>   ex.: "- 100 g de arroz branco cozido | 128". Use gramas sempre que souber.
>   Se não souber as calorias, deixe sem o número ("- 100 g de arroz branco cozido"):
>   o app procura na Tabela TACO.
> "## Opção: Nome" quando a refeição tem cardápios para escolher (ex.: Tapioca OU Cuscuz).
>   Os alimentos logo abaixo são dessa opção; os que vêm antes da primeira opção entram em todas.
> "Escolha: Nome" (opcional): nome da escolha entre as opções (ex.: Proteína).
> "+ Extra | kcal": caixinha opcional para marcar (ex.: "+ Whey | 120"; sem kcal, só marca).
> "Obs: texto": observação da refeição.
>
> TREINO
> "# Treino: Dia — Nome" começa o treino de um dia (ex.: "# Treino: Segunda — Inferiores").
>   Mesmo treino em vários dias: "# Treino: Segunda e Quinta — Inferiores".
>   Dias que não aparecem ficam como descanso.
> "## Seção" agrupa os exercícios (ex.: Aquecimento, Principal, Alongamento).
> "- Exercício | séries | observação", ex.: "- Agachamento livre | 4x10 | carga moderada".
>   Escreva "principal" na observação do exercício principal do dia.
>
> Se a lista tiver só a dieta, apague a parte do treino (e vice-versa).

Meta: 1400

# Refeição: Café da manhã
- 2 ovos mexidos | 150
- 1 fatia de pão integral | 70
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
+ Whey | 120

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

export function downloadTemplate() {
  const blob = new Blob([TEMPLATE], { type: 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'everyday-modelo.txt';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/** Copia o modelo; devolve false quando o navegador não deixa. */
export async function copyTemplate() {
  try {
    await navigator.clipboard.writeText(TEMPLATE);
    return true;
  } catch {
    return false;
  }
}
