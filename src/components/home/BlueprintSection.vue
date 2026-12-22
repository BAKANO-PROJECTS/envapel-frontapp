<script setup lang="ts">
import { copy } from '@/config/copy'
import { computed, ref } from 'vue'
import { planFor } from '@/services/productMedia'
import { site } from '@/config/site'
import { useCatalog } from '@/composables/useCatalog'
import SackBlueprint from './SackBlueprint.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'

const { products } = useCatalog()

const tabs = computed(() =>
  products.value.map((p, i) => ({
    plan: planFor(p),
    service: p.slug === 'servicio-de-corte-rebobinado',
    specs: p.specs,
    slug: p.slug,
    name: p.name,
    code: `EV-${String(i + 1).padStart(2, '0')}-${p.kind === 'valve' ? 'VAL' : p.square ? 'FCU' : 'BAC'}`,
    variant: (p.kind === 'valve' ? 'valve' : p.square ? 'square' : 'open') as
      'valve' | 'open' | 'square',
  })),
)

const current = ref<string>()
// Si el panel cambia los productos, la pestaña elegida puede dejar de existir.
const tab = computed(() => tabs.value.find((t) => t.slug === current.value) ?? tabs.value[0])

const failed = ref<string | null>(null)
function onImageError(event: Event) {
  failed.value = (event.currentTarget as HTMLImageElement).getAttribute('src')
}

function navigate(event: KeyboardEvent, i: number) {
  const count = tabs.value.length
  const positions: Record<string, number> = {
    ArrowLeft: (i + count - 1) % count,
    ArrowRight: (i + 1) % count,
    Home: 0,
    End: count - 1,
  }
  const next = positions[event.key]
  if (next === undefined) return
  event.preventDefault()
  current.value = tabs.value[next]?.slug
  const list = (event.currentTarget as HTMLElement).parentElement
  list?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus()
}

const legend = computed(() => [
  { key: 'A', name: copy.BlueprintSection.name, text: copy.BlueprintSection.text },
  { key: 'L', name: copy.BlueprintSection.name2, text: copy.BlueprintSection.text2 },
  { key: 'F', name: copy.BlueprintSection.name3, text: copy.BlueprintSection.text3 },
  { key: 'V', name: copy.BlueprintSection.name4, text: copy.BlueprintSection.text4 },
])
</script>

<template>
  <section v-if="tab" id="planos" class="blueprint">
    <div class="blueprint__inner">
      <header class="section-head">
        <p class="section-head__eyebrow">{{ site.blueprint.eyebrow }}</p>
        <h2 class="section-head__title">{{ site.blueprint.title }}</h2>
        <p class="section-head__text">{{ site.blueprint.text }}</p>
      </header>

      <div class="blueprint__tabs" role="tablist" :aria-label="copy.BlueprintSection.accesibilidad">
        <button
          v-for="(t, i) in tabs"
          :key="t.slug"
          role="tab"
          :id="'plano-' + t.slug"
          aria-controls="plano-activo"
          :tabindex="t.slug === tab.slug ? 0 : -1"
          @keydown="navigate($event, i)"
          class="blueprint__tab"
          :class="{ 'blueprint__tab--active': t.slug === tab.slug }"
          :aria-selected="t.slug === tab.slug"
          @click="current = t.slug"
        >
          {{ t.name }}
        </button>
      </div>

      <div
        id="plano-activo"
        role="tabpanel"
        :aria-labelledby="'plano-' + tab.slug"
        tabindex="0"
        class="blueprint__body"
      >
        <div class="blueprint__sheet">
          <Transition name="fade" mode="out-in">
            <a
              v-if="tab.plan && tab.plan !== failed"
              :key="tab.plan"
              class="blueprint__preview"
              :href="tab.plan"
              target="_blank"
              rel="noopener noreferrer"
            >
              <img
                :src="tab.plan"
                :alt="copy.SackBlueprint.texto5 + ' · ' + tab.name"
                loading="lazy"
                decoding="async"
                @error="onImageError"
              />
              <span>
                {{ copy.BlueprintSection.expand }}
                <BaseIcon name="arrow-up-right-from-square" />
              </span>
            </a>
            <SackBlueprint
              v-else
              :key="tab.slug"
              :variant="tab.variant"
              :code="tab.code"
              :name="tab.name"
            />
          </Transition>
        </div>

        <aside class="blueprint__legend">
          <dl v-if="tab.service">
            <div v-for="spec in tab.specs" :key="spec.label" class="blueprint__item">
              <dt>{{ spec.label }}</dt>
              <dd class="aligned">{{ spec.value }}</dd>
            </div>
          </dl>
          <dl v-else>
            <div
              v-for="item in legend"
              :key="item.key"
              class="blueprint__item"
              :class="{ 'blueprint__item--off': item.key === 'V' && tab.variant !== 'valve' }"
            >
              <dt>
                <span v-if="!tab.plan || tab.plan === failed">{{ item.key }}</span> {{ item.name }}
              </dt>
              <dd :class="{ aligned: tab.plan && tab.plan !== failed }">{{ item.text }}</dd>
            </div>
          </dl>
          <RouterLink to="/contacto#cotizar" class="btn btn--primary">
            <BaseIcon name="ruler-combined" /> {{ site.blueprint.cta }}
          </RouterLink>
        </aside>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
.blueprint {
  padding-block: $space-section;
  background: $sand;

  &__inner {
    @include container(1240px);
  }

  &__tabs {
    @include flex(row, center, flex-start, 0.5rem);
    flex-wrap: wrap;
    margin-bottom: 1.25rem;
  }

  &__tab {
    max-width: 100%;
    overflow-wrap: anywhere;
    min-height: 2.75rem;
    padding: 0.6rem 1.1rem;
    border-radius: $radius-pill;
    border: 1px solid $line-strong;
    font-size: $text-sm;
    font-weight: 500;
    color: $ink-soft;
    @include transition(background-color, color, border-color);

    &:hover {
      border-color: $forest;
      color: $forest;
    }

    &--active {
      background: $forest;
      border-color: $forest;
      color: $paper;

      &:hover {
        color: $paper;
      }
    }
  }

  &__body {
    @include flex(column, stretch, flex-start, 1.5rem);

    @include from('lg') {
      flex-direction: row;
      align-items: stretch;
    }
  }

  &__sheet {
    flex: 1 1 65%;
    min-width: 0;
    @include flex(column, stretch, center);
    padding: 1rem;
    border-radius: $radius-md;
    background-color: $surface;
    border: 1px solid $line;
    box-shadow: $shadow-sm;
  }

  &__preview {
    @include flex(column, center, center, 0.75rem);
    color: $forest;
    font-size: $text-sm;
    font-weight: 600;
    cursor: zoom-in;

    img {
      width: 100%;
      aspect-ratio: 640 / 440;
      object-fit: contain;
    }

    span {
      @include flex(row, center, center, 0.5rem);
    }

    &:hover span {
      text-decoration: underline;
    }
  }

  &__legend {
    flex: 1 1 35%;
    @include flex(column, stretch, space-between, 1.5rem);

    dl {
      @include flex(column, stretch, flex-start, 0);
    }
  }

  &__item {
    padding: 1rem 0;
    border-bottom: 1px solid $line-strong;
    @include transition(opacity);

    &--off {
      opacity: 0.35;
    }

    dt {
      @include flex(row, center, flex-start, 0.7rem);
      font-weight: 600;

      span {
        @include flex(row, center, center);
        width: 1.8rem;
        height: 1.8rem;
        border-radius: 6px;
        background: $surface;
        border: 1px solid $kraft;
        font-family: $font-mono;
        font-size: $text-sm;
        color: $kraft-deep;
      }
    }

    dd {
      font-size: $text-sm;
      color: $ink-soft;
      margin: 0.35rem 0 0 2.5rem;
      &.aligned {
        margin-left: 0;
      }
    }
  }
}
</style>
