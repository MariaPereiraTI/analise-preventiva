import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  // Carrega as variáveis de ambiente
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react()],
    // Força o Vite a entender que os arquivos estão na pasta atual
    root: '.', 
    server: {
      port: 5173, // Mudamos para a porta padrão do Vite (que funciona)
      strictPort: true,
      host: true,
    },
    // Mantemos sua configuração original de chaves de API
    define: {
      'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
  };
});