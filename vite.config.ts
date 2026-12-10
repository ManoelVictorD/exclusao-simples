import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: '/exclusao-simples/',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      includeAssets: ['icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png'],
      manifest: {
        background_color: '#FAF6ED',
        description:
          'Checklist de regularização + simulador do custo pós-exclusão do Simples Nacional para o MEI notificado pela Receita Federal: dívidas perdoadas pela LC 238/2026 × dívidas devidas, parcelamento, Desenrola e o custo de sair do Simples em 01/01/2027. Tudo local e offline, em pt-BR.',
        display: 'standalone',
        icons: [
          {
            purpose: 'any',
            sizes: '192x192',
            src: 'icons/icon-192.png',
            type: 'image/png',
          },
          {
            purpose: 'any',
            sizes: '512x512',
            src: 'icons/icon-512.png',
            type: 'image/png',
          },
          {
            purpose: 'maskable',
            sizes: '512x512',
            src: 'icons/maskable-512.png',
            type: 'image/png',
          },
        ],
        lang: 'pt-BR',
        name: 'Exclusão Simples — MEI',
        short_name: 'Exclusão Simples',
        start_url: '/exclusao-simples/',
        theme_color: '#14532D',
      },
      registerType: 'autoUpdate',
      workbox: {
        // O app é pt-BR: só os subconjuntos latinos das fontes entram no
        // pré-cache. Os demais subconjuntos só inchariam o cache offline.
        // A29: o service worker cacheia SÓ shell e assets públicos — não há
        // API nem dado de usuário em cache (tudo vive no IndexedDB local).
        globIgnores: [
          '**/*-cyrillic-*.woff2',
          '**/*-greek-*.woff2',
          '**/*-vietnamese-*.woff2',
        ],
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
      },
    }),
  ],
});
