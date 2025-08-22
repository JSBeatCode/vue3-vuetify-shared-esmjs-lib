// 컴포넌트들 import
import * as components from './components/index.js';

// 디렉티브들 import
import * as directives from './directives/index.js';

// 플러그인들 import
import * as plugins from './plugins/index.js';

// API 함수들 import
import { send } from './api/index.js';

// 유틸리티 함수들 import
import * as utils from './utils/index.js';

// Composables import
import * as composables from './composables/index.js';

// Vue 플러그인으로 설치할 수 있도록 install 함수 정의
const install = (app, options = {}) => {
  // 모든 컴포넌트 등록
  Object.keys(components).forEach(name => {
    app.component(name, components[name]);
  });

  // 모든 디렉티브 등록
  Object.keys(directives).forEach(name => {
    app.directive(name, directives[name]);
  });

  // 모든 플러그인 등록
  Object.keys(plugins).forEach(name => {
    app.use(plugins[name], options);
  });

  // 글로벌 프로퍼티에 API 함수 등록
  app.config.globalProperties.$send = send;
  
  // 글로벌 프로퍼티에 유틸리티 함수들 등록
  Object.keys(utils).forEach(name => {
    app.config.globalProperties[`${name}`] = utils[name];
  });

  // 글로벌 프로퍼티에 composables 등록 (옵션)
  Object.keys(composables).forEach(name => {
    app.config.globalProperties[`${name}`] = composables[name];
  });
};

// 개별 export (named exports)
export {
  // 컴포넌트들
  components,
  
  // 디렉티브들
  directives,
  
  // 플러그인들
  plugins,
  
  // API 함수
  send,
  
  // 유틸리티들
  utils,
  
  // Composables
  composables,
  
  // 설치 함수
  install
};

// 기본 export (Vue.use()로 사용할 때)
export default {
  install,
  ...components,
  ...directives,
  ...plugins,
  send,
  ...utils,
  ...composables
};