import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' es necesario para que la app funcione dentro de Android (Capacitor)
export default defineConfig({
  plugins: [react()],
  base: './',
});
