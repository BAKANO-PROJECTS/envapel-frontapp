<script setup lang="ts">
import { copy } from '@/config/copy'
import { computed, ref } from 'vue'
import { site } from '@/config/site'
import { useCatalog } from '@/composables/useCatalog'
import SackBlueprint from './SackBlueprint.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'


const { products } = useCatalog()

const tabs = computed(() =>
  products.value.map((p, i) => ({
  slug: p.slug,
  name: p.name,
  code: `EV-${String(i + 1).padStart(2, '0')}-${p.kind === 'valve' ? 'VAL' : p.square ? 'FCU' : 'BAC'}`,
  variant: (p.kind === 'valve' ? 'valve' : p.square ? 'square' : 'open') as
      'valve' | 'open' | 'square',
  })),
)

const current = ref(tabs.value[0]?.slug ?? '')
// Si el panel cambia los productos, la pestaña elegida puede dejar de existir.
const tab = computed(() => tabs.value.find((t) => t.slug === current.value) ?? tabs.value[0])

const legend = computed(() => [
  { key: 'A', name: copy.BlueprintSection.name, text: copy.BlueprintSection.text },
  { key: 'L', name: copy.BlueprintSection.name2, text: copy.BlueprintSection.text2 },
  { key: 'F', name: copy.BlueprintSection.name3, text: copy.BlueprintSection.text3 },
  { key: 'V', name: copy.BlueprintSection.name4, text: copy.BlueprintSection.text4 },
])
</script>

<template>
  <section id="planos" class="blueprint">
    <div class="blueprint__inner">
      <header class="section-head">
        <p class="section-head__eyebrow">{{ site.blueprint.eyebrow }}</p>
        <h2 class="section-head__title">{{ site.blueprint.title }}</h2>
        <p class="section-head__text">{{ site.blueprint.text }}</p>
      </header>

      <div class="blueprint__tabs" role="tablist" :aria-label="copy.BlueprintSection.accesibilidad">
        <button
          v-for="t in tabs"
          :key="t.slug"
          role="tab"
          class="blueprint__tab"
          :class="{ 'blueprint__tab--active': t.slug === current }"
          :aria-selected="t.slug === current"
          @click="current = t.slug"
        >
          {{ t.name }}
        </button>
      </div>

      <div v-if="tab" class="blueprint__body">
        <div class="blueprint__sheet">
          <Transition name="fade" mode="out-in">
            <SackBlueprint
              :key="tab.slug"
              :variant="tab.variant"
              :code="tab.code"
              :name="tab.name"
            />
          </Transition>
        </div>

        <aside class="blueprint__legend">
          <dl>
            <div
              v-for="item in legend"
              :key="item.key"
              class="blueprint__item"
              :class="{ 'blueprint__item--off': item.key === 'V' && tab.variant !== 'valve' }"
            >
              <dt>
                <span>{{ item.key }}</span> {{ item.name }}
              </dt>
              <dd>{{ item.text }}</dd>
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
    @include flex(row, center, flex-start, 0.4rem);
    overflow-x: auto;
    padding-bottom: 0.25rem;
    margin-bottom: 1.25rem;
    scrollbar-width: none;
  }

  &__tab {
    flex-shrink: 0;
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
    padding: 1rem;
    border-radius: $radius-md;
    background-color: $surface;
    border: 1px solid $line;
    box-shadow: $shadow-sm;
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
    }
  }
}
</style>
