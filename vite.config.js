import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { SECURITY_HEADERS } from './security-headers.js';

// Why a separate "vendor" split: React, Redux and the router change rarely, so the
// browser can keep them cached while app code changes between deploys.
// Firebase is NOT listed: it is loaded with a dynamic import only when cloud sync starts.
export default defineConfig({
  plugins: [react()],
  // `npm run preview` serves the production build with the same headers as Render.
  preview: { headers: SECURITY_HEADERS },
  build: {
    // Why raise the warning limit: the only chunk over 500 kB is the Firebase SDK
    // (~650 kB, ~190 kB gzipped), which is loaded on demand, never on first paint.
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        manualChunks: function chooseChunk(id) {
          if (/node_modules\/(react|react-dom|scheduler|react-router|@reduxjs|redux|react-redux|immer|reselect)\//.test(id)) {
            return 'vendor';
          }
          return undefined;
        }
      }
    }
  }
});
