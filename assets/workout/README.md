# Treinos

Tudo o que aparece na aba **Treino** vem desta pasta.

> Esta é a **ficha padrão**. O botão "Editar" do app muda a ficha direto no celular. Depois disso, a ficha fica salva no aparelho e não segue mais estes arquivos, até você usar "Voltar ao padrão" no editor.

## `plano.md`

O treino da semana, que se repete toda semana:

```md
---
nome: Plano                   ← selo exibido no topo do treino
descanso: Domingo é dia de descanso.   ← mensagem dos dias sem treino
---
```

### Dias

Cada `##` é um dia. Use o **dia da semana** (repete toda semana) ou uma **data** (`AAAA-MM-DD`, só naquele dia), seguido de `|` e o título:

```md
## Segunda | Inferiores
> Foco quadríceps              ← subtítulo (opcional)

### Aquecimento e mobilidade   ← cada ### vira uma seção
- @W3                          ← insere um aquecimento de aquecimentos.md
- Rotação torácica | 8 por lado | Deitada de lado

### Treino
- ★ Agachamento livre | 4x6–8 | Pesado, descanso 2 min
- Panturrilha em pé | 4x15
```

Para uma seção ficar completa sem marcar tudo, coloque `| mínimo N` no título: `### Aquecimento e mobilidade | mínimo 3` fica completa com 3 itens marcados, e no contador do treino ela vale só 3.

Formato do exercício: `- Nome | séries x reps | observação` (séries e observação são opcionais; para pular as séries use `- Nome | | observação`).

Dias que não aparecem no plano são de descanso.

## `aquecimentos.md`

Blocos reutilizáveis. Cada `## NOME` pode ser usado num treino com `- @NOME`, e um bloco pode incluir outro:

```md
## W3
- @W2
- Ponte de glúteo | 15 reps | Deitada, ativação
```

> Mudou o nome de um exercício? As marcações já feitas nele (nos dias passados) deixam de aparecer marcadas.

## Fotos

As fotos de cada exercício ficam em [`../exercises/`](../exercises/README.md), numa pasta com o nome do exercício. Na aba Treino, toque no nome do exercício (onde aparece "Ver como fazer") para ver as fotos.
