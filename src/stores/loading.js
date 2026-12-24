import { defineStore } from 'pinia'
export const useLoadingStore = defineStore('loading', {
  state: () => ({ pending: 0 }),
  getters: { isLoading: state => state.pending > 0 },
  actions: {
    begin() { this.pending += 1 },
    end() { this.pending = Math.max(0, this.pending - 1) },
    async track(task) {
      this.begin()
      try { return await task() }
      finally { this.end() }
    },
  },
})
