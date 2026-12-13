<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import BrandLogo from '@/components/BrandLogo.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
const user = useUserStore()
const router = useRouter()
const route = useRoute()
async function logout() {
  if (!(await router.push({ name: 'AdminLogin' }))) user.clear()
}
</script>
<template>
  <aside class="side">
    <div class="brand"><BrandLogo /><strong>Administración</strong></div>
    <nav aria-label="Administración">
      <small>Sitio web</small>
      <RouterLink
        to="/admin/contenido"
        :class="{ selected: route.name === 'AdminContent' && !route.query.fotos }"
        ><BaseIcon name="pen" />Contenido</RouterLink
      >
      <RouterLink to="/admin/contenido?fotos=1" :class="{ selected: route.query.fotos }"
        ><BaseIcon name="leaf" />Imágenes</RouterLink
      >
      <RouterLink to="/admin" :class="{ selected: String(route.name).startsWith('AdminProduct') }"
        ><BaseIcon name="cubes" />Productos</RouterLink
      >
      <RouterLink to="/admin/perfil" :class="{ selected: route.name === 'AdminProfile' }"
        ><BaseIcon name="shield" />Mi perfil</RouterLink
      >
      <a href="/" target="_blank" rel="noopener"
        ><BaseIcon name="arrow-up-right-from-square" />Ver sitio</a
      >
    </nav>
    <div class="profile">
      <small>Administrador</small><span>{{ user.user?.email }}</span>
      <button @click="logout"><BaseIcon name="right-from-bracket" />Cerrar sesión</button>
    </div>
  </aside>
</template>
<style scoped lang="scss">
.side {
  position: fixed;
  inset: 0 auto 0 0;
  width: 252px;
  display: flex;
  flex-direction: column;
  gap: 2rem;
  z-index: 20;
  background: #093f33;
  color: white;
  padding: 1.25rem;
  overflow: auto;
  font-size: 0.93rem;
}
.brand {
  background: white;
  padding: 0.6rem;
  border-radius: 14px;
  color: $forest;
  display: flex;
  align-items: center;
  gap: 0.65rem;
  font-size: 0.8rem;
}
.brand :deep(img) {
  height: 2.6rem;
  max-width: 64px;
  object-fit: contain;
}
nav,
.profile {
  display: grid;
  gap: 0.4rem;
}
small {
  color: #add7c6;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  font-size: 0.68rem;
  font-weight: 700;
  padding: 0.5rem;
}
a,
button {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  border-radius: 0.65rem;
  padding: 0.85rem;
  font-weight: 500;
}
a:hover,
button:hover {
  background: #ffffff16;
}
.selected,
.selected:hover {
  background: #d5f2d9;
  color: #0a4031;
}
.profile {
  margin-top: auto;
  padding-top: 1rem;
  border-top: 1px solid #ffffff30;
  font-size: 0.82rem;
  overflow-wrap: anywhere;
}
.profile span {
  padding: 0 0.5rem;
}
@media (max-width: 900px) {
  .side {
    position: relative;
    width: 100%;
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 0.75rem;
    padding: 0.8rem;
  }
  .brand {
    justify-self: start;
  }
  .brand :deep(img) {
    height: 1.9rem;
  }
  nav {
    grid-area: 2/1/3/3;
    display: flex;
    flex-wrap: wrap;
  }
  .profile {
    margin: 0;
    border: 0;
    padding: 0;
    align-items: center;
  }
  small,
  .profile span {
    display: none;
  }
  a,
  button {
    font-size: 0.8rem;
    padding: 0.55rem;
    gap: 0.4rem;
  }
}
</style>
