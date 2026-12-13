<script setup lang="ts">
import { copy } from '@/config/copy'
import { site, whatsappLink } from '@/config/site'
import { detailFor } from '@/config/catalog'
import { useCatalog } from '@/composables/useCatalog'
import BaseIcon from '@/components/ui/BaseIcon.vue'

const { products } = useCatalog()
</script>

<template>
  <section id="productos" class="products">
    <div class="products__inner">
      <header class="section-head">
        <p class="section-head__eyebrow">{{ site.products.eyebrow }}</p>
        <h2 class="section-head__title">{{ site.products.title }}</h2>
        <p class="section-head__text">{{ site.products.text }}</p>
      </header>

      <div class="products__list">
        <article v-for="p in products" :key="p.slug" class="card">
          <div class="card__visual">
            <img
              :src="p.image?.url || detailFor(p.slug)?.image || copy.ProductsSection.src"
              :alt="p.name"
              class="card__photo"
              loading="lazy"
              decoding="async"
            />
          </div>
          <div class="card__body">
            <h3 class="card__title">{{ p.name }}</h3>
            <p class="card__short">{{ p.short }}</p>
            <ul class="card__tags">
              <li v-for="tag in p.idealFor.slice(0, 3)" :key="tag">{{ tag }}</li>
            </ul>
            <div class="card__actions">
              <RouterLink :to="`/productos/${p.slug}`" class="card__link">
                {{ copy.ProductsSection.texto }} <BaseIcon name="arrow-right" />
              </RouterLink>
              <a
                :href="whatsappLink(`${copy.mensajes.solicitud} ${p.name.toLowerCase()}.`)"
                class="card__wa"
                target="_blank"
                rel="noopener"
                :aria-label="`Cotizar ${p.name} por WhatsApp`"
              >
                <BaseIcon name="whatsapp" />
              </a>
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
.products {
  padding-block: $space-section;

  &__inner {
    @include container(1240px);
  }

  &__list {
    @include flex-cards(300px, 1.25rem);
  }
}

.card {
  @include card;
  @include flex(column, stretch, flex-start);
  overflow: hidden;
  @include transition(transform, box-shadow, border-color);

  border-top: 3px solid $forest;

  &:hover {
    box-shadow: $shadow-md;
  }

  &__visual {
    position: relative;
    @include flex(row, center, center);
    height: 16rem;
    background: $sand;
    border-bottom: 1px solid $line;
    overflow: hidden;
  }

  &__photo {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }


  &__body {
    @include flex(column, flex-start, flex-start, 0.75rem);
    padding: 1.5rem 1.5rem 1.35rem;
    flex: 1;
  }

  &__title {
    @include display($text-xl, 600);
  }

  &__short {
    font-size: $text-sm;
    color: $ink-soft;
  }

  &__tags {
    @include flex(row, center, flex-start, 0.4rem);
    flex-wrap: wrap;
    list-style: none;

    li {
      font-size: 0.75rem;
      padding: 0.25rem 0.6rem;
      background: $sand;
      color: $ink-soft;
    }
  }

  &__actions {
    @include flex(row, center, space-between, 1rem);
    width: 100%;
    margin-top: auto;
    padding-top: 0.75rem;
  }

  &__link {
    font-size: $text-sm;
    font-weight: 600;
    color: $forest;
    @include flex(row, center, flex-start, 0.45rem);

    .icon {
      @include transition(transform);
    }

    &:hover .icon {
      transform: translateX(4px);
    }
  }

  &__wa {
    @include flex(row, center, center);
    width: 2.75rem;
    height: 2.75rem;
    border-radius: 50%;
    background: rgba($whatsapp, 0.1);
    color: $whatsapp-deep;
    font-size: 1.2rem;
    @include transition(background-color, color);

    &:hover {
      background: $whatsapp;
      color: #fff;
    }
  }
}
</style>
