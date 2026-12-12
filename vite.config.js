import { fileURLToPath, URL } from 'node:url'
import { resolve } from 'node:path'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig(({ command, mode }) => {
  const isBuild = command === 'build'

  return {
    plugins: [
      vue(),
      !isBuild && vueDevTools(),
    ],
    publicDir: mode === 'production' ? false : true,
    build: {
      lib: {
        entry: resolve(import.meta.dirname, 'src/index.js'),
        name: 'VueThreeVrm',
        formats: ['es', 'umd'],
        fileName: (format) => `vue-three-vrm.${format}.js`
      },
      rollupOptions: {
        external: [
          'vue',
          'three',
          '@pixiv/three-vrm',
          '@pixiv/three-vrm-animation',
        ],
        output: {
          globals: {
            vue: 'Vue',
            three: 'THREE',
            '@pixiv/three-vrm': 'THREE_VRM',
            '@pixiv/three-vrm-animation': 'THREE_VRM_ANIMATION',
          }
        }
      },
      cssCodeSplit: true
    },
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url))
      },
    },
    server: {
      host: '0.0.0.0',
      port: 5173
    }
  }
})
