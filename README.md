# Everyday

[![Feito com o auxílio do Claude](https://img.shields.io/badge/feito%20com%20o%20aux%C3%ADlio%20do-Claude-D97757?logo=claude&logoColor=white)](https://claude.ai)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev)
[![PWA](https://img.shields.io/badge/PWA-instal%C3%A1vel-5A0FC8?logo=pwa&logoColor=white)](https://workoutapp-henna.vercel.app)
[![Vercel](https://img.shields.io/badge/deploy-Vercel-000000?logo=vercel&logoColor=white)](https://workoutapp-henna.vercel.app)
[![Último commit](https://img.shields.io/github/last-commit/anaclaramtn/workout_app?label=%C3%BAltimo%20commit)](https://github.com/anaclaramtn/workout_app/commits/main)

> **Um projeto pessoal, desenvolvido com o auxílio do [Claude](https://claude.ai).** O app tem um único objetivo: me ajudar a acompanhar melhor a minha dieta no dia a dia. As decisões são minhas, do que o app faz a como cada tela funciona, e eu testo cada mudança. O Claude entra como apoio na revisão do código. Não é, de forma alguma, um produto comercial ou um serviço de saúde: é uma ferramenta feita sob medida para mim.

App (PWA) para acompanhar a dieta, e também o treino, pelo celular: as refeições do dia, as calorias somadas a partir dos alimentos e a meta diária. Funciona sem conta, com os dados no aparelho; entrando com o Google (opcional), eles ficam também na sua conta e aparecem em todos os aparelhos.

**Acesse:** [workoutapp-henna.vercel.app](https://workoutapp-henna.vercel.app). No celular, dá para instalar na tela inicial.

<p align="center">
  <img src="docs/screenshots/dieta.png" alt="Tela da dieta: calorias do dia, fita métrica com a meta e as refeições" width="260">
  <img src="docs/screenshots/treino.png" alt="Tela do treino: exercícios do dia em blocos, com o progresso" width="260">
  <img src="docs/screenshots/calendario.png" alt="Calendário do mês, com cada dia pintado conforme o que foi cumprido" width="260">
</p>

## Sumário

- [Funcionalidades](#funcionalidades)
- [Privacidade e dados](#privacidade-e-dados)
- [Tecnologias](#tecnologias)
- [Rodar no computador](#rodar-no-computador)
- [Arquitetura](#arquitetura)
- [Publicar](#publicar)
- [Fontes e créditos](#fontes-e-créditos)

## Funcionalidades

### Dieta
- **Calorias do dia:** a soma do que foi marcado aparece numa fita métrica com a meta. A margem é de 7% da meta (verde: "meta cumprida"), até 12% fica em alerta e, acima disso, em vermelho.
- **Refeições com opções:** cada refeição pode ter alimentos fixos e opções para escolher no dia (ex.: tapioca ou pão de queijo). As refeições feitas se recolhem.
- **Comi outra coisa:** na própria tela do dia, cada refeição tem "+ Comi outra coisa" e, no fim, o cartão "Fora do plano". O alimento entra só naquele dia (a ficha não muda) e soma nas calorias na hora.
- **Frutas do dia:** um contador para marcar quantas frutas você comeu. Não entra na soma de calorias.
- **Editar pelo app:** "Editar dieta" monta a ficha pelo celular, com busca de alimentos na Tabela TACO e no Open Food Facts. Antes de digitar, a busca sugere os alimentos recentes e uma lista de rápidos em porções de casa (pão francês, ovo cozido, iogurte...), adicionados com um toque. A busca mostra só alimentos prontos (cozidos, grelhados, assados) e o leite líquido; crus, só os que se comem assim, como frutas e salada.
- **Beba água:** no fim da dieta, um lembrete de cerca de 1,5 L por dia para mulheres e 2 L para homens, em bebidas, e, em "Saiba por quê", o que os estudos dizem sobre fome, metabolismo e retenção de líquidos, com as fontes.

### Treino
- **Treino do dia:** os exercícios de cada dia da semana, em blocos, com séries e o progresso do dia. Todo dia de treino começa com "Mobilidade / aquecimento", para marcar quando foi feita.
- **Como fazer:** fotos e descrição de cada exercício, do catálogo do wger ou da pasta [`assets/exercises/`](assets/exercises/README.md).
- **Editar pelo app:** "Editar treino" monta a semana, com busca de exercícios no wger.

### Acompanhamento
- **Semana no topo:** cada dia se enche conforme o que foi cumprido. Tocar num dia abre ele; arrastar para o lado troca de semana.
- **Calendário:** o primeiro cartão das Configurações, "Seu desempenho", mostra os últimos 7 dias e leva ao mês inteiro, com um resumo do mês. O mês pode ser salvo como imagem PNG (no celular, abre o compartilhar).

### Configurações
- **Calorias do dia:** uma estimativa das calorias diárias (peso, idade, altura, meta de peso, intensidade e frequência dos exercícios, ritmo de perda), que pode virar a meta da dieta. Os valores são aproximados e não substituem um nutricionista.
- **Montar com IA:** depois de calcular as calorias, um modelo de texto com essa meta para colar numa IA junto com o que você come e o seu treino, em lista ou em texto livre. A IA monta a dieta dentro da meta (salada e frutas não contam) e explica cada mudança. A resposta é importada com uma prévia, que mostra os ajustes e o total do dia; os alimentos sem calorias são procurados na Tabela TACO.
- **Conta (opcional):** entrar com o Google, no tutorial ou nas Configurações, leva a dieta, o treino e os dias marcados para todos os aparelhos, em tempo real. Dá para continuar sem login.
- **Aparência:** tema claro, escuro ou automático, 8 cores e tamanho do texto.
- **Primeiro uso:** um tutorial de 4 passos e um aviso de como instalar o app no aparelho (iPhone, Android ou computador). Os dois podem ser abertos de novo em Configurações → Sobre.

## Privacidade e dados

- Tudo fica salvo no `localStorage` do aparelho, sem rastreamento.
- **Com login (opcional):** os dados também vão para o Firestore (Firebase), num espaço que só a sua conta lê e grava ([regras](firestore.rules)). Ao sair da conta, os dados continuam no aparelho. Como configurar: [docs/firebase.md](docs/firebase.md).
- O app começa vazio: a dieta com as refeições sem alimentos e o treino com a semana sem exercícios. Em [`assets/diet/`](assets/diet/README.md) fica só a meta inicial.
- **Backup:** nas Configurações dá para salvar e restaurar um arquivo com as fichas, as preferências e os dias marcados. Um aviso lembra quando faz tempo desde o último backup.
- "Esvaziar a dieta" e "Esvaziar o treino", nas Configurações, volta a dieta ou o treino ao começo.
- A internet é usada para buscar produtos no Open Food Facts e exercícios no wger e, com login, para sincronizar.

## Tecnologias

- [React 19](https://react.dev) e [Vite 8](https://vite.dev), sem biblioteca de rotas nem de estado (rotas por `#hash`, dados num `createStore` próprio)
- [Firebase](https://firebase.google.com) (Authentication e Firestore) para o login opcional, carregado só quando usado
- [vite-plugin-pwa](https://vite-pwa-org.netlify.app): instalável, funciona sem internet e se atualiza sozinho
- [marked](https://marked.js.org) para ler os arquivos `.md` de `assets/`

## Rodar no computador

Precisa do [Node.js](https://nodejs.org) 20.19 ou mais novo.

```sh
npm install
npm run dev        # abre em http://localhost:5173 e atualiza ao salvar
npm run build      # gera o site em dist/
npm run preview    # serve o dist/ (para testar o PWA)
npm run icons      # regera os ícones do app em public/
```

## Arquitetura

```
assets/
  diet/         meta inicial da dieta (dieta.md)
  exercises/    fotos dos exercícios, uma pasta por exercício
docs/
  screenshots/  imagens deste README
src/
  app/          casca do app: abas, rotas (#dieta, #treino, #config…), cabeçalho
  core/         sem React: datas, armazenamento (createStore), texto
  ui/           componentes visuais compartilhados: ícones, botões, campos, folha (Sheet)
  content/      lê a meta de assets/diet e as fotos dos exercícios
  features/
    day/        o que foi marcado em cada dia e o progresso da semana
    diet/       model.js (formato e calorias), store.js (ficha salva), telas,
                editor/ (editor + busca de alimentos), nutrition/ (TACO e Open Food Facts)
    workout/    model.js, store.js, telas, editor/ (editor + busca),
                exercises/ (API do wger)
    calendar/   calendário do mês e o cartão "Seu desempenho"
    calories/   estimativa das calorias diárias (cálculo + tela)
    backup/     salvar e restaurar em arquivo, lembrete de backup, proteção contra limpeza
    import/     modelo para a IA preencher e importação da dieta e do treino
    account/    login com o Google (Firebase) e sincronização entre aparelhos
    intro/      tutorial do primeiro uso e aviso de como instalar o app
    settings/   tela de Configurações e preferências de aparência
```

Cada feature tem a lógica em arquivos `.js` com funções puras (sem React), o que fica salvo num `store` e as telas por cima. Nomes de arquivos e de código ficam em inglês; os textos da tela, em português. Os editores, a tela de calorias e a tabela TACO só são baixados quando abertos.

## Publicar

Publicado na Vercel ([workoutapp-henna.vercel.app](https://workoutapp-henna.vercel.app)), ligada a este repositório: cada push na branch `main` gera uma nova versão do site. A Vercel detecta o Vite sozinha (comando `npm run build`, pasta `dist`).

## Fontes e créditos

- **Alimentos:** [Tabela TACO](https://nepa.unicamp.br/) (NEPA/UNICAMP) e [Open Food Facts](https://world.openfoodfacts.org) (ODbL). O leite líquido usa a média dos rótulos de leite UHT.
- **Exercícios:** [wger](https://wger.de) (imagens e descrições em CC BY-SA, com o crédito de cada uma no app) e as fotos de [`assets/exercises/`](assets/exercises/README.md), com as fontes listadas lá.
- **Água:** as referências aparecem no próprio app, em "Saiba por quê".
