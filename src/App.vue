<script setup>
import { useAuthStore } from './stores/auth.js'
import { useLoadingStore } from './stores/loading.js'
const authStore = useAuthStore()
const loadingStore = useLoadingStore()
</script>
<template>
  <div :inert="loadingStore.isLoading || undefined" :aria-busy="loadingStore.isLoading">
    <header><nav>
      <template v-if="authStore.isAuthenticated">
        <span>Авторизован как <strong>{{ authStore.role }}</strong></span>
        <RouterLink to="/profile">Профиль</RouterLink>
        <RouterLink v-if="authStore.isAdmin" to="/admin">Админ-панель</RouterLink>
      </template>
      <RouterLink v-else to="/login">Войти</RouterLink>
    </nav></header>
    <RouterView />
  </div>
  <Teleport to="body">
    <div v-if="loadingStore.isLoading" class="loading-overlay" role="status" aria-live="polite">
      <div class="loading-panel"><span class="spinner" aria-hidden="true"></span><strong>Загрузка данных...</strong><span>Пожалуйста, подождите</span></div>
    </div>
  </Teleport>
</template>
<style scoped>
.loading-overlay { position:fixed; inset:0; z-index:9999; background:rgba(15,35,25,.66); display:grid; place-items:center; padding:16px; }
.loading-panel { display:flex; flex-direction:column; align-items:center; gap:16px; background:white; padding:32px; border-radius:12px; box-shadow:0 12px 40px #0004; }
.loading-panel .spinner { width:48px; height:48px; border-width:5px; }
</style>
