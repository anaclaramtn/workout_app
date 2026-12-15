# Login com o Google (Firebase)

O login é opcional. Sem ele, os dados ficam só no navegador, como sempre. Com ele, cada
mudança vai para o Firestore em `users/{uid}/keys/{chave}` e aparece nos outros aparelhos.
As [regras](../firestore.rules) deixam cada pessoa ler e gravar só os próprios dados.

## Configuração

Projeto: **everyday-workout-app**. Os valores do app Web estão em [`.env.production`](../.env.production)
(usado pelo site publicado) e, no computador, em `.env.local` (fora do git, a partir de [`.env.example`](../.env.example)).
Eles não são senhas: ficam no código de qualquer app Firebase. Quem protege os dados são as regras.

O login passa pelo próprio endereço do site: o [`vercel.json`](../vercel.json) repassa `/__/auth/*` para
`everyday-workout-app.firebaseapp.com`. Assim ele funciona também no app instalado no iPhone.

No console do Firebase (uma vez):

1. **Authentication → Método de login → Google**: ativar e escolher o e-mail de suporte.
2. **Authentication → Configurações → Domínios autorizados**: adicionar `workoutapp-henna.vercel.app`.
3. **Firestore Database → Criar banco de dados**: modo de produção, local `southamerica-east1` (São Paulo).
   Em **Regras**, colar o conteúdo de [`firestore.rules`](../firestore.rules) e publicar.
4. No [Google Cloud → Credenciais](https://console.cloud.google.com/apis/credentials?project=everyday-workout-app),
   abrir o cliente OAuth **Web client (auto created by Google Service)** e, em **URIs de redirecionamento autorizados**,
   adicionar `https://workoutapp-henna.vercel.app/__/auth/handler`.

## Testar sem conta real

```sh
npx firebase-tools emulators:start --only auth,firestore --project demo-everyday
# em outro terminal, com VITE_FIREBASE_EMULATOR=1 no .env.local:
npm run dev
```
