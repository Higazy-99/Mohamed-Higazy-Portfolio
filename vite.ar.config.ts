import { defineConfig } from 'vite';
import { rtlStyles } from './vite.rtl.ts';

/* The Arabic stylesheet: the same build with every left/right rule mirrored for dir="rtl".
   Only its CSS is kept; scripts/prerender.mjs adds the Arabic faces and links it from the Arabic pages. */
export default defineConfig({
  css: { postcss: { plugins: rtlStyles() } },
  build: { outDir: 'dist-ar', emptyOutDir: true, copyPublicDir: false, cssCodeSplit: false },
  logLevel: 'warn',
});
