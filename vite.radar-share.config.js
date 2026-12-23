// The shareable-radar bundle (2026-12-17): src/radar-share/entry.jsx →
// public/radar-share.js, an IIFE the app injects only for a /u/:handle page
// or a Skillmap PNG share. Kept out of app.js for size (.size-limit.json);
// tests/radar-share.test.js pins it. React stays the app's (window.React).
import { defineConfig } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  root: 'src',
  publicDir: false,
  logLevel: 'warn',
  // Classic transform: the components import React, so JSX becomes
  // React.createElement and the automatic runtime is never bundled.
  esbuild: { jsx: 'transform' },
  build: {
    outDir: path.resolve(__dirname, 'public'),
    emptyOutDir: false,
    sourcemap: false,
    minify: 'terser',
    lib: {
      entry: path.resolve(__dirname, 'src/radar-share/entry.jsx'),
      formats: ['iife'],
      name: 'SQLQuestRadarShareBundle',
      fileName: () => 'radar-share.js',
    },
    rollupOptions: {
      external: (id) => id === 'react' || id.startsWith('react/'),
      output: { globals: (id) => (id === 'react' || id.startsWith('react/') ? 'React' : undefined) },
    },
  },
});
