# Meu dia

> **Um projeto pessoal, desenvolvido por mim com o auxílio do [Claude](https://claude.ai).** Este app tem um único objetivo: me ajudar a acompanhar melhor a minha dieta no dia a dia. As decisões são minhas: o que o app faz, como cada tela funciona e o que entra em cada versão. Eu acompanho e testo cada mudança. O Claude (assistente de IA da Anthropic) entra como apoio para escrever e revisar o código. Não é um produto comercial nem um serviço de saúde. É uma ferramenta feita sob medida para a minha rotina.

App (PWA) para acompanhar a dieta, e também o treino, pelo celular: as refeições do dia, as calorias somadas a partir dos alimentos e a meta diária. React + Vite; os dados ficam só no `localStorage` do aparelho, sem conta e sem servidor.

- **Calorias do dia:** nas Configurações, uma estimativa das calorias diárias (peso, idade, altura, meta de peso, intensidade e frequência dos exercícios), que pode virar a meta da dieta. Os valores são aproximados e não substituem um nutricionista.
- **Editar pelo app:** os botões "Editar dieta" e "Editar treino" mudam as fichas direto no celular, com busca de alimentos (calorias da Tabela TACO e do Open Food Facts) e de exercícios (catálogo do wger, com imagens).
- **Ficha padrão:** é o ponto de partida das fichas. Fica em [`assets/recipes/`](assets/recipes/README.md) (meta inicial e molhos; as refeições começam vazias) e [`assets/workout/`](assets/workout/README.md) (treino).
- **Fotos dos exercícios:** uma pasta por exercício em [`assets/exercises/`](assets/exercises/README.md)

Depois que uma ficha é editada no app, ela fica salva no aparelho e mudanças nos markdowns não aparecem mais nela. Em "Editar → Voltar ao padrão" ela volta a seguir os arquivos. O backup em arquivo (salvar e restaurar) fica na mesma tela.

## Arquitetura

```
src/
  app/          casca do app: abas, rotas (#dieta, #treino, #…/editar), cabeçalho, backup
  core/         sem React: datas, armazenamento (createStore), texto, backup
  ui/           componentes visuais compartilhados: ícones, botões, campos, folha (Sheet)
  content/      lê os markdowns de assets/ e monta a ficha padrão
  features/
    day/        o que foi marcado em cada dia e o progresso da semana
    diet/       model.js (formato e calorias), store.js (ficha salva), telas,
                editor/ (editor + busca de alimentos), nutrition/ (TACO e Open Food Facts)
    workout/    model.js, store.js, telas, editor/ (editor + busca),
                exercises/ (API do wger)
```

Cada feature tem um `model.js` com funções puras (sem React), um `store.js` com a ficha salva e as telas por cima. Os editores e a tabela TACO só são baixados quando abertos.

## Rodar no computador

```sh
npm install
npm run dev        # abre em http://localhost:5173 e atualiza ao salvar um .md
npm run build      # gera o site em dist/
npm run preview    # serve o dist/ (para testar o PWA)
```

## Publicar

Publicado na Vercel, ligada a este repositório: cada push na branch `main` gera uma nova versão do site.
A Vercel detecta o Vite sozinha (comando `npm run build`, pasta `dist`).

Os ícones do app ficam em `public/` e podem ser regerados com `npm run icons`.
