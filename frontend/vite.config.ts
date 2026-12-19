import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => ({
  base: mode === 'development' ? '/' : '/splendorInteriors/',
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
  },
}));
