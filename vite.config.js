import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Why a separate "vendor" split: React, Redux and the router change rarely, so the
// browser can keep them cached while app code changes between deploys.
// Firebase is NOT listed: it is loaded with a dynamic import only when cloud sync starts.
export default defineConfig({
  plugins: [react()],
  build: {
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
