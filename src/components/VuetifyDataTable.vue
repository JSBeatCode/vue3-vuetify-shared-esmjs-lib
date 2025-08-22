<template>
  <div class="shared-data-table">
    <!-- 테이블 헤더 영역 -->
    <div v-if="showHeader" class="shared-table-header">
      <div class="d-flex justify-space-between align-center mb-4">
        <div>
          <h3 v-if="title" class="text-h6">{{ title }}</h3>
          <p v-if="subtitle" class="text-caption text-medium-emphasis">{{ subtitle }}</p>
        </div>
        <div class="d-flex align-center ga-2">
          <!-- 커스텀 액션 슬롯 -->
          <slot name="header-actions" />
          
          <!-- 검색 -->
          <v-text-field
            v-if="searchable"
            v-model="searchQuery"
            :placeholder="searchPlaceholder"
            prepend-inner-icon="mdi-magnify"
            variant="outlined"
            density="compact"
            hide-details
            clearable
            class="search-field"
          />
          
          <!-- 새로고침 버튼 -->
          <v-btn
            v-if="refreshable"
            icon="mdi-refresh"
            variant="text"
            :loading="refreshing"
            @click="handleRefresh"
          />
        </div>
      </div>
    </div>

    <!-- 데이터 테이블 -->
    <v-data-table
      :headers="computedHeaders"
      :items="filteredItems"
      :loading="loading || refreshing"
      :items-per-page="itemsPerPage"
      :items-per-page-options="itemsPerPageOptions"
      :show-select="selectable"
      :show-expand="expandable"
      :sort-by="sortBy"
      :class="tableClasses"
      v-model:expanded="expandedItems"
      v-model="selectedItems"
      v-bind="$attrs"
      @click:row="handleRowClick"
    >
      <!-- 로딩 슬롯 -->
      <template #loading>
        <v-skeleton-loader
          type="table-row@6"
          class="mx-auto"
        />
      </template>

      <!-- 빈 상태 슬롯 -->
      <template #no-data>
        <div class="text-center py-8">
          <v-icon size="64" color="grey-lighten-2">{{ noDataIcon }}</v-icon>
          <p class="text-h6 text-medium-emphasis mt-2">{{ noDataText }}</p>
          <v-btn
            v-if="noDataAction"
            color="primary"
            variant="outlined"
            @click="$emit('no-data-action')"
          >
            {{ noDataActionText }}
          </v-btn>
        </div>
      </template>

      <!-- 동적 컬럼 슬롯 -->
      <template
        v-for="header in computedHeaders"
        :key="header.key"
        #[`item.${header.key}`]="{ item }"
      >
        <slot
          :name="`item.${header.key}`"
          :item="item"
          :value="getNestedValue(item, header.key)"
        >
          <!-- 기본 렌더링 -->
          <template v-if="header.type === 'avatar'">
            <v-avatar :size="32">
              <v-img v-if="getNestedValue(item, header.key)" :src="getNestedValue(item, header.key)" />
              <v-icon v-else icon="mdi-account" />
            </v-avatar>
          </template>

          <template v-else-if="header.type === 'chip'">
            <v-chip 
              :color="getChipColor(getNestedValue(item, header.key), header)"
              size="small"
            >
              {{ getNestedValue(item, header.key) }}
            </v-chip>
          </template>

          <template v-else-if="header.type === 'boolean'">
            <v-icon 
              :icon="getNestedValue(item, header.key) ? 'mdi-check' : 'mdi-close'"
              :color="getNestedValue(item, header.key) ? 'success' : 'error'"
            />
          </template>

          <template v-else-if="header.type === 'date'">
            {{ formatDate(getNestedValue(item, header.key), header.format || 'YYYY-MM-DD') }}
          </template>

          <template v-else-if="header.type === 'currency'">
            {{ formatCurrency(getNestedValue(item, header.key)) }}
          </template>

          <template v-else-if="header.type === 'actions'">
            <div class="d-flex ga-1">
              <v-btn
                v-for="action in header.actions"
                :key="action.key"
                :icon="action.icon"
                :color="action.color || 'primary'"
                size="small"
                variant="text"
                @click.stop="$emit('action', { action: action.key, item })"
              />
            </div>
          </template>

          <template v-else>
            {{ getNestedValue(item, header.key) }}
          </template>
        </slot>
      </template>

      <!-- 확장 슬롯 -->
      <template v-if="expandable" #expanded-row="{ columns, item }">
        <tr>
          <td :colspan="columns.length" class="pa-4">
            <slot name="expanded-row" :item="item">
              <v-card variant="outlined">
                <v-card-text>
                  <pre class="text-caption">{{ JSON.stringify(item, null, 2) }}</pre>
                </v-card-text>
              </v-card>
            </slot>
          </td>
        </tr>
      </template>

      <!-- 바닥 페이지네이션 슬롯 -->
      <template #bottom>
        <div class="d-flex justify-space-between align-center pa-2">
          <div class="text-caption text-medium-emphasis">
            {{ totalText }}
          </div>
          <div v-if="showSelection && selectedItems.length > 0" class="text-caption">
            {{ selectedItems.length }}개 선택됨
          </div>
        </div>
      </template>
    </v-data-table>

    <!-- 선택된 항목 액션 바 -->
    <v-slide-y-transition>
      <v-card 
        v-if="selectable && selectedItems.length > 0"
        class="shared-selection-bar"
        color="primary"
        variant="flat"
      >
        <v-card-text class="d-flex align-center justify-space-between pa-3">
          <span class="text-white">
            {{ selectedItems.length }}개 항목이 선택됨
          </span>
          <div class="d-flex ga-2">
            <slot name="selection-actions" :selected="selectedItems">
              <v-btn
                color="white"
                variant="text"
                size="small"
                @click="selectedItems = []"
              >
                선택 해제
              </v-btn>
            </slot>
          </div>
        </v-card-text>
      </v-card>
    </v-slide-y-transition>
  </div>
</template>

<script>
import { defineComponent, computed, ref, watch } from 'vue';

export default defineComponent({
  name: 'VuetifyDataTable',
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
    headers: {
      type: Array,
      required: true
    },
    items: {
      type: Array,
      default: () => []
    },
    loading: {
      type: Boolean,
      default: false
    },
    searchable: {
      type: Boolean,
      default: true
    },
    searchPlaceholder: {
      type: String,
      default: '검색...'
    },
    selectable: {
      type: Boolean,
      default: false
    },
    expandable: {
      type: Boolean,
      default: false
    },
    refreshable: {
      type: Boolean,
      default: true
    },
    showHeader: {
      type: Boolean,
      default: true
    },
    showSelection: {
      type: Boolean,
      default: true
    },
    itemsPerPage: {
      type: Number,
      default: 10
    },
    itemsPerPageOptions: {
      type: Array,
      default: () => [5, 10, 25, 50, -1]
    },
    sortBy: {
      type: Array,
      default: () => []
    },
    noDataText: {
      type: String,
      default: '데이터가 없습니다'
    },
    noDataIcon: {
      type: String,
      default: 'mdi-database-off'
    },
    noDataAction: {
      type: Boolean,
      default: false
    },
    noDataActionText: {
      type: String,
      default: '새로고침'
    },
    dense: {
      type: Boolean,
      default: false
    },
    striped: {
      type: Boolean,
      default: false
    }
  },
  emits: ['refresh', 'row-click', 'action', 'no-data-action', 'selection-change'],
  setup(props, { emit }) {
    const searchQuery = ref('');
    const selectedItems = ref([]);
    const expandedItems = ref([]);
    const refreshing = ref(false);

    // 필터링된 아이템
    const filteredItems = computed(() => {
      if (!props.searchable || !searchQuery.value) {
        return props.items;
      }

      const query = searchQuery.value.toLowerCase();
      return props.items.filter(item => {
        return props.headers.some(header => {
          const value = getNestedValue(item, header.key);
          return value && value.toString().toLowerCase().includes(query);
        });
      });
    });

    // 계산된 헤더
    const computedHeaders = computed(() => {
      return props.headers.map(header => ({
        ...header,
        key: header.key || header.value, // v3 호환성
        sortable: header.sortable !== false
      }));
    });

    // 테이블 클래스
    const tableClasses = computed(() => {
      const classes = ['shared-vuetify-table'];
      if (props.dense) classes.push('table-dense');
      if (props.striped) classes.push('table-striped');
      return classes;
    });

    // 총 개수 텍스트
    const totalText = computed(() => {
      const total = filteredItems.value.length;
      const originalTotal = props.items.length;
      
      if (total !== originalTotal) {
        return `총 ${originalTotal}개 중 ${total}개 표시`;
      }
      return `총 ${total}개`;
    });

    // 중첩된 객체 값 가져오기
    const getNestedValue = (obj, path) => {
      return path.split('.').reduce((o, p) => o?.[p], obj);
    };

    // 칩 색상 결정
    const getChipColor = (value, header) => {
      if (header.chipColors && header.chipColors[value]) {
        return header.chipColors[value];
      }
      
      // 기본 색상 매핑
      const colorMap = {
        'active': 'success',
        'inactive': 'error',
        'pending': 'warning',
        'completed': 'info',
        'cancelled': 'error'
      };
      
      return colorMap[value?.toLowerCase()] || 'default';
    };

    // 날짜 포맷팅
    const formatDate = (date, format) => {
      if (!date) return '';
      const d = new Date(date);
      if (isNaN(d.getTime())) return '';
      
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      
      return format
        .replace('YYYY', year)
        .replace('MM', month)
        .replace('DD', day);
    };

    // 통화 포맷팅
    const formatCurrency = (amount) => {
      if (isNaN(amount)) return '0';
      return new Intl.NumberFormat('ko-KR', {
        style: 'currency',
        currency: 'KRW'
      }).format(amount);
    };

    // 새로고침 핸들러
    const handleRefresh = async () => {
      refreshing.value = true;
      try {
        await emit('refresh');
      } finally {
        setTimeout(() => {
          refreshing.value = false;
        }, 500);
      }
    };

    // 행 클릭 핸들러
    const handleRowClick = (event, { item }) => {
      emit('row-click', item);
    };

    // 선택 변경 감지
    watch(selectedItems, (newValue) => {
      emit('selection-change', newValue);
    }, { deep: true });

    return {
      searchQuery,
      selectedItems,
      expandedItems,
      refreshing,
      filteredItems,
      computedHeaders,
      tableClasses,
      totalText,
      getNestedValue,
      getChipColor,
      formatDate,
      formatCurrency,
      handleRefresh,
      handleRowClick
    };
  }
});
</script>

<style scoped>
.shared-data-table {
  width: 100%;
}

.shared-table-header {
  padding: 16px 0;
}

.search-field {
  max-width: 300px;
}

.shared-vuetify-table {
  border-radius: 8px;
  overflow: hidden;
}

.shared-vuetify-table.table-dense :deep(.v-data-table__td) {
  height: 40px !important;
}

.shared-vuetify-table.table-striped :deep(.v-data-table__tr:nth-child(even)) {
  background-color: rgba(0, 0, 0, 0.02);
}

.shared-selection-bar {
  position: fixed;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 10;
  border-radius: 28px;
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.15);
}

/* 다크 테마 스트라이프 */
.v-theme--dark .shared-vuetify-table.table-striped :deep(.v-data-table__tr:nth-child(even)) {
  background-color: rgba(255, 255, 255, 0.02);
}
</style>