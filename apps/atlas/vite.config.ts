import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { defineConfig } from 'vite';

const packagesRoot = path.resolve(__dirname, '../../packages');

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
  },
  worker: {
    format: 'es',
  },
  resolve: {
    alias: {
      'fastgeo/ir': path.resolve(packagesRoot, 'fastgeo/dist/ir/index.js'),
      'fastgeo/svg': path.resolve(packagesRoot, 'fastgeo/dist/drivers/svg/index.js'),
      'fastgeo/canvas': path.resolve(packagesRoot, 'fastgeo/dist/drivers/canvas/index.js'),
      'fastgeo/themes': path.resolve(packagesRoot, 'fastgeo/dist/themes/index.js'),
      'fastgeo/errors': path.resolve(packagesRoot, 'fastgeo/dist/errors/index.js'),
      'fastgeo/serialization': path.resolve(packagesRoot, 'fastgeo/dist/serialization/index.js'),
      'fastgeo/types': path.resolve(packagesRoot, 'fastgeo/dist/types/index.js'),
      fastgeo: path.resolve(packagesRoot, 'fastgeo/dist/index.js'),
    },
  },
});
