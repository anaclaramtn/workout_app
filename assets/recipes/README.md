# Receitas e dieta

A aba **Dieta** começa com as refeições vazias (Café da manhã, Almoço, Lanche da tarde e Jantar). Os alimentos são adicionados pelo app, em **Editar dieta**: pela busca (Tabela TACO e Open Food Facts) ou como item manual. As calorias de cada refeição são sempre a soma dos alimentos.

Esta pasta guarda só a meta inicial e os molhos que aparecem no fim da página. Edite os arquivos `.md`, salve e o site se atualiza (no `npm run dev` na hora; no site publicado, depois da próxima publicação).

## `dieta.md`

```md
---
meta_kcal: 1400
---

Valores aproximados      ← nota exibida embaixo da barra de calorias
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
