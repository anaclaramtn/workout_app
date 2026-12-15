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
- [Publicar](#publicar)
- [Fontes e créditos](#fontes-e-créditos)
- [Licença](#licença)

## Funcionalidades

### Dieta
- **Calorias do dia:** a soma do que foi marcado aparece numa fita métrica com a meta. A margem é de 7% da meta (verde: "meta cumprida"), até 12% fica em alerta e, acima disso, em vermelho.
- **Refeições com opções:** cada refeição pode ter alimentos fixos e opções para escolher no dia (ex.: tapioca ou pão de queijo). As refeições feitas se recolhem.
- **Comi outra coisa:** na própria tela do dia, cada refeição tem "+ Comi outra coisa" e, no fim, o cartão "Fora do plano". O alimento entra só naquele dia (a ficha não muda) e soma nas calorias na hora.
- **Meta de cada refeição:** a meta do dia é dividida entre as refeições (café 20–25%, almoço 30–35%, jantar 20–25%, lanches e ceia com o resto), e uma barrinha em cada refeição avisa quando ela passa 15% do ideal. Dá para definir a meta de uma refeição à mão, e a IA pode sugerir outra divisão. Frutas do dia e "Fora do plano" ficam de fora.
- **Frutas do dia:** um contador para marcar quantas frutas você comeu. Não entra na soma de calorias.
- **Editar pelo app:** "Editar dieta" monta a ficha pelo celular, com busca de alimentos na Tabela TACO e no Open Food Facts. Antes de digitar, a busca sugere os alimentos recentes e uma lista de rápidos em porções de casa (pão francês, ovo cozido, iogurte...), adicionados com um toque. A busca mostra só alimentos prontos (cozidos, grelhados, assados) e o leite líquido; crus, só os que se comem assim, como frutas e salada.
- **Avisos com fontes:** no fim da dieta, três avisos curtos, cada um com "Saiba por quê" e as fontes: beber cerca de 1,5 L de água por dia (mulheres) ou 2 L (homens), por que as frutas do dia não somam calorias e como é calculada a meta de cada refeição.

### Treino
- **Treino do dia:** os exercícios de cada dia da semana, em blocos, com séries e o progresso do dia. Todo dia de treino começa com "Mobilidade / aquecimento" e termina com "Cardio", onde se registra o tipo e o tempo. O treino só conta como completo com os exercícios, a mobilidade e o cardio.
- **Como fazer:** fotos e descrição de cada exercício, do catálogo do wger ou da pasta [`assets/exercises/`](assets/exercises/README.md).
- **Editar pelo app:** "Editar treino" monta a semana, com busca de exercícios no wger.

### Acompanhamento
- **Semana no topo:** cada dia se enche conforme o que foi cumprido. Tocar num dia abre ele; arrastar para o lado troca de semana.
- **Calendário:** o primeiro cartão das Configurações, "Seu desempenho", mostra os últimos 7 dias e leva ao mês inteiro, com um resumo do mês. O mês pode ser salvo como imagem PNG (no celular, abre o compartilhar).

### Configurações
- **Calorias do dia:** uma estimativa das calorias diárias (peso, idade, altura, meta de peso, intensidade e frequência dos exercícios, ritmo de perda), que pode virar a meta da dieta. Os valores são aproximados e não substituem um nutricionista.
- **Montar com IA:** depois de calcular as calorias, um modelo de texto com essa meta para colar numa IA junto com o que você come e o seu treino, em lista ou em texto livre. A IA monta a dieta dentro da meta (salada e frutas não contam), pode ajustar a meta de cada refeição à rotina e explica cada mudança. A resposta é importada com uma prévia, que mostra os ajustes e o total do dia; os alimentos sem calorias são procurados na Tabela TACO.
- **Conta (opcional):** entrar com o Google, no tutorial ou nas Configurações, leva a dieta, o treino e os dias marcados para todos os aparelhos, em tempo real. Dá para continuar sem login.
- **Aparência:** tema claro, escuro ou automático, 8 cores e tamanho do texto (3 tamanhos). O ícone do app tem versão clara e escura, conforme o tema do celular na hora de instalar.
- **Começar do zero:** "Esvaziar a dieta" e "Esvaziar o treino" voltam a ficha ao começo (o app já começa vazio).
- **Primeiro uso:** um tutorial curto (com o login opcional e os dois jeitos de registrar a dieta: ficha pronta ou dia a dia) e um aviso de como instalar o app (iPhone, Android ou computador). Os dois podem ser abertos de novo em Configurações → Sobre.

## Privacidade e dados

- **Sem login:** tudo fica só no aparelho (`localStorage` do navegador). Não há anúncios nem rastreamento.
- **Com login (opcional):** os dados também vão para o Firestore (Firebase), num espaço que só a sua conta lê e grava ([regras](firestore.rules)). Ao sair, eles continuam no aparelho.
- **Passar a ficha para alguém:** nas Configurações dá para exportar a dieta e o treino num arquivo e usar o arquivo de outra pessoa. O calendário (os dias marcados) não vai junto: quem usa o arquivo fica com o próprio calendário.
- **Internet:** só para buscar alimentos (Open Food Facts) e exercícios (wger) e, com login, para sincronizar.

## Tecnologias

- [React 19](https://react.dev) e [Vite 8](https://vite.dev), sem biblioteca de rotas nem de estado (rotas por `#hash`, dados num `createStore` próprio)
- [Firebase](https://firebase.google.com) (Authentication e Firestore) para o login opcional, carregado só quando usado
- [vite-plugin-pwa](https://vite-pwa-org.netlify.app): instalável, funciona sem internet e se atualiza sozinho

## Rodar no computador

Precisa do [Node.js](https://nodejs.org) 20.19 ou mais novo.

```sh
npm install
npm run dev        # abre em http://localhost:5173 e atualiza ao salvar
npm run build      # gera o site em dist/
npm run preview    # serve o dist/ (para testar o PWA)
npm run icons      # regera os ícones do app em public/
```

O login com o Google é opcional. Para usá-lo no computador, copie [`.env.example`](.env.example) para `.env.local` e preencha (passo a passo em [docs/firebase.md](docs/firebase.md)); sem isso, o app funciona normalmente, só sem a opção de login.

## Publicar

Publicado na Vercel ([workoutapp-henna.vercel.app](https://workoutapp-henna.vercel.app)), ligada a este repositório: cada push na branch `main` gera uma nova versão do site. A Vercel detecta o Vite sozinha (comando `npm run build`, pasta `dist`). A configuração do Firebase do site fica em [`.env.production`](.env.production) e o [`vercel.json`](vercel.json) faz o login passar pelo endereço do próprio site.

## Fontes e créditos

- **Alimentos:** [Tabela TACO](https://nepa.unicamp.br/) (NEPA/UNICAMP) e [Open Food Facts](https://world.openfoodfacts.org) (ODbL). O leite líquido usa a média dos rótulos de leite UHT.
- **Exercícios:** [wger](https://wger.de) (imagens e descrições em CC BY-SA, com o crédito de cada uma no app) e as fotos de [`assets/exercises/`](assets/exercises/README.md), com as fontes listadas lá.
- **Água, frutas e meta das refeições:** as referências aparecem no próprio app, em "Saiba por quê".

## Licença

[MIT](LICENSE): pode usar, copiar e modificar o código, mantendo o aviso de licença. As imagens e descrições de terceiros (wger, free-exercise-db, Open Food Facts) seguem as licenças delas, citadas em [Fontes e créditos](#fontes-e-créditos).
