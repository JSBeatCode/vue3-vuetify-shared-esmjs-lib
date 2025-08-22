// v-focus 디렉티브
export const focus = {
  // 엘리먼트가 DOM에 마운트될 때
  mounted(el, binding) {
    // 값이 false이면 포커스하지 않음
    if (binding.value === false) return;
    
    // 약간의 지연 후 포커스 (DOM 렌더링 완료 대기)
    setTimeout(() => {
      el.focus();
    }, 10);
  },
  
  // 값이 업데이트될 때
  updated(el, binding) {
    // 이전 값과 다르고, 새 값이 true일 때만 포커스
    if (binding.oldValue !== binding.value && binding.value === true) {
      setTimeout(() => {
        el.focus();
      }, 10);
    }
  }
};