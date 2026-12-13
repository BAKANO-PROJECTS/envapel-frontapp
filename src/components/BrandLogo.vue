<script setup lang="ts">
import { copy } from '@/config/copy'
// Logotipo oficial que entregó el cliente (PNG del paquete Envapel_HTML, sin el margen blanco).
// Sobre fondos oscuros va dentro de una placa blanca para respetar sus colores.
withDefaults(defineProps<{ tone?: 'dark' | 'light' }>(), { tone: 'dark' })
</script>

<template>
  <span class="logo" :class="`logo--${tone}`">
    <img class="logo__img" :src="copy.BrandLogo.src" :alt="copy.BrandLogo.alt" width="246" height="182" />
  </span>
</template>

<style scoped lang="scss">
.logo {
  display: inline-flex;

  &__img {
    width: auto;
    // PNG recortado a su contenido (246×182): a 64 px de alto sigue nítido en retina
    height: 3.25rem;

    @include from('lg') {
      height: 4rem;
    }
  }

  &--light {
    padding: 0.75rem 1rem;
    background: #fff;
  }
}
</style>
