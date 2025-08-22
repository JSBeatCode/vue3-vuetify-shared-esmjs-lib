// v-tooltip 디렉티브
let tooltipId = 0;

export const tooltip = {
  mounted(el, binding) {
    createTooltip(el, binding);
  },
  
  updated(el, binding) {
    // 툴팁 텍스트가 변경되었을 때 업데이트
    if (binding.oldValue !== binding.value) {
      removeTooltip(el);
      createTooltip(el, binding);
    }
  },
  
  unmounted(el) {
    removeTooltip(el);
  }
};

function createTooltip(el, binding) {
  const tooltipText = typeof binding.value === 'string' ? binding.value : binding.value?.text || '';
  const position = binding.value?.position || binding.arg || 'top';
  
  if (!tooltipText) return;
  
  // 고유한 툴팁 ID 생성
  const id = `tooltip-${++tooltipId}`;
  el._tooltipId = id;
  
  // 마우스 이벤트 핸들러
  const showTooltip = (e) => {
    // 기존 툴팁이 있으면 제거
    removeExistingTooltips();
    
    const tooltip = document.createElement('div');
    tooltip.id = id;
    tooltip.className = `shared-tooltip shared-tooltip--${position}`;
    tooltip.textContent = tooltipText;
    
    document.body.appendChild(tooltip);
    
    // 위치 계산
    positionTooltip(tooltip, el, position);
    
    // 애니메이션
    requestAnimationFrame(() => {
      tooltip.classList.add('shared-tooltip--visible');
    });
  };
  
  const hideTooltip = () => {
    const tooltip = document.getElementById(id);
    if (tooltip) {
      tooltip.classList.remove('shared-tooltip--visible');
      setTimeout(() => {
        if (tooltip && tooltip.parentNode) {
          tooltip.parentNode.removeChild(tooltip);
        }
      }, 200);
    }
  };
  
  // 이벤트 리스너 등록
  el.addEventListener('mouseenter', showTooltip);
  el.addEventListener('mouseleave', hideTooltip);
  el.addEventListener('focus', showTooltip);
  el.addEventListener('blur', hideTooltip);
  
  // 이벤트 핸들러를 엘리먼트에 저장 (나중에 제거하기 위해)
  el._tooltipHandlers = {
    showTooltip,
    hideTooltip
  };
}

function removeTooltip(el) {
  // 툴팁 엘리먼트 제거
  if (el._tooltipId) {
    const tooltip = document.getElementById(el._tooltipId);
    if (tooltip && tooltip.parentNode) {
      tooltip.parentNode.removeChild(tooltip);
    }
  }
  
  // 이벤트 리스너 제거
  if (el._tooltipHandlers) {
    el.removeEventListener('mouseenter', el._tooltipHandlers.showTooltip);
    el.removeEventListener('mouseleave', el._tooltipHandlers.hideTooltip);
    el.removeEventListener('focus', el._tooltipHandlers.showTooltip);
    el.removeEventListener('blur', el._tooltipHandlers.hideTooltip);
    delete el._tooltipHandlers;
  }
}

function removeExistingTooltips() {
  const tooltips = document.querySelectorAll('.shared-tooltip');
  tooltips.forEach(tooltip => {
    if (tooltip.parentNode) {
      tooltip.parentNode.removeChild(tooltip);
    }
  });
}

function positionTooltip(tooltip, target, position) {
  const targetRect = target.getBoundingClientRect();
  const tooltipRect = tooltip.getBoundingClientRect();
  
  let top, left;
  
  switch (position) {
    case 'top':
      top = targetRect.top - tooltipRect.height - 8;
      left = targetRect.left + (targetRect.width - tooltipRect.width) / 2;
      break;
    case 'bottom':
      top = targetRect.bottom + 8;
      left = targetRect.left + (targetRect.width - tooltipRect.width) / 2;
      break;
    case 'left':
      top = targetRect.top + (targetRect.height - tooltipRect.height) / 2;
      left = targetRect.left - tooltipRect.width - 8;
      break;
    case 'right':
      top = targetRect.top + (targetRect.height - tooltipRect.height) / 2;
      left = targetRect.right + 8;
      break;
    default:
      top = targetRect.top - tooltipRect.height - 8;
      left = targetRect.left + (targetRect.width - tooltipRect.width) / 2;
  }
  
  // 화면 경계 체크
  const margin = 8;
  if (left < margin) left = margin;
  if (left + tooltipRect.width > window.innerWidth - margin) {
    left = window.innerWidth - tooltipRect.width - margin;
  }
  if (top < margin) top = targetRect.bottom + 8;
  
  tooltip.style.top = `${top + window.scrollY}px`;
  tooltip.style.left = `${left + window.scrollX}px`;
}

// CSS 스타일을 동적으로 추가
if (typeof document !== 'undefined' && !document.querySelector('#shared-tooltip-styles')) {
  const style = document.createElement('style');
  style.id = 'shared-tooltip-styles';
  style.textContent = `
    .shared-tooltip {
      position: absolute;
      background: #333;
      color: white;
      padding: 8px 12px;
      border-radius: 4px;
      font-size: 14px;
      line-height: 1.4;
      z-index: 9999;
      opacity: 0;
      transition: opacity 0.2s;
      pointer-events: none;
      max-width: 250px;
      word-wrap: break-word;
    }
    
    .shared-tooltip--visible {
      opacity: 1;
    }
    
    .shared-tooltip--top::after,
    .shared-tooltip--bottom::after,
    .shared-tooltip--left::after,
    .shared-tooltip--right::after {
      content: '';
      position: absolute;
      border: 4px solid transparent;
    }
    
    .shared-tooltip--top::after {
      top: 100%;
      left: 50%;
      transform: translateX(-50%);
      border-top-color: #333;
    }
    
    .shared-tooltip--bottom::after {
      bottom: 100%;
      left: 50%;
      transform: translateX(-50%);
      border-bottom-color: #333;
    }
    
    .shared-tooltip--left::after {
      left: 100%;
      top: 50%;
      transform: translateY(-50%);
      border-left-color: #333;
    }
    
    .shared-tooltip--right::after {
      right: 100%;
      top: 50%;
      transform: translateY(-50%);
      border-right-color: #333;
    }
  `;
  document.head.appendChild(style);
}