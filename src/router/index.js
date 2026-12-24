import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth.js'
import LoginPage from '../pages/LoginPage.vue'
import ProfilePage from '../pages/ProfilePage.vue'
import AdminPage from '../pages/AdminPage.vue'
const router = createRouter({ history: createWebHistory(), routes: [
  { path:'/', redirect:'/profile' },
  { path:'/login', name:'Login', component:LoginPage, meta:{ guestOnly:true } },
  { path:'/profile', name:'Profile', component:ProfilePage, meta:{ requiresAuth:true, roles:['user','admin'] } },
  { path:'/admin', name:'Admin', component:AdminPage, meta:{ requiresAuth:true, roles:['admin'] } },
  { path:'/:pathMatch(.*)*', redirect:'/profile' },
] })
router.beforeEach(to => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth && !auth.validateToken()) {
    auth.logout()
    return { name:'Login', query:{ redirect:to.fullPath } }
  }
  if (to.meta.roles && !to.meta.roles.includes(auth.role)) return { name:'Profile', query:{ denied:'1' } }
  if (to.meta.guestOnly && auth.validateToken()) return { name:'Profile' }
})
export default router
