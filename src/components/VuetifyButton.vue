<template>
  <v-btn
    :class="buttonClasses"
    :variant="variant" 
    :color="computedColor"
    :size="size"
    :loading="loading"
    :disabled="disabled || loading"
    :icon="icon"
    :rounded="rounded"
    :elevation="elevation"
    v-bind="$attrs"
    @click="handleClick"
  >
    <!-- 아이콘 슬롯 -->
    <template v-if="prependIcon && !icon" #prepend>
      <v-icon :icon="prependIcon" />
    </template>

    <!-- 메인 콘텐츠 -->
    <template v-if="!icon">
      <slot>{{ text }}</slot>
    </template>

    <!-- 아이콘 버튼의 경우 -->
    <v-icon v-if="icon" :icon="icon" />

    <!-- 뒤쪽 아이콘 슬롯 -->
    <template v-if="appendIcon && !icon" #append>
      <v-icon :icon="appendIcon" />
    </template>

    <!-- 로딩 슬롯 커스터마이징 -->
    <template v-if="loading" #loader>
      <v-progress-circular
        :size="loadingSize"
        :width="loadingWidth"
        :color="loadingColor"
        indeterminate
      />
    </template>
  </v-btn>
</template>

<script>
import { defineComponent, computed } from 'vue';

export default defineComponent({
  name: 'VuetifyButton',
  inheritAttrs: false,
  props: {
    text: {
      type: String,
      default: ''
    },
    variant: {
      type: String,
      default: 'elevated',
      validator: (value) => [
        'flat', 'elevated', 'tonal', 'outlined', 'text', 'plain'
      ].includes(value)
    },
    color: {
      type: String,
      default: 'primary'
    },
    size: {
      type: String,
      default: 'default',
      validator: (value) => ['x-small', 'small', 'default', 'large', 'x-large'].includes(value)
    },
    loading: {
      type: Boolean,
      default: false
    },
    loadingColor: {
      type: String,
      default: null
    },
    loadingSize: {
      type: [String, Number],
      default: 16
    },
    loadingWidth: {
      type: [String, Number],
      default: 2
    },
    disabled: {
      type: Boolean,
      default: false
    },
    icon: {
      type: String,
      default: null
    },
    prependIcon: {
      type: String,
      default: null
    },
    appendIcon: {
      type: String,
      default: null
    },
    rounded: {
      type: [Boolean, String, Number],
      default: false
    },
    elevation: {
      type: [String, Number],
      default: null
    },
    block: {
      type: Boolean,
      default: false
    },
    customStyle: {
      type: String,
      default: null,
      validator: (value) => [
        'gradient', 'glass', 'neon', 'shadow-lg', 'border-glow'
      ].includes(value)
    },
    ripple: {
      type: Boolean,
      default: true
    },
    confirmAction: {
      type: Boolean,
      default: false
    },
    confirmMessage: {
      type: String,
      default: '정말 실행하시겠습니까?'
    }
  },
  emits: ['click', 'confirmed'],
  setup(props, { emit }) {
    const buttonClasses = computed(() => {
      const classes = ['shared-vuetify-button'];
      
      if (props.block) classes.push('shared-button-block');
      if (props.customStyle) classes.push(`shared-button-${props.customStyle}`);
      
      return classes;
    });

    const computedColor = computed(() => {
      // 커스텀 스타일이 있으면 기본 색상 사용
      if (props.customStyle) return undefined;
      return props.color;
    });

    const handleClick = async (event) => {
      if (props.confirmAction) {
        if (confirm(props.confirmMessage)) {
          emit('confirmed', event);
          emit('click', event);
        }
      } else {
        emit('click', event);
      }
    };

    return {
      buttonClasses,
      computedColor,
      handleClick
    };
  }
});
</script>

<style scoped>
.shared-vuetify-button {
  transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
}

.shared-button-block {
  width: 100%;
}

/* 그라데이션 스타일 */
.shared-button-gradient {
  background: linear-gradient(45deg, var(--v-theme-primary), var(--v-theme-secondary)) !important;
  color: white !important;
}

.shared-button-gradient:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2);
}

/* 글래스모피즘 스타일 */
.shared-button-glass {
  background: rgba(255, 255, 255, 0.1) !important;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2) !important;
  color: var(--v-theme-on-surface) !important;
}

/* 네온 스타일 */
.shared-button-neon {
  background: transparent !important;
  border: 2px solid var(--v-theme-primary) !important;
  color: var(--v-theme-primary) !important;
  box-shadow: 0 0 10px var(--v-theme-primary);
  animation: neon-glow 2s ease-in-out infinite alternate;
}

@keyframes neon-glow {
  from {
    box-shadow: 0 0 10px var(--v-theme-primary);
  }
  to {
    box-shadow: 0 0 20px var(--v-theme-primary), 0 0 30px var(--v-theme-primary);
  }
}

/* 큰 그림자 스타일 */
.shared-button-shadow-lg {
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
}

.shared-button-shadow-lg:hover {
  transform: translateY(-3px);
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.2);
}

/* 테두리 발광 스타일 */
.shared-button-border-glow {
  position: relative;
  background: var(--v-theme-surface) !important;
  border: 2px solid var(--v-theme-primary) !important;
  overflow: hidden;
}

.shared-button-border-glow::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  transition: left 0.5s;
}

.shared-button-border-glow:hover::before {
  left: 100%;
}
</style>