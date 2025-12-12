import { defineConfig } from 'vite';
import { fileURLToPath } from 'url';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';
import AutoImport from 'unplugin-auto-import/vite';
import Components from 'unplugin-vue-components/vite';
import { AntDesignVueResolver } from 'unplugin-vue-components/resolvers';
// import { createSvgIconsPlugin } from 'vite-plugin-svg-icons';
// import path from 'path';

const baseSrc = fileURLToPath(new URL('./src', import.meta.url));

export default defineConfig({
  plugins: [
    vue(),
    tailwindcss(),
    AutoImport({
      imports: ['vue', 'vue-router', '@vueuse/core', 'pinia'],
      // dirs: ['src/stores', 'src/composables'],
    }),
    Components({
      dirs: ['src/components'],
      resolvers: [
        AntDesignVueResolver({
          importStyle: false, // css in js
        }),
      ],
    }),
    // createSvgIconsPlugin({
    //   // 指定需要缓存的图标文件夹
    //   iconDirs: [path.resolve(process.cwd(), 'src/icons')],
    //   // 指定symbolId格式
    //   symbolId: 'icon-[name]',
    // }),
  ],
  resolve: {
    alias: [
      {
        find: '~@',
        replacement: baseSrc,
      },
      {
        find: '~',
        replacement: baseSrc,
      },
      {
        find: '@',
        replacement: baseSrc,
      },
    ],
  },
});
