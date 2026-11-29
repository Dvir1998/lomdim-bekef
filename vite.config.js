import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `npm run build` → static site (dist/). `npm run build:pages` → GitHub Pages site (docs/).
// `npm run build:single` → one self-contained HTML file (dist-single/). base './' keeps asset paths relative so any sub-path works.
export default defineConfig(({ mode }) => {
  const single = mode === 'single';
  return {
    base: './',
    plugins: [react(), ...(single ? [viteSingleFile()] : [])],
    build: { outDir: single ? 'dist-single' : mode === 'pages' ? 'docs' : 'dist', emptyOutDir: true },
  };
});
