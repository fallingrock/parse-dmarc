<script setup>
import { computed, onMounted, onUnmounted, watch } from 'vue';

const props = defineProps({
  show: Boolean,
  rdap: Object,
  loading: Boolean,
  error: String
});

const emit = defineEmits(['update:show']);

const rdapDetails = computed(() => {
  if (!props.rdap) return [];

  const data = props.rdap;

  const fields = {
    'IP Range': data.startAddress && data.endAddress
        ? `${data.startAddress} - ${data.endAddress}`
        : null,
    'IP Version': data.ipVersion,
    'Network Name': data.name,
    'Network Type': data.type,
    'Country': data.country,
    'Registry': data.port43,
    'Handle': data.handle,
    'Parent Handle': data.parentHandle,
    'Status': (data.status || []).join(', '),
    'Registered': data.registered,
    'Last Updated': data.updated
  };

  // noinspection JSUnusedLocalSymbols
  return Object.entries(fields)
      .filter(([key, value]) => value)
      .map(([label, value]) => ({ label, value }));
});

function close() {
  emit('update:show', false);
}

function handleKeydown(event) {
  if (event.key === 'Escape') close();
}

watch(() => props.show, (visible) => {
  document.body.style.overflow = visible ? 'hidden' : '';
});

onMounted(() => {
  document.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeydown);
  document.body.style.overflow = '';
});
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="show" class="rdap-overlay rdap-backdrop" @click.self="close">
      <div
          class="rdap-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="rdap-title"
      >
        <header class="rdap-header">
          <h2 class="rdap-title">
            <svg width="20"
                 height="20"
                 fill="currentColor"
                 class="bi bi-info-circle"
                 viewBox="0 0 16 16"
            >
              <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16"/>
              <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0"/>
            </svg>
            IP Registration Information
          </h2>
          <button class="rdap-close" @click="close" aria-label="Close">
            <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </header>

        <main class="rdap-content">
          <div v-if="loading" class="rdap-loading">
            <div class="rdap-spinner"></div>
            Retrieving registration information...
          </div>

          <div v-else-if="error" class="rdap-error">
            {{ error }}
          </div>

          <template v-else-if="rdap">
            <h4>{{ rdap.name || 'IP Network' }}</h4>
            <div class="rdap-handle">{{ rdap.handle }}</div>

            <table class="rdap-table">
              <tbody>
              <tr v-for="item in rdapDetails" :key="item.label">
                <th>{{ item.label }}</th>
                <td>{{ item.value }}</td>
              </tr>
              </tbody>
            </table>

            <section v-if="rdap.entities?.length">
              <h4>Organizations</h4>

              <div
                  v-for="(entity, index) in rdap.entities"
                  :key="index"
                  class="rdap-entity"
              >
                <strong>{{ entity.name }}</strong>
                <div>{{ entity.roles }}</div>
                <div v-if="entity.email">{{ entity.email }}</div>
                <div v-if="entity.phone">{{ entity.phone }}</div>
              </div>
            </section>

            <section v-if="rdap.remarks?.length">
              <h4>Additional Information</h4>
              <ul>
                <template v-for="(remark, index) in rdap.remarks" :key="index">
                  <li v-if="remark && String(remark).trim() !== ''">
                  {{ remark }}
                </li>
                </template>
              </ul>
            </section>
          </template>
        </main>
      </div>
    </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.rdap-title {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0;
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--text-main);
}

.rdap-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  padding: 16px;
}

.rdap-title svg {
  color: var(--text-muted);
}
.rdap-overlay {
  position: fixed;
  inset: 0;
  z-index: 10000;
  background: rgba(0, 0, 0, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.rdap-modal {
  background: var(--bg-card);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  width: 100%;
  max-width: 480px;
  max-height: 90vh;
  overflow: auto;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
}

.rdap-header,
.rdap-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid var(--border-subtle);
}

.rdap-footer {
  border-top: 1px solid #ddd;
  border-bottom: none;
  justify-content: flex-end;
}

.rdap-header h2 {
  margin: 0;
  font-size: 18px;
}

.rdap-close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: none;
  background: transparent;
  color: var(--text-muted);
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: all 0.2s;
}

.rdap-close:hover {
  background: var(--bg-app);
  color: var(--text-main);
}

.rdap-content {
  padding: 20px;
  overflow-y: auto;
}

.rdap-handle {
  color: #777;
  margin-bottom: 16px;
}

.rdap-table {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 20px;
}

.rdap-table th,
.rdap-table td {
  padding: 9px;
  border-bottom: 1px solid #eee;
  text-align: left;
  vertical-align: top;
}

.rdap-table th {
  width: 35%;
  color: #555;
}

.rdap-entity {
  margin: 12px 0;
}

.rdap-entity div {
  font-size: 14px;
  color: #555;
}

.rdap-content section h4 {
  border-bottom: 1px solid #ddd;
  padding-bottom: 8px;
}

.rdap-error {
  color: #b00020;
  padding: 12px;
  background: #fff0f0;
}

.rdap-loading {
  text-align: center;
  padding: 30px;
}

.rdap-spinner {
  width: 28px;
  height: 28px;
  border: 3px solid #ddd;
  border-top-color: #333;
  border-radius: 50%;
  animation: rdap-spin 0.8s linear infinite;
  margin: 0 auto 12px;
}

.rdap-footer button {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: none;
  background: transparent;
  color: var(--text-muted);
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: all 0.2s;
}

.rdap-footer button:hover {
  background: var(--bg-app);
  color: var(--text-main);
}
@keyframes rdap-spin {
  to { transform: rotate(360deg); }
}
</style>
