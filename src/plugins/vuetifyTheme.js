// Vuetify 테마 설정 플러그인
export const vuetifyTheme = {
  install(app, options = {}) {
    // 커스텀 테마 설정
    const customThemes = {
      sharedLibLight: {
        dark: false,
        colors: {
          primary: '#1976D2',
          secondary: '#424242',
          accent: '#82B1FF',
          error: '#FF5252',
          info: '#2196F3',
          success: '#4CAF50',
          warning: '#FFC107',
          // 커스텀 컬러
          brand: '#6366f1',
          brandSecondary: '#8b5cf6',
          surface: '#FFFFFF',
          'surface-bright': '#FFFFFF',
          'surface-variant': '#424242',
          'on-surface-variant': '#EEEEEE',
          background: '#F5F5F5',
          'on-background': '#1C1C1C'
        },
        variables: {
          'border-color': '#E0E0E0',
          'border-opacity': 0.12,
          'high-emphasis-opacity': 0.87,
          'medium-emphasis-opacity': 0.60,
          'disabled-opacity': 0.38,
          'idle-opacity': 0.04,
          'hover-opacity': 0.04,
          'focus-opacity': 0.12,
          'selected-opacity': 0.08,
          'activated-opacity': 0.12,
          'pressed-opacity': 0.12,
          'dragged-opacity': 0.08,
          'theme-kbd': '#212529',
          'theme-on-kbd': '#FFFFFF',
          'theme-code': '#F5F5F5',
          'theme-on-code': '#000000'
        }
      },
      sharedLibDark: {
        dark: true,
        colors: {
          primary: '#2196F3',
          secondary: '#54B6F2',
          accent: '#FF4081',
          error: '#FF5722',
          info: '#2196F3',
          success: '#4CAF50',
          warning: '#FB8C00',
          // 커스텀 컬러
          brand: '#8b5cf6',
          brandSecondary: '#6366f1',
          surface: '#1E1E1E',
          'surface-bright': '#2A2A2A',
          'surface-variant': '#424242',
          'on-surface-variant': '#BDBDBD',
          background: '#121212',
          'on-background': '#FFFFFF'
        }
      }
    };

    // 기본 테마 선택
    const defaultTheme = options.theme || 'sharedLibLight';
    
    // 글로벌 프로퍼티에 테마 설정 추가
    app.config.globalProperties.$vuetifyThemes = customThemes;
    app.config.globalProperties.$currentVuetifyTheme = defaultTheme;

    // 테마 변경 함수
    app.config.globalProperties.$setVuetifyTheme = (themeName) => {
      if (customThemes[themeName]) {
        app.config.globalProperties.$currentVuetifyTheme = themeName;
        
        // Vuetify 인스턴스가 있으면 테마 업데이트
        if (app.config.globalProperties.$vuetify) {
          app.config.globalProperties.$vuetify.theme.global.name = themeName;
        }

        // 테마 변경 이벤트 발생
        if (typeof window !== 'undefined' && window.CustomEvent) {
          const event = new CustomEvent('sharedlib:vuetify-theme-change', {
            detail: { theme: themeName, colors: customThemes[themeName].colors }
          });
          window.dispatchEvent(event);
        }
      }
    };

    // CSS 변수로 테마 컬러 적용하는 함수
    app.config.globalProperties.$applyThemeColors = (themeName = null) => {
      const theme = themeName || app.config.globalProperties.$currentVuetifyTheme;
      const themeConfig = customThemes[theme];
      
      if (themeConfig && typeof document !== 'undefined') {
        const root = document.documentElement;
        
        // CSS 변수 설정
        Object.entries(themeConfig.colors).forEach(([key, value]) => {
          root.style.setProperty(`--v-theme-${key}`, value);
        });

        if (themeConfig.variables) {
          Object.entries(themeConfig.variables).forEach(([key, value]) => {
            root.style.setProperty(`--v-${key}`, value);
          });
        }
      }
    };

    // 컬러 헬퍼 함수들
    app.config.globalProperties.$getThemeColor = (colorName, themeName = null) => {
      const theme = themeName || app.config.globalProperties.$currentVuetifyTheme;
      return customThemes[theme]?.colors[colorName] || null;
    };

    app.config.globalProperties.$getRgbFromHex = (hex) => {
      const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
      return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
      } : null;
    };

    // 초기 테마 적용
    app.config.globalProperties.$applyThemeColors();
  }
};