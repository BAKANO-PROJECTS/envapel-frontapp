<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { detailFor, type Product } from '@/config/catalog'
import { copy } from '@/config/copy'
import { galleryFor } from '@/services/productMedia'
import SackGlyph from '@/components/home/SackGlyph.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'

const props = defineProps<{ product: Product; fallback?: string; eager?: boolean }>()
const index = ref(0)
const failed = ref(new Set<string>())
const sources = computed(() => {
  const gallery = galleryFor(props.product)
  return gallery.length || !props.fallback ? gallery : [props.fallback]
})
const photos = computed(() => sources.value.filter((src) => !failed.value.has(src)))
const current = computed(() => photos.value[index.value])
const multiple = computed(() => photos.value.length > 1)
const alt = computed(() => {
  const detail = detailFor(props.product.slug)
  return current.value === detail?.image && detail?.imageAlt ? detail.imageAlt : props.product.name
})

watch(sources, () => {
  index.value = 0
  failed.value.clear()
})

function skipBrokenImage(event: Event) {
  const src = (event.target as HTMLImageElement).getAttribute('src')
  if (src) failed.value.add(src)
  if (index.value >= photos.value.length) index.value = 0
}

function move(step: number) {
  const count = photos.value.length
  if (count > 1) index.value = (index.value + step + count) % count
}

let start: Touch | undefined
function touchStart(event: TouchEvent) {
  start = event.touches.length === 1 ? event.touches[0] : undefined
}

function touchEnd(event: TouchEvent) {
  const end = event.changedTouches[0]
  if (!start || !end) return
  const dx = end.clientX - start.clientX
  const dy = end.clientY - start.clientY
  start = undefined
  if (Math.abs(dx) > Math.max(40, Math.abs(dy))) move(dx < 0 ? 1 : -1)
}
</script>

<template>
  <div
    class="gallery"
    role="group"
    :aria-roledescription="multiple ? 'carrusel' : undefined"
    :aria-label="product.name"
    @keydown.left.prevent="move(-1)"
    @keydown.right.prevent="move(1)"
  >
    <div
      class="gallery__frame"
      :class="{ 'gallery__frame--swipe': multiple }"
      @touchstart.passive="touchStart"
      @touchend.passive="touchEnd"
      @touchcancel="start = undefined"
    >
      <img
        v-if="current"
        :key="current"
        :src="current"
        :alt="alt"
        :loading="eager ? 'eager' : 'lazy'"
        decoding="async"
        @error="skipBrokenImage"
      />
      <SackGlyph v-else :kind="product.kind" :square="product.square" />
    </div>
    <div v-if="multiple || $slots.default" class="gallery__footer">
      <slot />
      <div v-if="multiple" class="gallery__controls">
        <button type="button" :aria-label="copy.HeroSection.accesibilidad2" @click="move(-1)">
          <BaseIcon name="arrow-left" />
        </button>
        <span role="status" aria-atomic="true">{{ index + 1 }} / {{ photos.length }}</span>
        <button type="button" :aria-label="copy.HeroSection.accesibilidad3" @click="move(1)">
          <BaseIcon name="arrow-right" />
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.gallery {
  width: 100%;
  min-width: 0;
  background: $sand;

  &__frame {
    @include flex(row, center, center);
    height: var(--photo-height, clamp(16rem, 78vw, 27rem));

    &--swipe {
      touch-action: pan-y pinch-zoom;
    }

    img {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }

    .glyph {
      max-width: 12rem;
      max-height: 80%;
    }
  }

  &__footer {
    @include flex(row, center, center, 0.5rem);
    flex-wrap: wrap;
    border-top: 1px solid $line;
    padding: 0.45rem 0.75rem;
    background: $surface;
    color: $forest;
    font-family: $font-mono;
    font-size: $text-xs;
  }

  &__controls {
    @include flex(row, center, center, 0.75rem);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;

    button {
      @include flex(row, center, center);
      width: 2.75rem;
      height: 2.75rem;
      border: 1px solid $line-strong;
      border-radius: 50%;
      font-size: 1rem;
      @include transition(background-color, color);

      &:hover,
      &:focus-visible {
        background: $forest;
        color: $paper;
      }
    }
  }
}
</style>
