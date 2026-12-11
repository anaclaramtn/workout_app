# Meu dia

App (PWA) para acompanhar dieta e treino pelo celular. React + Vite; os dados ficam no `localStorage` do aparelho.

- **Receitas e dieta:** edite os arquivos em [`assets/recipes/`](assets/recipes/README.md)
- **Treinos:** edite os arquivos em [`assets/workout/`](assets/workout/README.md)
- **Fotos dos exercícios:** uma pasta por exercício em [`assets/exercises/`](assets/exercises/README.md)

## Rodar no computador

```sh
npm install
npm run dev        # abre em http://localhost:5173 e atualiza ao salvar um .md
npm run build      # gera o site em dist/
npm run preview    # serve o dist/ (para testar o PWA)
```

## Publicar

Cada push na branch `main` publica o site no GitHub Pages (`.github/workflows/deploy.yml`).
Os ícones do app ficam em `public/` e podem ser regerados com `npm run icons`.
