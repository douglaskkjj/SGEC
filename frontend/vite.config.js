import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// O plugin do React habilita o JSX "automatic" (sem precisar importar React em cada arquivo).
export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
});
