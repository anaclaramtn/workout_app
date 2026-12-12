# Receitas e dieta

Tudo o que aparece na aba **Dieta** (refeições, frutas e a seção de molhos no fim da página) vem desta pasta. Edite os arquivos `.md`, salve e o site se atualiza (no `npm run dev` na hora; no site publicado, depois da próxima publicação).

> Esta é a **ficha padrão**. O botão "Editar" do app muda a ficha direto no celular. Depois disso, a ficha fica salva no aparelho e não segue mais estes arquivos, até você usar "Voltar ao padrão" no editor. Os molhos só mudam por aqui.

Separe informações na mesma linha com `|` (barra vertical).

## `dieta.md`

```md
---
meta_kcal: 1400
---

Valores aproximados      ← nota exibida embaixo da barra de calorias
```

## `refeicoes/` — um arquivo por card da aba Dieta

A ordem dos cards segue o nome do arquivo (`01-…`, `02-…`). Não renomeie um arquivo depois de usar o app: o nome (sem o número) é usado para guardar o que você marcou.

```md
---
titulo: Almoço
kcal: 465                 ← calorias da refeição (opcional se as opções tiverem kcal)
---

Texto solto vira observação em letra menor.

## Ingredientes
- 4 colheres de sopa de arroz (100 g)

## Escolha: Proteína      ← botões para escolher; o texto depois de ":" é opcional
### Frango 120 g
### Tapioca | 320 kcal    ← a opção pode ter calorias próprias (substitui o kcal do topo)
- 60 g de goma            ← ingredientes que aparecem quando a opção é escolhida
- [ ] Com manteiga | +35 kcal   ← caixa extra que só aparece nessa opção

## Marcar
- [ ] Almocei             ← a PRIMEIRA caixa é a principal: soma as calorias e conta no % do dia
- [ ] Coloquei whey | +120 kcal | Opcional   ← caixa com calorias próprias e observação
- [ ] Salada no almoço
- [ ] Fruta no almoço | conta: frutas   ← marcada, soma 1 no contador "Frutas do dia" (e as kcal dele)
```

### Contador (ex.: frutas)

```md
---
titulo: Frutas do dia
tipo: contador
kcal_cada: 65
max: 8
ideal: 2-3
---
```

## `molhos/` — um arquivo por molho

```md
---
titulo: Maracujá
kcal: 50
---

Polpa de ½ maracujá, 1 colher de chá de azeite, sal e pimenta.
```

O texto abaixo do cabeçalho aceita markdown normal (listas, **negrito**, etc.).
