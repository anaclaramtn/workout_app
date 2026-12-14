# Everyday

[![Feito com o auxílio do Claude](https://img.shields.io/badge/feito%20com%20o%20aux%C3%ADlio%20do-Claude-D97757?logo=claude&logoColor=white)](https://claude.ai)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev)
[![PWA](https://img.shields.io/badge/PWA-instal%C3%A1vel-5A0FC8?logo=pwa&logoColor=white)](https://workoutapp-henna.vercel.app)
[![Vercel](https://img.shields.io/badge/deploy-Vercel-000000?logo=vercel&logoColor=white)](https://workoutapp-henna.vercel.app)
[![Último commit](https://img.shields.io/github/last-commit/anaclaramtn/workout_app?label=%C3%BAltimo%20commit)](https://github.com/anaclaramtn/workout_app/commits/main)

> **Um projeto pessoal, desenvolvido com o auxílio do [Claude](https://claude.ai).** O app tem um único objetivo: me ajudar a acompanhar melhor a minha dieta no dia a dia. As decisões são minhas, do que o app faz a como cada tela funciona, e eu testo cada mudança. O Claude entra como apoio na revisão do código. Não é, de forma alguma, um produto comercial ou um serviço de saúde: é uma ferramenta feita sob medida para mim.

App (PWA) para acompanhar a dieta, e também o treino, pelo celular: as refeições do dia, as calorias somadas a partir dos alimentos e a meta diária. React + Vite; os dados ficam só no `localStorage` do aparelho, sem conta e sem servidor.

- **Calendário:** o primeiro cartão das Configurações, "Seu desempenho", mostra os últimos 7 dias e leva ao mês inteiro, com cada dia pintado conforme o quanto foi cumprido (completo, em parte ou nada) e um resumo do mês.
- **Calorias do dia:** nas Configurações, uma estimativa das calorias diárias (peso, idade, altura, meta de peso, intensidade e frequência dos exercícios), que pode virar a meta da dieta. Os valores são aproximados e não substituem um nutricionista.
- **Frutas do dia:** um contador na aba Dieta para marcar quantas frutas você comeu (não entra na soma de calorias).
- **Editar pelo app:** os botões "Editar dieta" e "Editar treino" mudam as fichas direto no celular, com busca de alimentos (calorias da Tabela TACO e do Open Food Facts) e de exercícios (catálogo do wger, com imagens).
- **Beba água:** no fim da dieta, um lembrete de cerca de 1,5 L por dia para mulheres e 2 L para homens, em bebidas, e, em "Saiba por quê", o que os estudos dizem sobre fome, metabolismo e retenção de líquidos, com as fontes.
- **Primeiro uso:** um tutorial de 4 passos explica como usar o app, e um aviso na tela inicial mostra como instalar no aparelho (iPhone, Android ou computador). Os dois podem ser abertos de novo em Configurações → Sobre.
- **Começa vazio:** a dieta começa com as refeições sem alimentos e o treino com a semana sem exercícios. Tudo é montado pelo app. Em [`assets/diet/`](assets/diet/README.md) fica só a meta inicial.
- **Montar com IA:** nas Configurações, depois de calcular as calorias do dia, um modelo de texto com essa meta para colar numa IA junto com a lista do que você come e do seu treino. A IA monta a dieta dentro da meta (salada e frutas não contam) e explica cada mudança que fizer na lista. A resposta é importada com uma prévia, que mostra os ajustes e o total do dia, e os alimentos sem calorias são procurados na Tabela TACO.
- **Fotos dos exercícios:** uma pasta por exercício em [`assets/exercises/`](assets/exercises/README.md)

As fichas ficam salvas no aparelho. Em "Editar → Esvaziar a ficha" (ou nas Configurações) ela volta a ficar vazia. O backup em arquivo (salvar e restaurar) fica na mesma tela.

## Arquitetura

```
assets/
  diet/         meta inicial da dieta (dieta.md)
  exercises/    fotos dos exercícios, uma pasta por exercício
src/
  app/          casca do app: abas, rotas (#dieta, #treino, #…/editar), cabeçalho
  core/         sem React: datas, armazenamento (createStore), texto
  ui/           componentes visuais compartilhados: ícones, botões, campos, folha (Sheet)
  content/      lê a meta de assets/diet e as fotos dos exercícios
  features/
    day/        o que foi marcado em cada dia e o progresso da semana
    diet/       model.js (formato e calorias), store.js (ficha salva), telas,
                editor/ (editor + busca de alimentos), nutrition/ (TACO e Open Food Facts)
    workout/    model.js, store.js, telas, editor/ (editor + busca),
                exercises/ (API do wger)
    calendar/   calendário do mês com o progresso de cada dia
    calories/   estimativa das calorias diárias (cálculo + seção das Configurações)
    backup/     salvar e restaurar em arquivo, lembrete de backup, proteção contra limpeza
    import/     modelo para a IA preencher e importação da dieta e do treino
    intro/      tutorial do primeiro uso e aviso de como instalar o app
    settings/   tela de Configurações e preferências de aparência
```

Cada feature tem a lógica em arquivos `.js` com funções puras (sem React), o que fica salvo num `store` e as telas por cima. Nomes de arquivos e de código ficam em inglês; os textos da tela, em português. Os editores e a tabela TACO só são baixados quando abertos.

## Rodar no computador

```sh
npm install
npm run dev        # abre em http://localhost:5173 e atualiza ao salvar
npm run build      # gera o site em dist/
npm run preview    # serve o dist/ (para testar o PWA)
```

## Publicar

Publicado na Vercel ([workoutapp-henna.vercel.app](https://workoutapp-henna.vercel.app)), ligada a este repositório: cada push na branch `main` gera uma nova versão do site.
A Vercel detecta o Vite sozinha (comando `npm run build`, pasta `dist`).

Os ícones do app ficam em `public/` e podem ser regerados com `npm run icons`.
