<script setup lang="ts">
import { copy } from '@/config/copy'
import { site, whatsappLink } from '@/config/site'
import { industries } from '@/config/catalog'
import BaseIcon from '@/components/ui/BaseIcon.vue'

</script>

<template>
  <section id="industrias" class="industries">
    <div class="industries__inner">
      <header class="section-head">
        <p class="section-head__eyebrow">{{ site.industries.eyebrow }}</p>
        <h2 class="section-head__title">{{ site.industries.title }}</h2>
      </header>

      <ul class="industries__list">
        <li v-for="item in industries" :key="item.name">
          <a
            class="industry"
            :href="whatsappLink(`${copy.mensajes.industria} ${item.name.toLowerCase()}.`)"
            target="_blank"
            rel="noopener"
          >
            <span class="industry__icon"><BaseIcon :name="item.icon" /></span>
            <span class="industry__body">
              <span class="industry__name">{{ item.name }}</span>
              <span class="industry__text">{{ item.text }}</span>
            </span>
            <BaseIcon name="arrow-right" class="industry__arrow" />
          </a>
        </li>
      </ul>

      <RouterLink to="/aplicaciones" class="industries__more">
        {{ copy.IndustriesSection.texto }} <BaseIcon name="arrow-right" />
      </RouterLink>
    </div>
  </section>
</template>

<style scoped lang="scss">
.industries {
  padding-block: $space-section;

  &__inner {
    @include container(1240px);
  }

  &__list {
    list-style: none;
    @include flex-cards(340px, 0);
    border-top: 1px solid $line-strong;

    > li {
      border-bottom: 1px solid $line-strong;
    }
  }

  &__more {
    @include flex(row, center, flex-start, 0.5rem);
    margin-top: 1.5rem;
    font-size: $text-sm;
    font-weight: 600;
    color: $forest;

    .icon {
      font-size: 0.7rem;
      @include transition(transform);
    }

    &:hover .icon {
      transform: translateX(4px);
    }
  }
}

.industry {
  @include flex(row, flex-start, flex-start, 1.1rem);
  padding: 1.6rem 1rem 1.6rem 0;
  height: 100%;
  @include transition(background-color, padding);

  &:hover {
    background: $surface;
    padding-left: 1rem;
  }

  &__icon {
    @include flex(row, center, center);
    flex-shrink: 0;
    width: 3rem;
    height: 3rem;
    border-radius: 50%;
    background: $accent-soft;
    color: $forest;
    font-size: 1.15rem;
  }

  &__body {
    @include flex(column, flex-start, flex-start, 0.3rem);
    flex: 1;
  }

  &__name {
    @include display($text-xl, 500);
  }

  &__text {
    font-size: $text-sm;
    color: $ink-soft;
  }

  // Flecha en diagonal: abre WhatsApp, fuera del sitio
  &__arrow {
    color: $kraft;
    margin-top: 0.4rem;
    transform: rotate(-45deg);
    @include transition(transform, color);
  }

  &:hover &__arrow {
    color: $forest;
    transform: translate(3px, -3px) rotate(-45deg);
  }
}
</style>
