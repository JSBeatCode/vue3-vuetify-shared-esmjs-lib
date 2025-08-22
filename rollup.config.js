import { defineConfig } from 'rollup';
import { fileURLToPath } from 'url'
import { dirname, resolve } from 'path'
import vue from 'rollup-plugin-vue';
import { nodeResolve } from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';
import json from '@rollup/plugin-json';
import alias from '@rollup/plugin-alias';
import postcss from 'rollup-plugin-postcss';

// ES 모듈에서 __dirname 대체
const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

export default defineConfig({
  input: 'src/index.js',
  output: {
    file: 'dist/esm.js',
    format: 'es',
    exports: 'named'
  },
  external: ['vue', 'vuetify', 'vuetify/components', 'vuetify/directives'],
  plugins: [
    json(),
    alias({
      entries: [
        { find: '@', replacement: resolve(__dirname, 'src') }
      ]
    }),
    vue({
      target: 'browser',
      css: false,
      compileTemplate: true,
      // Vue 3용 설정 추가
      preprocessStyles: true
    }),
    nodeResolve({
      preferBuiltins: false,
      // Vue 파일 해결을 위한 확장자 추가
      extensions: ['.js', '.vue', '.json']
    }),
    commonjs({
      // Vue 파일과 관련 생성 파일들은 CommonJS 변환에서 제외
      exclude: ['**/*.vue', '**/*.vue?*']
    }),
    postcss({
      extract: false,
      minimize: true,
      use: ['sass']
    })
  ]
});