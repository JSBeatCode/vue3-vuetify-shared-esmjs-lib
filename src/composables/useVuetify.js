import { computed, getCurrentInstance } from 'vue';

// Vuetify 테마 사용을 위한 composable
export function useVuetifyTheme() {
  const instance = getCurrentInstance();
  
  if (!instance) {
    throw new Error('useVuetifyTheme must be called within a setup function');
  }

  const { proxy } = instance;

  const currentTheme = computed(() => {
    return proxy.$currentVuetifyTheme || 'sharedLibLight';
  });

  const themeColors = computed(() => {
    const themeName = currentTheme.value;
    return proxy.$vuetifyThemes?.[themeName]?.colors || {};
  });

  const isDark = computed(() => {
    const themeName = currentTheme.value;
    return proxy.$vuetifyThemes?.[themeName]?.dark || false;
  });

  const setTheme = (themeName) => {
    if (proxy.$setVuetifyTheme) {
      proxy.$setVuetifyTheme(themeName);
    }
  };

  const getColor = (colorName) => {
    return themeColors.value[colorName] || null;
  };

  const toggleTheme = () => {
    const newTheme = isDark.value ? 'sharedLibLight' : 'sharedLibDark';
    setTheme(newTheme);
  };

  return {
    currentTheme,
    themeColors,
    isDark,
    setTheme,
    getColor,
    toggleTheme
  };
}

// Vuetify 브레이크포인트 사용을 위한 composable
export function useVuetifyDisplay() {
  const instance = getCurrentInstance();
  
  if (!instance) {
    throw new Error('useVuetifyDisplay must be called within a setup function');
  }

  const { proxy } = instance;

  // 브레이크포인트 정의
  const breakpoints = {
    xs: 600,
    sm: 960,
    md: 1264,
    lg: 1904,
    xl: Infinity
  };

  const getDisplayBreakpoint = () => {
    if (typeof window === 'undefined') return 'lg';
    
    const width = window.innerWidth;
    
    if (width < breakpoints.xs) return 'xs';
    if (width < breakpoints.sm) return 'sm';
    if (width < breakpoints.md) return 'md';
    if (width < breakpoints.lg) return 'lg';
    return 'xl';
  };

  const mobile = computed(() => {
    return ['xs', 'sm'].includes(getDisplayBreakpoint());
  });

  const tablet = computed(() => {
    return getDisplayBreakpoint() === 'md';
  });

  const desktop = computed(() => {
    return ['lg', 'xl'].includes(getDisplayBreakpoint());
  });

  const smAndUp = computed(() => {
    return !mobile.value;
  });

  const mdAndUp = computed(() => {
    return ['md', 'lg', 'xl'].includes(getDisplayBreakpoint());
  });

  const lgAndUp = computed(() => {
    return ['lg', 'xl'].includes(getDisplayBreakpoint());
  });

  return {
    mobile,
    tablet,
    desktop,
    smAndUp,
    mdAndUp,
    lgAndUp,
    breakpoints
  };
}

// Vuetify 폼 validation을 위한 composable
export function useVuetifyValidation() {
  const emailRules = [
    (v) => !!v || '이메일은 필수입니다',
    (v) => /.+@.+\..+/.test(v) || '올바른 이메일 형식이 아닙니다'
  ];

  const requiredRules = [
    (v) => !!v || '필수 입력 항목입니다'
  ];

  const minLengthRules = (min) => [
    (v) => !!v || '필수 입력 항목입니다',
    (v) => v.length >= min || `최소 ${min}글자 이상 입력해주세요`
  ];

  const maxLengthRules = (max) => [
    (v) => !v || v.length <= max || `최대 ${max}글자까지 입력 가능합니다`
  ];

  const phoneRules = [
    (v) => !!v || '전화번호는 필수입니다',
    (v) => /^[0-9-+().\s]+$/.test(v) || '올바른 전화번호 형식이 아닙니다'
  ];

  const passwordRules = [
    (v) => !!v || '비밀번호는 필수입니다',
    (v) => v.length >= 8 || '비밀번호는 8글자 이상이어야 합니다',
    (v) => /(?=.*[a-z])/.test(v) || '소문자를 포함해야 합니다',
    (v) => /(?=.*[A-Z])/.test(v) || '대문자를 포함해야 합니다',
    (v) => /(?=.*\d)/.test(v) || '숫자를 포함해야 합니다'
  ];

  const urlRules = [
    (v) => !v || isValidUrl(v) || '올바른 URL 형식이 아닙니다'
  ];

  const numberRules = [
    (v) => !v || !isNaN(v) || '숫자만 입력 가능합니다'
  ];

  const isValidUrl = (string) => {
    try {
      new URL(string);
      return true;
    } catch (_) {
      return false;
    }
  };

  return {
    emailRules,
    requiredRules,
    minLengthRules,
    maxLengthRules,
    phoneRules,
    passwordRules,
    urlRules,
    numberRules
  };
}