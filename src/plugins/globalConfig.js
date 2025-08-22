// 글로벌 설정 플러그인
export const globalConfig = {
  install(app, options = {}) {
    // 기본 설정값
    const defaultConfig = {
      apiBaseUrl: '/api',
      timeout: 10000,
      locale: 'ko',
      theme: 'light',
      debugMode: false
    };
    
    // 옵션과 기본값 병합
    const config = { ...defaultConfig, ...options };
    
    // app.config.globalProperties에 설정값들 추가
    app.config.globalProperties.$config = config;
    
    // 개별 설정값들도 직접 접근 가능하도록
    app.config.globalProperties.$apiBaseUrl = config.apiBaseUrl;
    app.config.globalProperties.$timeout = config.timeout;
    app.config.globalProperties.$locale = config.locale;
    app.config.globalProperties.$theme = config.theme;
    app.config.globalProperties.$debugMode = config.debugMode;
    
    // 설정 업데이트 함수
    app.config.globalProperties.$updateConfig = (newConfig) => {
      Object.assign(app.config.globalProperties.$config, newConfig);
      
      // 개별 설정값들도 업데이트
      Object.keys(newConfig).forEach(key => {
        const propKey = `$${key}`;
        if (propKey in app.config.globalProperties) {
          app.config.globalProperties[propKey] = newConfig[key];
        }
      });
    };
    
    // 테마 변경 함수
    app.config.globalProperties.$setTheme = (theme) => {
      app.config.globalProperties.$theme = theme;
      app.config.globalProperties.$config.theme = theme;
      
      // document body에 테마 클래스 적용
      if (typeof document !== 'undefined') {
        document.body.className = document.body.className
          .replace(/theme-\w+/g, '')
          .trim();
        document.body.classList.add(`theme-${theme}`);
      }
    };
    
    // 로케일 변경 함수
    app.config.globalProperties.$setLocale = (locale) => {
      app.config.globalProperties.$locale = locale;
      app.config.globalProperties.$config.locale = locale;
      
      // document html lang 속성 설정
      if (typeof document !== 'undefined') {
        document.documentElement.lang = locale;
      }
    };
    
    // 디버그 로그 함수
    app.config.globalProperties.$debugLog = (...args) => {
      if (app.config.globalProperties.$debugMode) {
        console.log('[SharedLib Debug]', ...args);
      }
    };
    
    // 초기 테마 및 로케일 설정
    if (typeof document !== 'undefined') {
      document.body.classList.add(`theme-${config.theme}`);
      document.documentElement.lang = config.locale;
    }
    
    // 설정이 변경되었음을 알리는 이벤트 발생
    app.config.globalProperties.$emitConfigChange = (key, value) => {
      if (typeof window !== 'undefined' && window.CustomEvent) {
        const event = new CustomEvent('sharedlib:config-change', {
          detail: { key, value, config: app.config.globalProperties.$config }
        });
        window.dispatchEvent(event);
      }
    };
  }
};