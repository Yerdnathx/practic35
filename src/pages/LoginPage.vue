<script setup>
import { ref, reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth.js'
const authStore = useAuthStore()
const router = useRouter()
const route = useRoute()
const form = reactive({ username: '', password: '' })
const error = ref('')
const isLoading = ref(false)
async function handleSubmit() {
  if (isLoading.value) return
  error.value = ''; isLoading.value = true
  try {
    await authStore.login({ username: form.username.trim(), password: form.password.trim() })
    const redirect = route.query.redirect
    const target = typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//')
      && router.resolve(redirect).meta.requiresAuth ? redirect : '/profile'
    await router.replace(target)
  } catch (err) { error.value = err instanceof Error ? err.message : 'Ошибка входа' }
  finally { isLoading.value = false }
}
</script>

<template>
<main class="page login"><h1>Вход в систему</h1>
  <p v-if="route.query.expired" role="alert" class="error">Сессия истекла. Войдите повторно.</p>
   <form @submit.prevent="handleSubmit">
    <div class="field"><label for="username">Логин</label><input id="username" v-model="form.username" autocomplete="username" required /></div>
    <div class="field"><label for="password">Пароль</label><input id="password" v-model="form.password" type="password" autocomplete="current-password" required /></div>
    <p class="hint">Демо-учётные записи: admin / admin123, user / user123.</p>
    <button :disabled="isLoading">{{ isLoading ? 'Вход...' : 'Войти' }}</button>
    <p v-if="error" class="error" role="alert">{{ error }}</p>
  </form>
</main>
</template>

<style scoped>
.login { max-width: 430px; margin: 20px auto; } button { width:100%; }
</style>
