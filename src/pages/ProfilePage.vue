<script setup>
import { useAuthStore } from '../stores/auth.js'
import { useRouter } from 'vue-router'
const authStore = useAuthStore()
const router = useRouter()
function logout() { authStore.logout(); router.replace('/login') }
</script>

<template>
<main class="page"><h1>Профиль пользователя</h1>
  <p>Роль: <strong>{{ authStore.role }}</strong></p>
  <div class="actions">
    <RouterLink v-if="authStore.isAdmin" class="button" to="/admin">Перейти в панель администратора</RouterLink>
    <button class="danger" @click="logout">Выйти</button>
  </div>
  <p v-if="$route.query.denied" class="error" role="alert">Недостаточно прав для доступа к панели администратора.</p>
  <p v-if="$route.query.expired" class="error" role="alert">Сессия истекла. Войдите повторно.</p>
</main>
</template>
