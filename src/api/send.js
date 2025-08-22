import axios from 'axios';

// axios 인스턴스 생성
const createApiInstance = (config = {}) => {
  const instance = axios.create({
    baseURL: config.baseURL || '/api',
    timeout: config.timeout || 10000,
    headers: {
      'Content-Type': 'application/json',
      ...config.headers
    }
  });

  // 요청 인터셉터
  instance.interceptors.request.use(
    (config) => {
      // 인증 토큰이 있으면 헤더에 추가
      const token = getAuthToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      
      // 디버그 모드일 때 요청 로깅
      if (window?.$debugMode) {
        console.log('[SharedLib API Request]', config);
      }
      
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );

  // 응답 인터셉터
  instance.interceptors.response.use(
    (response) => {
      // 디버그 모드일 때 응답 로깅
      if (window?.$debugMode) {
        console.log('[SharedLib API Response]', response);
      }
      
      return response;
    },
    (error) => {
      // 공통 에러 처리
      const errorResponse = {
        success: false,
        error: {
          message: error.message || 'Network Error',
          status: error.response?.status,
          statusText: error.response?.statusText,
          data: error.response?.data
        },
        originalError: error
      };

      // 401 에러 처리 (인증 만료)
      if (error.response?.status === 401) {
        handleAuthError();
      }

      // 디버그 모드일 때 에러 로깅
      if (window?.$debugMode) {
        console.error('[SharedLib API Error]', errorResponse);
      }

      return Promise.reject(errorResponse);
    }
  );

  return instance;
};

// 기본 API 인스턴스
let apiInstance = createApiInstance();

// send 함수 - 메인 API 호출 함수
export const send = async (options) => {
  try {
    // 옵션 기본값 설정
    const {
      method = 'GET',
      url,
      data = null,
      params = null,
      headers = {},
      timeout,
      baseURL,
      ...axiosOptions
    } = options;

    // URL이 없으면 에러
    if (!url) {
      throw new Error('URL is required');
    }

    // 요청 설정
    const requestConfig = {
      method: method.toUpperCase(),
      url,
      ...axiosOptions
    };

    // 데이터 추가 (POST, PUT, PATCH 등)
    if (data && ['POST', 'PUT', 'PATCH'].includes(requestConfig.method)) {
      requestConfig.data = data;
    }

    // 쿼리 파라미터 추가
    if (params) {
      requestConfig.params = params;
    }

    // 커스텀 헤더 추가
    if (Object.keys(headers).length > 0) {
      requestConfig.headers = { ...requestConfig.headers, ...headers };
    }

    // 타임아웃 설정
    if (timeout) {
      requestConfig.timeout = timeout;
    }

    // baseURL이 다르면 새 인스턴스 생성
    if (baseURL && baseURL !== apiInstance.defaults.baseURL) {
      const customInstance = createApiInstance({ baseURL });
      const response = await customInstance.request(requestConfig);
      return formatResponse(response);
    }

    // 기본 인스턴스로 요청
    const response = await apiInstance.request(requestConfig);
    return formatResponse(response);

  } catch (error) {
    // 이미 인터셉터에서 처리된 에러면 그대로 throw
    if (error.success === false) {
      throw error;
    }

    // 예상치 못한 에러 처리
    throw {
      success: false,
      error: {
        message: error.message || 'Unknown error occurred',
        originalError: error
      }
    };
  }
};

// 응답 포맷팅 함수
const formatResponse = (response) => {
  return {
    success: true,
    data: response.data,
    status: response.status,
    statusText: response.statusText,
    headers: response.headers
  };
};

// 인증 토큰 가져오기 (localStorage, sessionStorage, cookie 등에서)
const getAuthToken = () => {
  // 여러 저장소에서 토큰 찾기
  if (typeof window !== 'undefined') {
    return window.localStorage?.getItem('auth_token') ||
           window.sessionStorage?.getItem('auth_token') ||
           getCookie('auth_token');
  }
  return null;
};

// 쿠키에서 값 가져오기
const getCookie = (name) => {
  if (typeof document !== 'undefined') {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) {
      return parts.pop().split(';').shift();
    }
  }
  return null;
};

// 인증 에러 처리
const handleAuthError = () => {
  // 토큰 제거
  if (typeof window !== 'undefined') {
    window.localStorage?.removeItem('auth_token');
    window.sessionStorage?.removeItem('auth_token');
  }

  // 인증 에러 이벤트 발생
  if (typeof window !== 'undefined' && window.CustomEvent) {
    const event = new CustomEvent('sharedlib:auth-error', {
      detail: { message: 'Authentication failed' }
    });
    window.dispatchEvent(event);
  }
};

// API 인스턴스 설정 업데이트 함수
export const updateApiConfig = (config) => {
  apiInstance = createApiInstance(config);
};

// 편의 함수들
export const get = (url, params = null, options = {}) => {
  return send({ method: 'GET', url, params, ...options });
};

export const post = (url, data = null, options = {}) => {
  return send({ method: 'POST', url, data, ...options });
};

export const put = (url, data = null, options = {}) => {
  return send({ method: 'PUT', url, data, ...options });
};

export const patch = (url, data = null, options = {}) => {
  return send({ method: 'PATCH', url, data, ...options });
};

export const del = (url, options = {}) => {
  return send({ method: 'DELETE', url, ...options });
};

// 파일 업로드용 함수
export const upload = (url, formData, options = {}) => {
  return send({
    method: 'POST',
    url,
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    ...options
  });
};