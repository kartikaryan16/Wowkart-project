import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU cycles.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
      
      // Proxy to route API requests to your live Render backend
      proxy: {
        '/api': {
          target: 'https://wowkart-project.onrender.com',
          changeOrigin: true,
          secure: false,
        }
      }
    },
  };
});
