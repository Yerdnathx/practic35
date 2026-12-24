import test from 'node:test'
import assert from 'node:assert/strict'
import { createPinia, setActivePinia } from 'pinia'
import { useAuthStore } from '../src/stores/auth.js'
import { useLoadingStore } from '../src/stores/loading.js'
import { fetchProtectedData } from '../src/api.js'
const storage = new Map()
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
  getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value), removeItem: key => storage.delete(key),
} })
test('авторизация, роли и выход', () => {
  storage.clear(); setActivePinia(createPinia()); const auth=useAuthStore()
  assert.throws(() => auth.login({username:'user',password:'wrong'}))
  auth.login({username:'user',password:'user123'}); assert.equal(auth.isUser,true); assert.equal(auth.isAdmin,false)
  auth.logout(); assert.equal(auth.validateToken(),false)
  auth.login({username:'admin',password:'admin123'}); assert.equal(auth.validateToken(),true)
  setActivePinia(createPinia()); assert.equal(useAuthStore().isAdmin,true)
})
test('индикатор снимается при успехе и ошибке; параллельность', async () => {
  setActivePinia(createPinia()); const store=useLoadingStore()
  let finish; const a=store.track(() => new Promise(resolve => { finish=resolve }))
  const b=store.track(async () => { throw new Error('failure') })
  assert.equal(store.pending,2); await assert.rejects(b); assert.equal(store.isLoading,true)
  finish('ok'); assert.equal(await a,'ok'); assert.equal(store.isLoading,false)
})
test('API отправляет Bearer и освобождает индикатор', async () => {
  storage.clear(); setActivePinia(createPinia()); const auth=useAuthStore(); const loading=useLoadingStore()
  await assert.rejects(fetchProtectedData(), e => e.status===401)
  auth.login({username:'user',password:'user123'})
  await assert.rejects(fetchProtectedData(), e => e.status===403)
  auth.login({username:'admin',password:'admin123'})
  const original=globalThis.fetch
  try {
    globalThis.fetch=async (url,options) => { assert.equal(options.headers.Authorization,'Bearer fake-admin-token'); return {ok:true,json:async()=>({id:1})} }
    const request=fetchProtectedData(); assert.equal(loading.isLoading,true)
    assert.deepEqual(await request,{id:1}); assert.equal(loading.isLoading,false)
    globalThis.fetch=async()=>({ok:false,status:401})
    await assert.rejects(fetchProtectedData(), e=>e.status===401); assert.equal(loading.isLoading,false)
  } finally { globalThis.fetch=original }
})
