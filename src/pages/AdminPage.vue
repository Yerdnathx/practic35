<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { fetchProtectedData } from '../api.js'
import { useAuthStore } from '../stores/auth.js'
import { useLoadingStore } from '../stores/loading.js'
const authStore = useAuthStore()
const loadingStore = useLoadingStore()
const router = useRouter()
const data = ref(null)
const error = ref('')
const loading = ref(false)
async function requestData() {
  if (loading.value || loadingStore.isLoading) return
  loading.value = true; error.value = ''; data.value = null
  try { data.value = await fetchProtectedData() }
  catch (err) {
    error.value = err.message || 'Ошибка запроса'
    if (err.status === 401) {
      authStore.logout()
      await router.replace({ path: '/login', query: { redirect: '/admin', expired: '1' } })
    }
  } finally { loading.value = false }
}
</script>

<template>
<main class="page"><h1>Панель администратора</h1><p>Здесь только администраторы.</p>
  <p v-if="loading" role="status">Загрузка...</p>
  <section v-else-if="data" class="data"><h2>Данные, доступные только админу</h2><pre>{{ JSON.stringify(data, null, 2) }}</pre></section>
  <p v-else-if="error" class="error" role="alert">{{ error }}</p>
  <div class="actions"><button :disabled="loading || loadingStore.isLoading" @click="requestData">Запросить защищённые данные</button>
    <RouterLink to="/profile">Назад в профиль</RouterLink></div>
  <p class="hint">JSONPlaceholder — учебный публичный API. Ограничения ролей имитируются приложением.</p>
</main>
</template>

<style scoped>
.data { background:#edf6f0; border-radius:8px; padding:16px; margin-bottom:16px; }
</style>
