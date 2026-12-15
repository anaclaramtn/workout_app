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
- **Calorias do dia** numa fita métrica com a meta: verde até 7% acima, amarelo até 12%, vermelho acima disso.
- **Refeições com opções** para escolher no dia, cada uma com a sua meta (a mesma regra de cores do dia). As feitas se recolhem.
- **Comi outra coisa / Fora do plano:** alimentos só daquele dia, sem mudar a ficha.
- **Frutas e água do dia (opcionais):** até 6 frutas, que não somam calorias, e copos de 500 ml com a meta pelo sexo (1,5 L ou 2 L).
- **Editar dieta** pelo celular, com busca na Tabela TACO e no Open Food Facts.

### Treino
- **Treino do dia** em blocos, com séries, progresso e "como fazer" (fotos e descrição de cada exercício).
- **Mobilidade e cardio:** todo dia de treino tem os dois; o cardio pede tipo e tempo (mínimo de 20 min). O treino só fica completo com exercícios, mobilidade e cardio.
- **Editar treino** pela semana, com busca de exercícios no wger.

### Acompanhamento
- **Semana no topo** que se enche conforme o dia é cumprido, e **calendário** do mês, que pode ser salvo como imagem.
- **Avisos com fontes** (água, frutas, refeições, mobilidade e cardio), a maioria estudos de 2020 para cá. Podem ser escondidos.

### Configurações
- **Calorias do dia:** estimativa pelo peso, idade, altura e treino, que pode virar a meta da dieta.
- **Acompanhar no dia** (frutas e água) e **Aparência** (tema, 8 cores, tamanho do texto e avisos).
- **Montar com IA:** um modelo com a sua meta para a IA montar dieta e treino, importado com prévia.
- **Conta (opcional)** com o Google, para usar em vários aparelhos.
- **Dados:** exportar a dieta e o treino para outra pessoa e esvaziar dieta, treino ou calendário, sempre com confirmação e opção de desfazer.
- **Sobre:** o tutorial do primeiro uso e como instalar o app (iPhone, Android ou computador).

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
- **Avisos (água, frutas, refeições, mobilidade e cardio):** as referências aparecem no próprio app, em "Saiba por quê".

## Licença

[MIT](LICENSE): pode usar, copiar e modificar o código, mantendo o aviso de licença. As imagens e descrições de terceiros (wger, free-exercise-db, Open Food Facts) seguem as licenças delas, citadas em [Fontes e créditos](#fontes-e-créditos).
