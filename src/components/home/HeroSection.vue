<script setup lang="ts">
import { copy } from '@/config/copy'
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { site } from '@/config/site'

// Carrusel de fotos como el de la maqueta del cliente: cambia solo cada 6 s,
// con flechas, puntos y botón de pausa (WCAG 2.2.2 pide poder detenerlo).
const slides = site.hero.slides
const current = ref(0)
const paused = ref(false)
let timer: number | undefined

function go(i: number) {
  current.value = (i + slides.length) % slides.length
}

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) paused.value = true
  timer = window.setInterval(() => !paused.value && go(current.value + 1), 6000)
})
onBeforeUnmount(() => window.clearInterval(timer))
</script>

<template>
  <section class="hero">
    <div class="hero__copy">
      <p class="hero__eyebrow"><span class="hero__flag" aria-hidden="true"></span>{{ site.hero.eyebrow }}</p>
      <h1 class="hero__title">
        {{ site.hero.title[0] }} <span>{{ site.hero.title[1] }}</span>
      </h1>
      <p class="hero__text">{{ site.hero.text }}</p>
      <div class="hero__actions">
        <RouterLink to="/productos" class="btn btn--primary">{{ site.hero.primary }}</RouterLink>
        <RouterLink to="/contacto#cotizar" class="hero__link">{{ site.hero.secondary }}</RouterLink>
      </div>
      <p class="hero__note"><span>{{ copy.HeroSection.texto }}</span><span>{{ copy.HeroSection.texto2 }}</span></p>
    </div>

    <div class="hero__media" aria-roledescription="carrusel" :aria-label="copy.HeroSection.accesibilidad">
      <img
        v-for="(s, i) in slides"
        :key="i"
        :src="s.src"
        :alt="s.alt"
        class="hero__img"
        :class="{ 'is-active': i === current }"
        :fetchpriority="i === 0 ? 'high' : 'auto'"
        :aria-hidden="i !== current"
      />
      <div class="hero__controls">
        <button type="button" :aria-label="copy.HeroSection.accesibilidad2" @click="go(current - 1)">‹</button>
        <button
          v-for="(_, i) in slides"
          :key="`dot-${i}`"
          type="button"
          class="hero__dot"
          :class="{ 'is-active': i === current }"
          :aria-label="`Ver foto ${i + 1}`"
          :aria-current="i === current"
          @click="go(i)"
        ></button>
        <button type="button" :aria-label="copy.HeroSection.accesibilidad3" @click="go(current + 1)">›</button>
        <button type="button" class="hero__pause" @click="paused = !paused">
          {{ paused ? copy.HeroSection.texto3 : copy.HeroSection.texto4 }}
        </button>
      </div>
      <p class="hero__caption" aria-live="polite">
        <span>{{ slides[current]!.caption }}</span>
        <span>0{{ current + 1 }} / {{ slides[current]!.tag }}</span>
      </p>
    </div>
  </section>

  <ul class="band">
    <li v-for="item in site.hero.band" :key="item">{{ item }}</li>
  </ul>
</template>

<style scoped lang="scss">
.hero {
  @include flex(column, stretch, flex-start);
  border-bottom: 1px solid $line;

  @include from('lg') {
    flex-direction: row;
    min-height: 40rem;
  }

  &__copy {
    flex: 1 1 48%;
    @include flex(column, flex-start, center, 1.5rem);
    padding: 3rem 1.25rem;

    @include from('lg') {
      padding: 4rem 5% 3rem 6%;
    }
  }

  &__eyebrow {
    @include eyebrow;
    @include flex(row, center, flex-start, 0.75rem);
  }

  // Bandera de Ecuador en tres franjas, sin imagen ni emoji
  &__flag {
    width: 1.4rem;
    height: 0.9rem;
    background: linear-gradient(#f5ce39 50%, #1d4c96 50% 75%, #bc3435 75%);
  }

  &__title {
    font-size: clamp(2.4rem, 1.6rem + 3.4vw, 4.4rem);
    line-height: 1.05;
    letter-spacing: -0.03em;
    max-width: 14ch;

    span {
      color: $forest;
    }
  }

  &__text {
    color: $ink-muted;
    max-width: 30rem;
  }

  &__actions {
    @include flex(row, center, flex-start, 1.25rem);
    flex-wrap: wrap;
  }

  &__link {
    font-size: $text-sm;
    padding-block: 0.3rem;
    border-bottom: 1px solid $line-strong;

    &:hover {
      color: $forest;
      border-color: $forest;
    }
  }

  &__note {
    @include flex(row, center, space-between, 1rem);
    width: 100%;
    max-width: 30rem;
    margin-top: 1.5rem;
    padding-top: 1rem;
    border-top: 1px solid $line;
    font-size: $text-xs;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: $ink-muted;
  }

  &__media {
    flex: 1 1 52%;
    position: relative;
    min-height: 22rem;
    background: $sand;
    overflow: hidden;
  }

  &__img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    opacity: 0;
    transition: opacity 0.8s ease;

    &.is-active {
      opacity: 1;
    }
  }

  &__controls {
    position: absolute;
    left: 1rem;
    bottom: 3.6rem;
    @include flex(row, center, flex-start, 0.35rem);
    padding: 0.4rem 0.6rem;
    background: $surface;
    font-size: 1.1rem;

    button {
      min-width: 1.6rem;
      min-height: 1.6rem;
      color: $ink;
    }
  }

  &__dot {
    min-width: 0 !important;
    width: 0.6rem;
    height: 0.6rem;
    min-height: 0 !important;
    border: 1px solid $forest !important;
    border-radius: 50%;

    &.is-active {
      background: $forest;
    }
  }

  &__pause {
    font-size: $text-xs;
    padding-left: 0.6rem;
    border-left: 1px solid $line !important;
  }

  &__caption {
    position: absolute;
    inset: auto 0 0;
    @include flex(row, center, space-between, 1rem);
    padding: 0.9rem 1rem;
    background: rgba(#fff, 0.92);
    font-size: $text-xs;

    span:last-child {
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: $ink-muted;
    }
  }
}

.band {
  @include flex(row, center, space-between, 0.75rem 2rem);
  flex-wrap: wrap;
  list-style: none;
  padding: 1.1rem 6%;
  background: $forest;
  color: #fff;
  font-size: $text-sm;

  li + li {
    @include from('md') {
      padding-left: 2rem;
      border-left: 1px solid rgba(#fff, 0.3);
    }
  }
}
</style>
