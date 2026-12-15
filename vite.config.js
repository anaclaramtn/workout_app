import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { execSync } from 'node:child_process';

// Versão mostrada em Configurações → Sobre: commit publicado (Vercel) ou o do git local
const commit = (() => {
  if (process.env.VERCEL_GIT_COMMIT_SHA) return process.env.VERCEL_GIT_COMMIT_SHA.slice(0, 7);
  try {
    return execSync('git rev-parse --short HEAD').toString().trim();
  } catch {
    return 'local';
  }
})();
const builtAt = new Date().toISOString().slice(0, 10);

export default defineConfig({
  // Caminhos relativos: o site funciona em qualquer endereço ou subpasta.
  base: './',
  define: {
    __APP_VERSION__: JSON.stringify(`${commit} · ${builtAt}`),
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      // O registro fica em src/main.jsx, que também procura versão nova ao abrir o app
      injectRegister: false,
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Everyday',
        short_name: 'Everyday',
        description: 'Dieta e treino do dia',
        lang: 'pt-BR',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#121210', // tela de abertura do app instalado, igual ao fundo do ícone
        theme_color: '#f4f1ea',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Versão nova entra em uso assim que é baixada (sem esperar o app ser fechado de vez,
        // o que quase nunca acontece num app instalado no celular)
        skipWaiting: true,
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        // O login do Google passa por /__/auth/ (Firebase): não é página do app
        navigateFallbackDenylist: [/^\/__\//],
        globPatterns: ['**/*.{js,css,html,png,svg,jpg,jpeg,webp,gif}'],
        runtimeCaching: [
          {
            // Fonte Nunito disponível offline
            urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts',
              expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            // Catálogo de exercícios do wger: usa o que já foi baixado e atualiza em segundo plano
            urlPattern: /^https:\/\/wger\.de\/api\/v2\/(exercise-translation|exerciseimage)\//,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'wger-api',
              expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 30 },
              cacheableResponse: { statuses: [200] },
            },
          },
          {
            // Imagens dos exercícios adicionados pela busca, disponíveis offline
            urlPattern: /^https:\/\/wger\.de\/media\//,
            handler: 'CacheFirst',
            options: {
              cacheName: 'wger-images',
              expiration: { maxEntries: 300, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
});
