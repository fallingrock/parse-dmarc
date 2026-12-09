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
    <div v-if="show" class="rdap-overlay" @click.self="close">
      <div
          class="rdap-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="rdap-title"
      >
        <header class="rdap-header">
          <h3 id="rdap-title">IP Registration Information</h3>
          <button class="rdap-close" @click="close" aria-label="Close">
            &times;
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
                <li v-for="(remark, index) in rdap.remarks" :key="index">
                  {{ remark }}
                </li>
              </ul>
            </section>
          </template>
        </main>

        <footer class="rdap-footer">
          <button @click="close">Close</button>
        </footer>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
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
  background: white;
  color: #222;
  width: 100%;
  max-width: 650px;
  max-height: 85vh;
  display: flex;
  flex-direction: column;
  border-radius: 8px;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.3);
}

.rdap-header,
.rdap-footer {
  padding: 16px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid #ddd;
}

.rdap-footer {
  border-top: 1px solid #ddd;
  border-bottom: none;
  justify-content: flex-end;
}

.rdap-header h3 {
  margin: 0;
  font-size: 18px;
}

.rdap-close {
  border: none;
  background: none;
  font-size: 26px;
  cursor: pointer;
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
  padding: 8px 20px;
  cursor: pointer;
}

@keyframes rdap-spin {
  to { transform: rotate(360deg); }
}
</style>
