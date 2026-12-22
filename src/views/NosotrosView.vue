<script setup lang="ts">
import { computed } from 'vue'
import { copy } from '@/config/copy'
import { site } from '@/config/site'
import PageBanner from '@/components/shared/PageBanner.vue'
import PlantSection from '@/components/home/PlantSection.vue'
import CtaBand from '@/components/shared/CtaBand.vue'

const principles = computed(() =>
  [site.about.mission, site.about.vision, site.about.quality].filter((item) => item.text.trim()),
)
</script>

<template>
  <div class="about">
    <PageBanner
      :eyebrow="site.pages.nosotros.eyebrow"
      :title="site.pages.nosotros.title"
      :text="site.pages.nosotros.text"
    />

    <section class="about__story">
      <div class="about__story-inner">
        <div class="about__copy">
          <p class="about__lead">{{ site.about.lead }}</p>
          <p class="about__body">{{ site.about.body }}</p>
          <div class="about__facts">
            <div v-for="fact in site.about.facts" :key="fact.value">
              <strong>{{ fact.value }}</strong>
              <span>{{ fact.label }}</span>
            </div>
          </div>
        </div>
        <figure class="about__photo">
          <img
            :src="copy.NosotrosView.src"
            :alt="copy.NosotrosView.alt"
            loading="lazy"
            decoding="async"
          />
        </figure>
      </div>
    </section>

    <div v-if="principles.length" class="about__principles">
      <article v-for="(item, index) in principles" :key="index">
        <h2>{{ item.title }}</h2>
        <p>{{ item.text }}</p>
      </article>
    </div>

    <PlantSection />

    <CtaBand
      :eyebrow="copy.NosotrosView.eyebrow"
      :title="copy.NosotrosView.title"
      :text="copy.NosotrosView.text"
      :label="copy.NosotrosView.label"
    />
  </div>
</template>

<style scoped lang="scss">
.about {
  &__story {
    padding-block: $space-xl;
  }

  &__story-inner {
    @include container(1240px);
    @include flex(column, stretch, flex-start, 2.5rem);

    @include from('lg') {
      flex-direction: row;
      align-items: center;
      gap: 4rem;
    }
  }

  &__copy {
    flex: 1 1 55%;
    @include flex(column, flex-start, flex-start, 1.25rem);
  }

  &__lead {
    font-size: $text-lg;
    font-weight: 500;
    max-width: 58ch;
  }

  &__body {
    color: $ink-soft;
    max-width: 62ch;
  }

  &__facts {
    @include flex-cards(160px, 0);
    width: 100%;
    margin-top: 0.75rem;

    > div {
      @include flex(column, flex-start, flex-start, 0.25rem);
      border-top: 1px solid $line-strong;
      padding: 1rem 1rem 0 0;
    }

    strong {
      font-family: $font-display;
      font-size: $display-sm;
      font-weight: 500;
      line-height: 1;
      color: $forest;
    }

    span {
      font-family: $font-mono;
      font-size: $text-xs;
      color: $ink-muted;
      text-transform: uppercase;
      letter-spacing: 0.08em;
    }
  }

  &__photo {
    flex: 1 1 45%;

    img {
      width: 100%;
      border-radius: $radius-lg;
      border: 1px solid $line;
    }
  }

  &__principles {
    @include container(1240px);
    @include flex-cards(220px, 1rem);
    padding-bottom: $space-xl;

    article {
      @include card;
      border-top: 3px solid $kraft;
      padding: clamp(1rem, 2vw, 1.5rem);
      overflow-wrap: anywhere;

      h2 {
        @include display($text-lg);
        color: $forest;
        margin-bottom: $space-xs;
      }

      p {
        font-size: $text-base;
        color: $ink-soft;
        white-space: pre-line;
      }
    }
  }
}
</style>
