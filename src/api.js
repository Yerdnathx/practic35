import { useAuthStore } from './stores/auth.js'
import { useLoadingStore } from './stores/loading.js'
export class ApiError extends Error {
  constructor(message, status) { super(message); this.status = status }
}
export async function fetchProtectedData() {
  const auth = useAuthStore()
  if (!auth.validateToken()) throw new ApiError('Сессия истекла. Войдите снова.', 401)
  if (!auth.isAdmin) throw new ApiError('Недостаточно прав.', 403)
  const loadingStore = useLoadingStore()
  return loadingStore.track(async () => {
    const started = Date.now()
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 12000)
    try {
      const response = await fetch('https://jsonplaceholder.typicode.com/posts/1', {
        headers: { Authorization: 'Bearer ' + auth.token, 'Content-Type': 'application/json' },
        signal: controller.signal,
      })
      if (!response.ok) throw new ApiError(response.status === 401 ? 'Требуется повторная авторизация.' : 'Ошибка сервера: ' + response.status, response.status)
      return await response.json()
    } catch (error) {
      if (error instanceof ApiError) throw error
      throw new ApiError(error.name === 'AbortError' ? 'Превышено время ожидания.' : 'Ошибка сети. Проверьте подключение.')
    } finally {
      clearTimeout(timeout)
      // Учебная задержка только для наглядной демонстрации индикатора.
      const remaining = Math.max(0, 900 - (Date.now() - started))
      await new Promise(resolve => setTimeout(resolve, remaining))
    }
  })
}
