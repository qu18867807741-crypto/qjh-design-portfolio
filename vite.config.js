import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules') && (id.includes('/gsap/') || id.includes('/@gsap/'))) return 'motion';
          if (id.includes('node_modules') && (id.includes('/react/') || id.includes('/react-dom/') || id.includes('/scheduler/'))) return 'react';
          if (id.includes('generated/portfolio.json')) return 'projects';
        },
      },
    },
  },
});
