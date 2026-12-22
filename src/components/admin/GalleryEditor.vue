<script setup lang="ts">
import { computed } from 'vue'
import { coverFor, parseExtras } from '@/services/productMedia'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import type { AdminProduct } from '@/types'

const props = defineProps<{ product: AdminProduct; busy: boolean }>()
const emit = defineEmits<{ upload: [event: Event, index?: number] }>()
const model = defineModel<string>({ required: true })
const photos = computed(() => parseExtras(model.value))
function move(i: number, step: number) {
  const list = photos.value.slice()
  const [photo] = list.splice(i, 1)
  if (photo && step) list.splice(i + step, 0, photo)
  model.value = JSON.stringify(list)
}
</script>

<template>
  <div class="slides">
    <div class="slide">
      <img v-if="coverFor(product)" :src="coverFor(product)" :alt="product.name" loading="lazy" />
      <RouterLink :to="{ name: 'AdminProductEdit', params: { id: product._id } }">
        Editar foto principal
      </RouterLink>
    </div>
    <div v-for="(photo, i) in photos" :key="photo" class="slide">
      <img :src="photo" :alt="product.name + ' · Foto adicional ' + (i + 1)" loading="lazy" />
      <div class="actions">
        <button
          :disabled="busy || !i"
          :aria-label="'Adelantar foto ' + (i + 1)"
          @click="move(i, -1)"
        >
          <BaseIcon name="arrow-left" />
        </button>
        <label class="picker"
          >Cambiar
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            :disabled="busy"
            :aria-label="'Cambiar foto adicional ' + (i + 1)"
            @change="emit('upload', $event, i)"
          />
        </label>
        <button
          :disabled="busy || i === photos.length - 1"
          :aria-label="'Atrasar foto ' + (i + 1)"
          @click="move(i, 1)"
        >
          <BaseIcon name="arrow-right" />
        </button>
        <button
          class="remove"
          :disabled="busy"
          :aria-label="'Quitar foto ' + (i + 1)"
          @click="move(i, 0)"
        >
          <BaseIcon name="trash" />
        </button>
      </div>
    </div>
    <label class="picker add">
      <BaseIcon name="plus" /> Agregar fotos
      <input
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp"
        :disabled="busy"
        :aria-label="'Agregar fotos a ' + product.name"
        @change="emit('upload', $event)"
      />
    </label>
  </div>
</template>

<style scoped lang="scss">
.slides {
  @include flex-cards(245px, 0.85rem);
}
.slide {
  @include flex(column, stretch, center, 0.4rem);
  background: $sand;
  border-radius: $radius-md;
  padding: 0.5rem;
  img {
    width: 100%;
    height: 10rem;
    object-fit: contain;
  }
}
.actions,
.picker,
button,
a {
  @include flex(row, center, center, 0.5rem);
  min-height: 44px;
  color: $forest;
  font-size: $text-sm;
  font-weight: 600;
  margin: 0;
  flex-wrap: wrap;
}
button {
  min-width: 44px;
  background: $surface;
  border-radius: $radius-md;
  &:disabled {
    opacity: 0.35;
  }
}
.remove {
  color: #a12c20;
}
.picker,
a {
  position: relative;
  overflow: hidden;
  padding-inline: 0.5rem;
  cursor: pointer;
  text-decoration: underline;
}
input {
  position: absolute;
  inset: 0;
  opacity: 0;
  cursor: pointer;
}
.add {
  border-radius: $radius-md;
  border: 1px dashed $forest;
  background: $accent-soft;
  min-height: 5rem;
  text-decoration: none;
}
.picker:focus-within {
  outline: 2px solid $forest;
}
</style>
