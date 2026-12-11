import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Ningún secreto se inyecta en el bundle: todo lo que aparece en `define` termina
// como literal en /assets/*.js y es público. Las claves viven sólo en el servidor
// (ver services/geminiService.ts y README > Variables de entorno).
export default defineConfig({
  server: {
    port: 3000,
    host: '0.0.0.0',
  },
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
});
