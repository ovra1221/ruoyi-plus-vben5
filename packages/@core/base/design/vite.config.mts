import { defineConfig } from '@vben/vite-config';

export default defineConfig(async () => {
  return {
    vite: {
      publicDir: 'src/scss-bem',
      /**
       * vite8 不兼容lightningcss 需要关闭
       */
      build: {
        minify: false,
        cssMinify: false,
      },
    },
  };
});
