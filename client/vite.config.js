import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// The Express API (../server) listens on PORT from server/.env, 5001 by default.
// Point the dev proxy elsewhere with VITE_API_TARGET in client/.env.local.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const apiTarget = env.VITE_API_TARGET || 'http://localhost:5001';

  return {
    plugins: [react()],
    server: {
      port: 3003,
      proxy: {
        '/api': { target: apiTarget, changeOrigin: true },
        '/uploads': { target: apiTarget, changeOrigin: true },
      },
    },
    build: {
      // three.js lives in its own lazily loaded chunk; it is large by nature.
      chunkSizeWarningLimit: 1000,
    },
  };
});
