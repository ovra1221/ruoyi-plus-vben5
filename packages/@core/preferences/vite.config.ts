import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';

export default defineConfig({
  plugins: [vue(), dts({ logLevel: 'error' })],
  build: {
    lib: {
      entry: './src/index.ts',
      fileName: () => 'index.mjs',
      formats: ['es'],
    },
  },
});
