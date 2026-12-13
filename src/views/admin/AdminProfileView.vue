<script setup lang="ts">
import { ref } from 'vue'
import AdminBar from '@/components/admin/AdminBar.vue'
import { authService } from '@/services/auth.service'
import { useUserStore } from '@/stores/user'
import { useToastStore } from '@/stores/toast'
const user = useUserStore(),
  toast = useToastStore()
const current = ref(''),
  next = ref(''),
  repeat = ref(''),
  busy = ref(false)
async function change() {
  if (next.value !== repeat.value) return toast.error('Las contraseñas nuevas no coinciden')
  if (busy.value) return
  busy.value = true
  try {
    await authService.changePassword(current.value, next.value)
    current.value = next.value = repeat.value = ''
    toast.success('Contraseña actualizada')
  } catch (e) {
    toast.error((e as Error).message)
  } finally {
    busy.value = false
  }
}
</script>
<template>
  <div>
    <AdminBar />
    <form @submit.prevent="change">
      <h1>Mi perfil</h1>
      <p>Administrador · {{ user.user?.email }}</p>
      <h2>Cambiar contraseña</h2>
      <label
        >Contraseña actual<input
          type="password"
          autocomplete="current-password"
          required
          v-model="current"
      /></label>
      <label
        >Nueva contraseña (mínimo 8 caracteres)<input
          type="password"
          autocomplete="new-password"
          minlength="8"
          required
          v-model="next"
      /></label>
      <label
        >Repite la nueva contraseña<input
          type="password"
          autocomplete="new-password"
          minlength="8"
          required
          v-model="repeat"
      /></label>
      <button class="btn btn--primary" :disabled="busy">Guardar contraseña</button>
    </form>
  </div>
</template>
<style scoped lang="scss">
form {
  display: grid;
  gap: 1rem;
  max-width: 540px;
  margin: 2rem auto;
  padding: 1.5rem;
}
h1 {
  font-size: 2rem;
}
h2 {
  font-size: 1.25rem;
  margin-top: 1rem;
}
input {
  margin-top: 0.35rem;
}
</style>
