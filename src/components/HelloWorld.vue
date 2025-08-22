<template>
  <div class="hello-world">
    <h1 :class="titleClass">{{ title }}</h1>
    <p>{{ message }}</p>
    <button @click="handleClick" :disabled="loading">
      {{ loading ? 'Loading...' : buttonText }}
    </button>
    <div v-if="showExtra" class="extra-content">
      <slot name="extra">
        <p>Default extra content</p>
      </slot>
    </div>
  </div>
</template>

<script>
import { defineComponent, ref, computed } from 'vue';

export default defineComponent({
  name: 'HelloWorld',
  props: {
    title: {
      type: String,
      default: 'Hello World!'
    },
    message: {
      type: String,
      default: 'Welcome to shared-lib component'
    },
    buttonText: {
      type: String,
      default: 'Click me'
    },
    variant: {
      type: String,
      default: 'primary',
      validator: (value) => ['primary', 'secondary', 'success'].includes(value)
    }
  },
  emits: ['click', 'ready'],
  setup(props, { emit }) {
    const loading = ref(false);
    const showExtra = ref(false);

    const titleClass = computed(() => {
      return `title title--${props.variant}`;
    });

    const handleClick = async () => {
      loading.value = true;
      showExtra.value = !showExtra.value;
      
      emit('click', {
        variant: props.variant,
        showExtra: showExtra.value
      });

      // 시뮬레이션 지연
      setTimeout(() => {
        loading.value = false;
        emit('ready');
      }, 1000);
    };

    return {
      loading,
      showExtra,
      titleClass,
      handleClick
    };
  }
});
</script>

<style scoped>
.hello-world {
  padding: 20px;
  text-align: center;
  border-radius: 8px;
  background: #f5f5f5;
}

.title {
  margin-bottom: 16px;
  font-weight: bold;
}

.title--primary {
  color: #007bff;
}

.title--secondary {
  color: #6c757d;
}

.title--success {
  color: #28a745;
}

button {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  background: #007bff;
  color: white;
  cursor: pointer;
  transition: all 0.2s;
}

button:hover:not(:disabled) {
  background: #0056b3;
}

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.extra-content {
  margin-top: 16px;
  padding: 12px;
  background: white;
  border-radius: 4px;
}
</style>