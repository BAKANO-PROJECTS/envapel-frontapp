<script setup lang="ts">
defineProps<{ photos: boolean }>()
const search = defineModel<string>({ required: true })
</script>
<template>
  <nav class="filters" aria-label="Accesos rápidos">
    <button
      v-for="term in [
        'Plano',
        'Carrusel',
        'Sello',
        ...(photos ? ['Bandera', 'Diagrama'] : ['Misión', 'Visión', 'Política de calidad']),
      ]"
      :key="term"
      :aria-pressed="search === term"
      @click="search = search === term ? '' : term"
    >
      {{ term }}
    </button>
    <button v-if="search" @click="search = ''">Limpiar búsqueda</button>
  </nav>
</template>
<style scoped lang="scss">
.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 1rem;
  button {
    color: $forest;
    font-size: $text-sm;
    min-height: 44px;
    border-radius: $radius-pill;
    border: 1px solid $line-strong;
    padding-inline: 0.8rem;
    text-decoration: none;
    &[aria-pressed='true'] {
      background: $forest;
      color: $paper;
    }
  }
}
</style>
