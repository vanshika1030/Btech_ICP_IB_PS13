import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
    proxy: Object.fromEntries(
      ['/api', '/media', '/w'].map((path) => [
        path,
        {
          target: 'http://127.0.0.1:4000',
          bypass(req) {
            if (
              path === '/w' &&
              !req.headers['user-agent']?.match(
                /bot|crawler|spider|facebookexternalhit|WhatsApp|Twitterbot|LinkedInBot/i,
              )
            )
              return '/index.html';
          },
        },
      ]),
    ),
  },
  build: {
    chunkSizeWarningLimit: 650,
    rollupOptions: {
      output: {
        manualChunks: {
          motion: ['framer-motion'],
          react: ['react', 'react-dom', 'react-router-dom'],
        },
      },
    },
  },
});
