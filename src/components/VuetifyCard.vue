<template>
  <v-card 
    :class="cardClasses"
    :elevation="computedElevation"
    :variant="variant"
    :color="computedColor"
    v-bind="$attrs"
  >
    <v-card-title v-if="title || $slots.title" class="shared-card-title">
      <slot name="title">
        <div class="d-flex align-center">
          <v-icon 
            v-if="titleIcon" 
            :icon="titleIcon" 
            :color="titleIconColor"
            class="mr-2"
          />
          {{ title }}
        </div>
      </slot>
    </v-card-title>

    <v-card-subtitle v-if="subtitle || $slots.subtitle" class="shared-card-subtitle">
      <slot name="subtitle">{{ subtitle }}</slot>
    </v-card-subtitle>

    <v-card-text v-if="$slots.default" class="shared-card-content">
      <slot />
    </v-card-text>

    <v-card-actions v-if="$slots.actions || showDefaultActions" class="shared-card-actions">
      <slot name="actions">
        <v-btn 
          v-if="showDefaultActions"
          variant="text"
          color="primary"
          @click="$emit('action', 'primary')"
        >
          {{ primaryActionText }}
        </v-btn>
        <v-btn 
          v-if="showDefaultActions && secondaryActionText"
          variant="text" 
          color="secondary"
          @click="$emit('action', 'secondary')"
        >
          {{ secondaryActionText }}
        </v-btn>
      </slot>
    </v-card-actions>

    <!-- 커스텀 오버레이 슬롯 -->
    <div v-if="$slots.overlay" class="shared-card-overlay">
      <slot name="overlay" />
    </div>

    <!-- 로딩 오버레이 -->
    <v-overlay v-if="loading" contained class="d-flex align-center justify-center">
      <v-progress-circular 
        :color="loadingColor"
        :size="loadingSize"
        indeterminate
      />
    </v-overlay>
  </v-card>
</template>

<script>
import { defineComponent, computed } from 'vue';

export default defineComponent({
  name: 'VuetifyCard',
  inheritAttrs: false,
  props: {
    title: {
      type: String,
      default: ''
    },
    subtitle: {
      type: String,
      default: ''
    },
    titleIcon: {
      type: String,
      default: null
    },
    titleIconColor: {
      type: String,
      default: 'primary'
    },
    variant: {
      type: String,
      default: 'elevated',
      validator: (value) => ['flat', 'elevated', 'tonal', 'outlined', 'text', 'plain'].includes(value)
    },
    color: {
      type: String,
      default: null
    },
    elevation: {
      type: [String, Number],
      default: null
    },
    rounded: {
      type: [Boolean, String],
      default: false
    },
    loading: {
      type: Boolean,
      default: false
    },
    loadingColor: {
      type: String,
      default: 'primary'
    },
    loadingSize: {
      type: [String, Number],
      default: 40
    },
    hover: {
      type: Boolean,
      default: false
    },
    clickable: {
      type: Boolean,
      default: false
    },
    showDefaultActions: {
      type: Boolean,
      default: false
    },
    primaryActionText: {
      type: String,
      default: '확인'
    },
    secondaryActionText: {
      type: String,
      default: ''
    },
    customClass: {
      type: [String, Array, Object],
      default: null
    }
  },
  emits: ['action', 'click'],
  setup(props, { emit }) {
    const cardClasses = computed(() => {
      const classes = ['shared-vuetify-card'];
      
      if (props.hover) classes.push('shared-card-hover');
      if (props.clickable) classes.push('shared-card-clickable');
      if (props.rounded) {
        classes.push(typeof props.rounded === 'string' ? props.rounded : 'rounded-lg');
      }
      if (props.customClass) {
        if (Array.isArray(props.customClass)) {
          classes.push(...props.customClass);
        } else if (typeof props.customClass === 'object') {
          Object.keys(props.customClass).forEach(key => {
            if (props.customClass[key]) classes.push(key);
          });
        } else {
          classes.push(props.customClass);
        }
      }
      
      return classes;
    });

    const computedElevation = computed(() => {
      if (props.elevation !== null) return props.elevation;
      return props.variant === 'elevated' ? 2 : 0;
    });

    const computedColor = computed(() => {
      return props.color || undefined;
    });

    return {
      cardClasses,
      computedElevation,
      computedColor
    };
  }
});
</script>

<style scoped>
.shared-vuetify-card {
  transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
}

.shared-card-hover:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.15) !important;
}

.shared-card-clickable {
  cursor: pointer;
}

.shared-card-title {
  font-weight: 600;
  font-size: 1.25rem;
}

.shared-card-subtitle {
  opacity: 0.7;
  font-size: 0.9rem;
}

.shared-card-content {
  position: relative;
}

.shared-card-actions {
  padding: 12px 16px;
}

.shared-card-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1;
}

/* 커스텀 테마 색상 사용 예시 */
.shared-vuetify-card.theme-brand {
  border-left: 4px solid var(--v-theme-brand);
}

.shared-vuetify-card.theme-brand .shared-card-title {
  color: var(--v-theme-brand);
}
</style>