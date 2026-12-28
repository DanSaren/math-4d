import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  // Relative paths: the build works in any folder, such as /math-4d/ on GitHub Pages.
  base: './',
  plugins: [react()],
  build: { target: 'es2023', chunkSizeWarningLimit: 800 },
});
