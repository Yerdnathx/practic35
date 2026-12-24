import { defineStore } from 'pinia'
const tokens = { admin: 'fake-admin-token', user: 'fake-user-token' }
function isValid(token, role) { return (role === 'admin' || role === 'user') && token === tokens[role] }
export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('auth_token') || null,
    role: localStorage.getItem('auth_role') || null,
    user: null,
  }),
  getters: {
    isAuthenticated: state => isValid(state.token, state.role),
    isAdmin: state => isValid(state.token, state.role) && state.role === 'admin',
    isUser: state => isValid(state.token, state.role) && state.role === 'user',
  },
  actions: {
    login({ username, password }) {
      let role
      if (username === 'admin' && password === 'admin123') role = 'admin'
      else if (username === 'user' && password === 'user123') role = 'user'
      else throw new Error('Неверный логин или пароль.')
      this.role = role; this.token = tokens[role]; this.user = { username }
      localStorage.setItem('auth_token', this.token)
      localStorage.setItem('auth_role', this.role)
    },
    logout() {
      this.token = null; this.role = null; this.user = null
      localStorage.removeItem('auth_token'); localStorage.removeItem('auth_role')
    },
    validateToken() {
      return isValid(this.token, this.role) && localStorage.getItem('auth_token') === this.token
        && localStorage.getItem('auth_role') === this.role
    },
  },
})
