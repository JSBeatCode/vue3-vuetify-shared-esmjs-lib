<template>
  <div class="user-card" :class="cardClass">
    <div class="user-card__avatar">
      <img v-if="user.avatar" :src="user.avatar" :alt="user.name" />
      <div v-else class="avatar-placeholder">
        {{ avatarInitials }}
      </div>
    </div>
    <div class="user-card__content">
      <h3 class="user-card__name">{{ user.name }}</h3>
      <p class="user-card__email">{{ user.email }}</p>
      <p v-if="user.role" class="user-card__role">{{ user.role }}</p>
      <div class="user-card__actions">
        <button @click="handleEdit" class="btn btn--edit">Edit</button>
        <button @click="handleView" class="btn btn--view">View</button>
        <button v-if="showDelete" @click="handleDelete" class="btn btn--delete">Delete</button>
      </div>
    </div>
    <div v-if="user.status" class="user-card__status" :class="`status--${user.status}`">
      {{ statusText }}
    </div>
  </div>
</template>

<script>
import { defineComponent, computed } from 'vue';

export default defineComponent({
  name: 'UserCard',
  props: {
    user: {
      type: Object,
      required: true,
      validator: (user) => user && user.name && user.email
    },
    compact: {
      type: Boolean,
      default: false
    },
    showDelete: {
      type: Boolean,
      default: false
    }
  },
  emits: ['edit', 'view', 'delete'],
  setup(props, { emit }) {
    const cardClass = computed(() => {
      return {
        'user-card--compact': props.compact,
        [`user-card--${props.user.status}`]: props.user.status
      };
    });

    const avatarInitials = computed(() => {
      return props.user.name
        .split(' ')
        .map(word => word.charAt(0))
        .slice(0, 2)
        .join('')
        .toUpperCase();
    });

    const statusText = computed(() => {
      const statusMap = {
        active: 'Active',
        inactive: 'Inactive',
        pending: 'Pending',
        blocked: 'Blocked'
      };
      return statusMap[props.user.status] || props.user.status;
    });

    const handleEdit = () => {
      emit('edit', props.user);
    };

    const handleView = () => {
      emit('view', props.user);
    };

    const handleDelete = () => {
      emit('delete', props.user);
    };

    return {
      cardClass,
      avatarInitials,
      statusText,
      handleEdit,
      handleView,
      handleDelete
    };
  }
});
</script>

<style scoped>
.user-card {
  position: relative;
  display: flex;
  gap: 12px;
  padding: 16px;
  background: white;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  transition: all 0.2s;
}

.user-card:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.user-card--compact {
  padding: 12px;
}

.user-card__avatar {
  flex-shrink: 0;
}

.user-card__avatar img {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
}

.avatar-placeholder {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: #007bff;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 18px;
}

.user-card__content {
  flex: 1;
}

.user-card__name {
  margin: 0 0 4px 0;
  font-size: 16px;
  font-weight: 600;
}

.user-card__email {
  margin: 0 0 4px 0;
  color: #666;
  font-size: 14px;
}

.user-card__role {
  margin: 0 0 12px 0;
  color: #888;
  font-size: 12px;
  text-transform: uppercase;
}

.user-card__actions {
  display: flex;
  gap: 8px;
}

.btn {
  padding: 4px 12px;
  border: 1px solid;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn--edit {
  background: #007bff;
  border-color: #007bff;
  color: white;
}

.btn--view {
  background: #28a745;
  border-color: #28a745;
  color: white;
}

.btn--delete {
  background: #dc3545;
  border-color: #dc3545;
  color: white;
}

.btn:hover {
  opacity: 0.8;
}

.user-card__status {
  position: absolute;
  top: 8px;
  right: 8px;
  padding: 2px 8px;
  font-size: 10px;
  border-radius: 12px;
  text-transform: uppercase;
  font-weight: bold;
}

.status--active {
  background: #d4edda;
  color: #155724;
}

.status--inactive {
  background: #f8d7da;
  color: #721c24;
}

.status--pending {
  background: #fff3cd;
  color: #856404;
}

.status--blocked {
  background: #f5c6cb;
  color: #721c24;
}
</style>